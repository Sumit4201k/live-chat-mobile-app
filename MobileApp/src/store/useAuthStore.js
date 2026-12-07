import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import axiosInstance, { TOKEN_KEY } from "../lib/axios";
import { extractAuthPayload } from "../lib/auth";
import { getErrorMessage } from "../lib/errors";
import { connectSocket, disconnectSocket } from "../lib/socket";
import { useChatStore } from "./useChatStore";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  onlineUsers: [],
  isLoading: false,
  isCheckingAuth: true,

  connectSocket: async (tokenOverride = null) => {
    const token = tokenOverride || (await SecureStore.getItemAsync(TOKEN_KEY));
    if (!token) {
      return null;
    }

    const socket = connectSocket({
      token,
      onOnlineUsers: (userIds) => set({ onlineUsers: userIds }),
    });

    useChatStore.getState().initRealtimeMessages();
    return socket;
  },

  checkAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);

      if (!token) {
        set({ authUser: null });
        return;
      }

      const response = await axiosInstance.get("/auth/check");
      const { user } = extractAuthPayload(response.data);

      useChatStore.getState().setCurrentUserId(user?._id || null);
      set({ authUser: user });
      await get().connectSocket(token);
    } catch (error) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      useChatStore.getState().setCurrentUserId(null);
      useChatStore.getState().cleanupRealtimeMessages();
      disconnectSocket();
      set({ authUser: null, onlineUsers: [] });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (formData) => {
    set({ isLoading: true });

    try {
      const response = await axiosInstance.post("/auth/signup", formData);
      const { user, token } = extractAuthPayload(response.data);

      if (token) {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      }

      useChatStore.getState().setCurrentUserId(user?._id || null);
      set({ authUser: user });
      await get().connectSocket(token);
      return user;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Signup failed"));
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (formData) => {
    set({ isLoading: true });

    try {
      const response = await axiosInstance.post("/auth/login", formData);
      const { user, token } = extractAuthPayload(response.data);

      if (token) {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      }

      useChatStore.getState().setCurrentUserId(user?._id || null);
      set({ authUser: user });
      await get().connectSocket(token);
      return user;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Login failed"));
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
    } catch {
      // Clearing local auth state is enough even if the backend cookie is absent.
    } finally {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      useChatStore.getState().setCurrentUserId(null);
      useChatStore.getState().cleanupRealtimeMessages();
      disconnectSocket();
      set({ authUser: null, onlineUsers: [] });
    }
  },

  updateProfile: async (profilePic) => {
    set({ isLoading: true });

    try {
      const response = await axiosInstance.put("/auth/update-profile-picture", { profilePic });
      const nextUser = response.data?.user || response.data;
      set({ authUser: nextUser });
      return nextUser;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Profile update failed"));
    } finally {
      set({ isLoading: false });
    }
  },
}));
