# Live Chat Application

A real-time chat app with an Expo mobile client and a Node.js backend.

## Project Structure

```text
.
|-- MobileApp/
|-- Backend/
|-- package.json
`-- README.md
```

## Tech Stack

### Mobile App
- Expo
- React Native
- React Navigation
- Zustand
- Axios
- Socket.io client

### Backend
- Node.js
- Express
- MongoDB with Mongoose
- Socket.io
- JWT authentication
- Cloudinary
- Resend
- Arcjet

## Features

- User signup, login, logout, and auth persistence
- One-to-one real-time messaging
- Online/offline presence
- Contact list and recent chats
- Image messages and profile picture uploads
- Welcome emails for new users

## Setup

### Backend

```bash
cd Backend
npm install
```

Create `Backend/.env` with:

- `PORT`
- `MONGODB_URL`
- `JWT_SECRET`
- `NODE_ENV`
- `CLIENT_URL`
- `RESEND_API`
- `EMAIL_FROM`
- `EMAIL_FROM_NAME`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `ARCJET_API_KEY`
- `ARCJET_ENV`

Start the backend:

```bash
cd Backend
npm run dev
```

### Mobile App

```bash
cd MobileApp
npm install
```

Create `MobileApp/.env` with:

- `EXPO_PUBLIC_API_URL`
- `EXPO_PUBLIC_SOCKET_URL`

Example:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.16:3000
EXPO_PUBLIC_SOCKET_URL=http://192.168.1.16:3000
```

Start Expo:

```bash
cd MobileApp
npm start
```

## API Overview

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

## Notes

- The backend no longer serves a web frontend from this repo.
- Expo Go and the backend should usually be on the same Wi-Fi during development.
- Message and profile images are uploaded through Cloudinary.
