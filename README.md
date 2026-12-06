# live-chat-mobile-app

> **Download Android APK:** Get the latest installable build from [GitHub Releases](https://github.com/Sumit4201k/live-chat-mobile-app/releases/latest) (connects to the live backend at `https://live-chat-2o2o.onrender.com`).

## Screenshots

| Home Screen | Chat Screen |
| --- | --- |
| ![Home Screen](MobileApp/assets/ChatPages.jpeg) | ![Chat Screen](MobileApp/assets/Message.jpeg) |

| Login Screen | Profile Screen |
| --- | --- |
| ![Login Screen](MobileApp/assets/Login.jpeg) | ![Profile Screen](MobileApp/assets/ProfilePage.jpeg) |


This project is a real-time chat application with:

- `MobileApp/` - Expo React Native frontend
- `Backend/` - Node.js + Express API and Socket.IO server

The mobile app talks to the backend with:

- REST API for auth, contacts, chat history, and sending messages
- Socket.IO for live messages and online user status

## How It Works

1. The backend starts on port `3000` by default.
2. The mobile app starts through Expo.
3. A user signs up or logs in from the mobile app.
4. The backend returns a JWT token.
5. The mobile app stores that token in Expo Secure Store.
6. Future API requests send the token in the `Authorization` header.
7. The app also opens a Socket.IO connection using the same token for real-time chat.

## Tech Stack

- Expo
- React Native
- React Navigation
- Zustand
- Axios
- Socket.IO Client
- Node.js
- Express
- MongoDB + Mongoose
- Cloudinary
- Resend

## Project Structure

```text
live-chat-mobile-app/
|-- Backend/
|   |-- src/
|   |   |-- controllers/
|   |   |-- lib/
|   |   |-- middleware/
|   |   |-- models/
|   |   `-- routes/
|   `-- package.json
|-- MobileApp/
|   |-- src/
|   |   |-- components/
|   |   |-- lib/
|   |   |-- navigation/
|   |   |-- screens/
|   |   `-- store/
|   `-- package.json
`-- README.md
```

## System Requirements

Install these first on your system:

- Node.js `18` or newer
- npm
- MongoDB Atlas account or local MongoDB server
- Expo Go on your phone, or an Android emulator

Optional services used by the project:

- Cloudinary for profile/message images
- Resend for welcome emails
- Arcjet for request protection

## Clone And Install

```bash
git clone <your-repo-url>
cd live-chat-mobile-app
```

Install backend dependencies:

```bash
cd Backend
npm install
```

Install mobile app dependencies:

```bash
cd ../MobileApp
npm install
```

## Environment Setup

You need two `.env` files.

### 1. Backend `.env`

Create `Backend/.env`:

```env
PORT=3000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
CLIENT_URL=http://localhost:8081
RESEND_API=your_resend_api_key
EMAIL_FROM=your_sender_email
EMAIL_FROM_NAME=Live Chat
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
ARCJET_API_KEY=your_arcjet_api_key
ARCJET_ENV=development
```

What these are for:

- `PORT` - backend port
- `MONGODB_URL` - MongoDB database connection
- `JWT_SECRET` - used to sign login tokens
- `CLIENT_URL` - allowed frontend origin for CORS
- `RESEND_API` - email provider key
- `EMAIL_FROM` and `EMAIL_FROM_NAME` - sender settings
- `CLOUDINARY_*` - image upload configuration
- `ARCJET_*` - Arcjet protection settings

Important:

- The backend currently exits early if Cloudinary env vars are missing.
- Native mobile requests usually work without an `Origin` header, but `CLIENT_URL` is still useful for local development.

### 2. Mobile app `.env`

Create `MobileApp/.env`:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
EXPO_PUBLIC_SOCKET_URL=http://10.0.2.2:3000
```

Use the correct host based on how you run the app:

- Android emulator: `http://10.0.2.2:3000`
- iOS simulator: `http://localhost:3000`
- Physical phone on same Wi-Fi: `http://YOUR_COMPUTER_LAN_IP:3000`

Example for a real phone:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.16:3000
EXPO_PUBLIC_SOCKET_URL=http://192.168.1.16:3000
```

## Run The Project

You need two terminals.

### Terminal 1: Start the backend

```bash
cd Backend
npm run dev
```

If it starts correctly, it should connect to MongoDB and listen on port `3000`.

### Terminal 2: Start the mobile app

```bash
cd MobileApp
npm start
```

Then:

- press `a` for Android emulator
- press `w` for web preview if needed
- or scan the Expo QR code with Expo Go

Note:

- This repository is mainly built for the Expo mobile app.
- Web preview may not reflect the full intended mobile experience.

## Root Scripts

From the repo root:

```bash
npm run backend
npm run mobile
```

There is also:

```bash
npm start
```

That starts the backend from the root project.

## Main User Flow

### Authentication flow

1. Open the app.
2. `MobileApp/App.js` runs `checkAuth()`.
3. The app reads the saved JWT token from secure storage.
4. If a token exists, the app calls `GET /api/auth/check`.
5. The backend validates the token and returns the current user.
6. The app opens the socket connection for real-time features.

### Messaging flow

1. The user selects a contact.
2. The app loads chat history from `GET /api/message/:id`.
3. The user sends a message with `POST /api/message/send/:id`.
4. The backend stores the message in MongoDB.
5. If the receiver is online, Socket.IO emits the new message instantly.

## API Routes

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `PUT /api/auth/update-profile-picture`
- `GET /api/auth/check`

### Messages

- `GET /api/message/contacts`
- `GET /api/message/chatPartners`
- `GET /api/message/:id`
- `POST /api/message/send/:id`

## Common Problems

### Mobile app cannot connect to backend

Check these:

- Backend is running on port `3000`
- `EXPO_PUBLIC_API_URL` points to the correct machine IP
- Phone and computer are on the same Wi-Fi
- Firewall is not blocking Node.js

### Android emulator works but physical phone does not

This usually means `10.0.2.2` is still in `MobileApp/.env`.

For a real phone, replace it with your computer's LAN IP:

```env
EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:3000
EXPO_PUBLIC_SOCKET_URL=http://YOUR_LAN_IP:3000
```

### Backend exits on startup

Check that these backend values are set:

- `MONGODB_URL`
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

### Images do not upload

Usually this means the Cloudinary credentials are missing or incorrect.

### Real-time messages are not appearing

Check:

- backend is running
- `EXPO_PUBLIC_SOCKET_URL` is correct
- login succeeded and token is stored
- Socket.IO can reach the backend from the device

## Files To Read First

If you want to understand the project quickly, read these files first:

1. `MobileApp/App.js`
2. `MobileApp/src/navigation/AppNavigator.jsx`
3. `MobileApp/src/store/useAuthStore.js`
4. `MobileApp/src/store/useChatStore.js`
5. `Backend/src/server.js`
6. `Backend/src/lib/socket.js`

## GitHub Upload Notes

Before pushing to GitHub:

- do not commit `.env` files
- do not commit `node_modules`
- do not commit Expo build output or local logs
- review `git status` and make sure only source files are included

This repository is now set up so those generated files can stay ignored.
