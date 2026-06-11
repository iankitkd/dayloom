import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "user_access_token";
const REFRESH_TOKEN_KEY = "user_refresh_token";

let cachedAccessToken: string | null = null;

// Manage Access Token
export async function saveAccessToken(token: string): Promise<void> {
  cachedAccessToken = token;
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED,
    });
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
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED,
    });
  } catch (error) {
    console.error("Failed to encrypt and store refresh token:", error);
  }
}

export async function getRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error("Failed to decrypt and read refresh token:", error);
    return null;
  }
}

export async function deleteRefreshToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error("Failed to delete refresh token:", error);
  }
}


export async function saveTokens(
  accessToken: string,
  refreshToken: string,
) {
  Promise.all([
    await saveAccessToken(accessToken),
    await saveRefreshToken(refreshToken)
  ])
}

export async function getTokens() {
  const [accessToken, refreshToken] = await Promise.all([
    await getAccessToken(),
    await getRefreshToken()
  ]);
  return { accessToken, refreshToken };
}

export async function deleteTokens() {
  Promise.all([
    deleteAccessToken(),
    deleteRefreshToken()
  ])
}