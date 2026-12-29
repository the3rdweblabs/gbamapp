export const PRIVY_APP_ID = process.env.EXPO_PUBLIC_PRIVY_APP_ID ?? "";
export const PRIVY_CLIENT_ID = process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID ?? "";
export const API_URL_PLACEHOLDER = "https://api.example.invalid";
export const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim() || API_URL_PLACEHOLDER;
export const API_URL_CONFIGURED = Boolean(process.env.EXPO_PUBLIC_API_URL?.trim());
