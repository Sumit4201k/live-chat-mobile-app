import { io } from "socket.io-client";
import { SOCKET_ORIGIN } from "./config";

let socketInstance = null;

export const connectSocket = ({ token, onOnlineUsers }) => {
  if (!token) {
    return null;
  }

  if (!socketInstance) {
    socketInstance = io(SOCKET_ORIGIN, {
      autoConnect: false,
      transports: ["websocket"],
    });
  }

  socketInstance.auth = { token };
  socketInstance.off("getOnlineUsers");

  if (onOnlineUsers) {
    socketInstance.on("getOnlineUsers", onOnlineUsers);
  }

  if (!socketInstance.connected) {
    socketInstance.connect();
  }

  return socketInstance;
};

export const disconnectSocket = () => {
  if (!socketInstance) {
    return;
  }

  socketInstance.off("getOnlineUsers");
  socketInstance.disconnect();
  socketInstance = null;
};

export const getSocket = () => socketInstance;
