import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { decryptMessage, deriveChatKey, encryptMessage } from "../lib/crypto";
import { getErrorMessage } from "../lib/errors";
import { getSocket } from "../lib/socket";
import { getDisplayName } from "../lib/users";

let realtimeListener = null;

const findUserById = (users, userId) =>
  users.find((user) => String(user?._id) === String(userId)) || null;

const moveUserToFront = (users, nextUser) => {
  if (!nextUser?._id) {
    return users;
  }

  const remainingUsers = users.filter((user) => String(user?._id) !== String(nextUser._id));
  return [nextUser, ...remainingUsers];
};

export const useChatStore = create((set, get) => ({
  currentUserId: null,
  allContacts: [],
  chats: [],
  messages: [],
  selectedUser: null,
  unreadCounts: {},
  incomingNotification: null,
  activeTab: "chats",
  isUsersLoading: false,
  isMessagesLoading: false,

  setCurrentUserId: (currentUserId) => set({ currentUserId }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedUser: (user) => set({ selectedUser: user }),
  clearIncomingNotification: () => set({ incomingNotification: null }),
  markConversationAsRead: (userId) =>
    set((state) => {
      if (!state.unreadCounts[userId]) {
        return state;
      }

      const unreadCounts = { ...state.unreadCounts };
      delete unreadCounts[userId];

      return { unreadCounts };
    }),

  getMyContacts: async () => {
    set({ isUsersLoading: true });

    try {
      const response = await axiosInstance.get("/message/contacts");
      set({ allContacts: response.data });
    } catch (error) {
      throw new Error(getErrorMessage(error, "Could not load contacts"));
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMyChatPartners: async () => {
    set({ isUsersLoading: true });

    try {
      const response = await axiosInstance.get("/message/chatPartners");
      set({ chats: response.data });
    } catch (error) {
      if (error?.response?.status === 404) {
        set({ chats: [] });
        return;
      }

      throw new Error(getErrorMessage(error, "Could not load chats"));
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessagesByUserId: async (userId) => {
    set({ isMessagesLoading: true });

    try {
      const response = await axiosInstance.get(`/message/${userId}`);
      const myId = get().currentUserId;
      const key = myId ? deriveChatKey(myId, userId) : null;

      const decryptedMessages = (response.data || []).map((msg) => {
        if (!key || !msg?.text) {
          return msg;
        }
        return { ...msg, text: decryptMessage(msg.text, key) };
      });

      set({ messages: decryptedMessages });
    } catch (error) {
      throw new Error(getErrorMessage(error, "Could not load messages"));
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async ({ receiverId, text, image }) => {
    try {
      const myId = get().currentUserId;
      const trimmedText = typeof text === "string" ? text.trim() : "";
      const key = myId ? deriveChatKey(myId, receiverId) : null;
      const payloadText = key && trimmedText ? encryptMessage(trimmedText, key) : trimmedText;

      const response = await axiosInstance.post(`/message/send/${receiverId}`, {
        text: payloadText,
        image,
      });

      const savedMessage =
        key && response.data?.text
          ? { ...response.data, text: decryptMessage(response.data.text, key) }
          : response.data;

      set((state) => {
        const receiver =
          findUserById(state.chats, receiverId) || findUserById(state.allContacts, receiverId);

        return {
          messages: [...state.messages, savedMessage],
          chats: receiver ? moveUserToFront(state.chats, receiver) : state.chats,
        };
      });

      return savedMessage;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Could not send the message"));
    }
  },

  initRealtimeMessages: () => {
    const socket = getSocket();
    if (!socket || realtimeListener) {
      return;
    }

    realtimeListener = (newMessage) => {
      const senderId = String(newMessage?.senderId || "");
      const myId = get().currentUserId;
      const key = myId && senderId ? deriveChatKey(myId, senderId) : null;
      const decryptedMessage =
        key && newMessage?.text
          ? { ...newMessage, text: decryptMessage(newMessage.text, key) }
          : newMessage;

      set((state) => {
        const alreadyAdded = state.messages.some((message) => message._id === decryptedMessage._id);
        const selectedUserId = String(state.selectedUser?._id || "");
        const nextSenderUser =
          findUserById(state.chats, senderId) || findUserById(state.allContacts, senderId);
        const nextChats = nextSenderUser ? moveUserToFront(state.chats, nextSenderUser) : state.chats;

        if (alreadyAdded) {
          return { chats: nextChats };
        }

        if (selectedUserId && selectedUserId === senderId) {
          return {
            chats: nextChats,
            messages: [...state.messages, decryptedMessage],
          };
        }

        return {
          chats: nextChats,
          unreadCounts: {
            ...state.unreadCounts,
            [senderId]: (state.unreadCounts[senderId] || 0) + 1,
          },
          incomingNotification: {
            id: decryptedMessage._id || `${senderId}-${Date.now()}`,
            senderId,
            user: nextSenderUser || { _id: senderId },
            title: nextSenderUser ? getDisplayName(nextSenderUser) : "New message",
            body: decryptedMessage?.text?.trim() || "Sent you an image",
          },
        };
      });
    };

    socket.on("newMessage", realtimeListener);
  },

  cleanupRealtimeMessages: () => {
    const socket = getSocket();

    if (socket && realtimeListener) {
      socket.off("newMessage", realtimeListener);
    }

    realtimeListener = null;
    set({ incomingNotification: null });
  },
}));
