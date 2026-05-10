import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { ENV } from "../lib/env.js";

export const socketAuthMiddleware = async (socket, next) => {
    try {
        const cookieToken = socket.handshake.headers.cookie
        ?.split("; ")
        .find((row) => row.startsWith("jwt="))
        ?.split("=")[1];

        const handshakeToken = typeof socket.handshake.auth?.token === "string"
            ? socket.handshake.auth.token.trim()
            : null;

        const authHeader = socket.handshake.headers.authorization;
        const headerToken = typeof authHeader === "string" && authHeader.toLowerCase().startsWith("bearer ")
            ? authHeader.slice(7).trim()
            : null;

        const token = handshakeToken || headerToken || cookieToken;

        if(!token){
            console.log("socket connection failed ");
            return next(new Error("unauthorized - no token "))
            
        }

        //varify the token 
        const decoded = jwt.verify(token,ENV.JWT_SECRET);

        if (!decoded) {
            console.log("socket connection rejected :invalid token");
            return next(new Error("unsuthorized connection "))
            
        }

   // find the user fromdb
        const user = await User.findById(decoded.userId).select("-Password");
        if (!user) {
            console.log("Socket connection rejected: User not found");
            return next(new Error("User not found"));
        }
         
        socket.user=user;
        socket.userId=user._id.toString()

         console.log(`Socket authenticated for user: ${user.Fullname} (${user._id})`);


        next()
    } catch (error) {
        console.error("Socket authentication error:", error);
        return next(new Error("Authentication failed"));
    }
}
