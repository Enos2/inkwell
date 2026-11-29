// Project: Inkwell
// Location: backend/config/env.ts
// Purpose: Reads the settings from the .env file in one place and checks that
// the important ones are filled in. If one is missing, the server refuses to
// start and tells you which one. Payment, email and image-upload settings are
// optional: without them those features say "not set up yet" (and emails are
// printed in the terminal while you develop). In production the website address
// must start with https://. PAYMENTS_SANDBOX lets you test payments locally with
// no payment account, and it is ALWAYS switched off when NODE_ENV is
// "production".

import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "" || value.startsWith("PASTE_")) {
    throw new Error(
      `The setting ${name} is missing. Open backend/.env and fill it in.`
    );
  }
  return value.trim();
}

function optional(name: string): string | null {
  const value = process.env[name];
  if (!value || value.trim() === "" || value.startsWith("PASTE_")) {
    return null;
  }
  return value.trim();
}

// Website addresses are compared exactly, so a trailing slash is removed.
function cleanOrigin(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

const jwtSecret = required("JWT_SECRET");
if (jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long.");
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const frontendUrl = cleanOrigin(
  process.env.FRONTEND_URL ?? "http://localhost:3000"
);

if (nodeEnv === "production" && !frontendUrl.startsWith("https://")) {
  throw new Error(
    "In production, FRONTEND_URL must be your website address starting with https://"
  );
}

// Extra websites allowed to talk to the backend (for example a preview site),
// separated by commas.
const extraOrigins = (optional("CORS_ORIGINS") ?? "")
  .split(",")
  .map(cleanOrigin)
  .filter(Boolean);

export const env = {
  NODE_ENV: nodeEnv,
  PORT: Number(process.env.PORT ?? 4000),
  FRONTEND_URL: frontendUrl,
  ALLOWED_ORIGINS: [frontendUrl, ...extraOrigins],
  DATABASE_URL: required("DATABASE_URL"),
  JWT_SECRET: jwtSecret,
  SUPER_ADMIN_EMAIL: required("SUPER_ADMIN_EMAIL").toLowerCase(),
  PAYSTACK_SECRET_KEY: optional("PAYSTACK_SECRET_KEY"),
  PAYMENTS_SANDBOX:
    optional("PAYMENTS_SANDBOX") === "true" && nodeEnv !== "production",
  RESEND_API_KEY: optional("RESEND_API_KEY"),
  MAIL_FROM: optional("MAIL_FROM") ?? "Inkwell <onboarding@resend.dev>",
  CLOUDINARY_CLOUD_NAME: optional("CLOUDINARY_CLOUD_NAME"),
  CLOUDINARY_API_KEY: optional("CLOUDINARY_API_KEY"),
  CLOUDINARY_API_SECRET: optional("CLOUDINARY_API_SECRET"),
  CLOUDINARY_UPLOAD_PRESET: optional("CLOUDINARY_UPLOAD_PRESET"),
};

// Location: backend/config/env.ts
// End of file: env.ts