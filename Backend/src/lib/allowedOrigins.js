import { ENV } from "./env.js";

const DEFAULT_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:8081",
  "http://127.0.0.1:8081",
  "exp://127.0.0.1:8081",
  "exp://localhost:8081",
];

export const allowedOrigins = Array.from(
  new Set(
    [ENV.CLIENT_URL, ...DEFAULT_DEV_ORIGINS]
      .filter(Boolean)
      .map((origin) => origin.trim())
  )
);

export const isAllowedOrigin = (origin) => {
  // Native mobile requests often omit Origin entirely.
  if (!origin) {
    return true;
  }

  return allowedOrigins.includes(origin);
};
