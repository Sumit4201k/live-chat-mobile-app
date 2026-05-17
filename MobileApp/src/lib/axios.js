import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_ORIGIN } from "./config";

export const TOKEN_KEY = "jwt_token";

const axiosInstance = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  timeout: 10000,
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
