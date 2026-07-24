import * as SecureStore from "expo-secure-store";
// import { Platform } from "react-native";

const ACCESS_TOKEN_KEY = "user_access_token";
const REFRESH_TOKEN_KEY = "user_refresh_token";

let cachedAccessToken: string | null = null;
let cachedRefreshToken: string | null = null;

// On iOS, specify WHEN_UNLOCKED keychain access. On Android, pass undefined to avoid KeyStore errors.
// const storeOptions =
//   Platform.OS === "ios"
//     ? { keychainAccessible: SecureStore.WHEN_UNLOCKED }
//     : undefined;

// Manage Access Token
export async function saveAccessToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
    cachedAccessToken = token;
  } catch (error) {
    console.error("Failed to encrypt and store access token:", error);
  }
}

export async function getAccessToken(): Promise<string | null> {
  if (cachedAccessToken) {
    return cachedAccessToken;
  }
  try {
    const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    cachedAccessToken = token;
    return token;
  } catch (error) {
    console.error("Failed to decrypt and read access token:", error);
    return null;
  }
}

export async function deleteAccessToken(): Promise<void> {
  cachedAccessToken = null;
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  } catch (error) {
    console.error("Failed to delete access token:", error);
  }
}

// Manage Refresh Token
export async function saveRefreshToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    cachedRefreshToken = token;
  } catch (error) {
    console.error("Failed to encrypt and store refresh token:", error);
  }
}

export async function getRefreshToken(): Promise<string | null> {
  if (cachedRefreshToken) {
    return cachedRefreshToken;
  }
  try {
    const token = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    cachedRefreshToken = token;
    return token;
  } catch (error) {
    console.error("Failed to decrypt and read refresh token:", error);
    return null;
  }
}

export async function deleteRefreshToken(): Promise<void> {
  cachedRefreshToken = null;
  try {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error("Failed to delete refresh token:", error);
  }
}


export async function saveTokens(
  accessToken: string,
  refreshToken: string,
): Promise<void> {
  await Promise.all([
    saveAccessToken(accessToken),
    saveRefreshToken(refreshToken),
  ]);
}

export async function getTokens(): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> {
  const [accessToken, refreshToken] = await Promise.all([
    getAccessToken(),
    getRefreshToken(),
  ]);
  return { accessToken, refreshToken };
}

export async function deleteTokens(): Promise<void> {
  await Promise.all([
    deleteAccessToken(),
    deleteRefreshToken(),
  ]);
}