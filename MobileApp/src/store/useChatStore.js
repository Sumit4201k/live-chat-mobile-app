import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { getErrorMessage } from "../lib/errors";
import { getSocket } from "../lib/socket";

let messageListener = null;

export const useChatStore = create((set, get) => ({
  allContacts: [],
  chats: [],
  messages: [],
  selectedUser: null,
  activeTab: "chats",
  isUsersLoading: false,
  isMessagesLoading: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedUser: (user) => set({ selectedUser: user }),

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
      set({ messages: response.data });
    } catch (error) {
      throw new Error(getErrorMessage(error, "Could not load messages"));
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async ({ receiverId, text, image }) => {
    try {
      const response = await axiosInstance.post(`/message/send/${receiverId}`, { text, image });

      set((state) => ({
        messages: [...state.messages, response.data],
      }));

      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Could not send the message"));
    }
  },

  subscribeToMessages: (userId) => {
    const socket = getSocket();
    if (!socket) {
      return;
    }

    get().unsubscribeFromMessages();

    messageListener = (newMessage) => {
      const isConversationMessage =
        String(newMessage?.senderId) === String(userId) ||
        String(newMessage?.receiverId) === String(userId);

      if (!isConversationMessage) {
        return;
      }

      set((state) => {
        const alreadyAdded = state.messages.some((message) => message._id === newMessage._id);

        if (alreadyAdded) {
          return state;
        }

        return {
          messages: [...state.messages, newMessage],
        };
      });
    };

    socket.on("newMessage", messageListener);
  },

  unsubscribeFromMessages: () => {
    const socket = getSocket();

    if (socket && messageListener) {
      socket.off("newMessage", messageListener);
    }

    messageListener = null;
  },
}));
