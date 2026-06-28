export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || API_URL.replace(/^http/, "ws");
/** Buy Me a Coffee, Ko-fi, or Lemon Squeezy link. Leave unset to hide support UI. */
export const SUPPORT_URL = process.env.NEXT_PUBLIC_SUPPORT_URL || "";
