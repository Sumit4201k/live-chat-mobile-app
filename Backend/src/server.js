import express from "express";
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
dotenv.config()
import AuthRouter from "./routes/auth.route.js";
import MessageRouter from "./routes/message.route.js";
import { connectDB } from "./lib/db.js";
import { ENV } from "./lib/env.js";
import cors from "cors"
import { app, server } from "./lib/socket.js";
import { isAllowedOrigin } from "./lib/allowedOrigins.js";


const PORT = ENV.PORT || 3000;
console.log( PORT , ENV.NODE_ENV);

//middlewares 
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))
app.use(cookieParser())
app.use(
    cors({
        origin: (origin, callback) => {
            if (isAllowedOrigin(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true
    })
)

//routes 

app.use("/api/auth" , AuthRouter)
app.use("/api/message",MessageRouter)

connectDB().then(()=>{
        // fail early if Cloudinary is not configured
        const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = ENV;
        if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
            console.error(
                "Cloudinary env vars missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET"
            );
            process.exit(1);
        }

        server.listen(PORT,()=>{
                console.log(`app is rnning in ${PORT}`);
        })
})
