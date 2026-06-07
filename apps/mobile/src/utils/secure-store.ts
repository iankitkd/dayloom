import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "user_session_token";

// Saving an authentication token safely
export async function saveAuthToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED,
    });
  } catch (error) {
    console.error("Failed to encrypt and store token:", error);
  }
}

// Extracting the token during application boot
export async function getAuthToken(): Promise<string | null> {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    return token;
  } catch (error) {
    console.error("Failed to decrypt and read token:", error);
    return null;
  }
}

// Removing the token (crucial for logout functionality)
export async function deleteAuthToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error("Failed to delete token:", error);
  }
}
