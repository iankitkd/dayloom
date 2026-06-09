import { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome } from "@expo/vector-icons";

import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";

import { useAuthStore } from "@/store/auth.store";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/text-input";
import { authApi } from "@/api/auth";

WebBrowser.maybeCompleteAuthSession();

// Define register validation schema using Zod
const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterScreen() {
  const router = useRouter();
  const theme = useTheme();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Configure Google Auth Request
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  });

  // Watch for Google Sign-In redirect response
  useEffect(() => {
    if (response?.type === "success" && response.authentication) {
      const { idToken } = response.authentication;
      if (idToken) {
        handleGoogleLoginWithToken(idToken);
      }
    }
  }, [response]);

  const handleGoogleLoginWithToken = async (idToken: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const data = await authApi.googleLogin(idToken);
      const { user, accessToken, refreshToken } = data;
      setAuth(user, accessToken, refreshToken);
      router.replace("/(root)");
    } catch (err: any) {
      setAuthError(
        err?.response?.data?.message || "Google Authentication with backend failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      // confirmPassword: "",
      // agreeToTerms: false,
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const res = await authApi.signup(data);
      const { user, accessToken, refreshToken } = res;
      setAuth(user, accessToken, refreshToken);
      router.replace("/(root)");
    } catch (error: any) {
      setAuthError(
        error?.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      // Trigger native browser Google Sign-in flow
      const result = await promptAsync();
      if (result.type !== "success") {
        setIsLoading(false);
      }
    } catch (err: any) {
      setAuthError("Google registration failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-between px-6 pt-8 pb-6"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo & Header Section */}
        <ThemedView className="items-center mt-4 mb-6">
          <ThemedView
            className="w-16 h-16 rounded-full justify-center items-center mb-3"
            background="primarySoft"
          >
            <Image
              source={require("@/assets/images/icon.png")}
              className="w-16 h-16 rounded-full"
              resizeMode="contain"
            />
          </ThemedView>
          <ThemedText type="title" className="font-extrabold tracking-tight">
            Dayloom
          </ThemedText>
          {/* <ThemedText
              type="small"
              style={{ color: theme.textSecondary, marginTop: 4 }}
            >
              Create an account to begin reflecting on your days.
            </ThemedText> */}
        </ThemedView>

        {/* Form Fields Card */}
        <ThemedView className="flex-1 justify-center w-full">
          <ThemedText type="sectionTitle" className="mb-6">
            Get Started
          </ThemedText>
          {/* <ThemedText
              type="small"
              style={{ color: theme.textSecondary, marginBottom: 20 }}
            >
              Join us to customize your reflections, set daily goals, and map
              your journey.
            </ThemedText> */}

          {authError && (
            <ThemedView
              className="flex-row items-center p-3 rounded-xl mb-4"
              background="accentSoft"
            >
              <Ionicons
                name="alert-circle"
                size={20}
                color={theme.accent}
                style={{ marginRight: 8 }}
              />
              <ThemedText
                type="smallBold"
                themeColor="accent"
                className="flex-1"
              >
                {authError}
              </ThemedText>
            </ThemedView>
          )}

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Full Name"
                placeholder="Your name"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.name?.message}
                leftIcon={
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={theme.textSecondary}
                  />
                }
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Email Address"
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.email?.message}
                leftIcon={
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={theme.textSecondary}
                  />
                }
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Password"
                placeholder="At least 6 characters"
                secureTextEntry
                autoCapitalize="none"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.password?.message}
                leftIcon={
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={theme.textSecondary}
                  />
                }
              />
            )}
          />

          {/* <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Confirm Password"
                placeholder="Re-enter password"
                secureTextEntry
                autoCapitalize="none"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.confirmPassword?.message}
                leftIcon={
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={theme.textSecondary}
                  />
                }
              />
            )}
          /> */}

          {/* Checkbox Container */}
          {/* <Controller
            control={control}
            name="agreeToTerms"
            render={({ field: { onChange, value } }) => (
              <ThemedView className="mb-5 pl-1">
                <ThemedView className="flex-row items-start">
                  <Pressable
                    onPress={() => onChange(!value)}
                    className="w-5 h-5 border-[1.5px] rounded-md mr-3 justify-center items-center mt-[2px]"
                    style={{
                      borderColor: errors.agreeToTerms
                        ? theme.accent
                        : theme.border,
                      backgroundColor: value ? theme.primary : "transparent",
                    }}
                  >
                    {value && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={theme.background}
                      />
                    )}
                  </Pressable>
                  <ThemedView className="flex-1">
                    <ThemedText type="small" themeColor="textSecondary">
                      I agree to the{" "}
                      <ThemedText type="linkPrimary" themeColor="primary">
                        Terms of Service
                      </ThemedText>{" "}
                      and{" "}
                      <ThemedText type="linkPrimary" themeColor="primary">
                        Privacy Policy
                      </ThemedText>
                    </ThemedText>
                  </ThemedView>
                </ThemedView>
                {errors.agreeToTerms && (
                  <ThemedText
                    type="smallBold"
                    className="mt-2"
                    themeColor="accent"
                  >
                    {errors.agreeToTerms.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          /> */}

          <ThemedText
            type="small"
            themeColor="textSecondary"
            className="text-center my-2"
          >
            By continuing, you agree to our{" "}
            <ThemedText type="linkPrimary" themeColor="primary">
              Terms
            </ThemedText>{" "}
            and{" "}
            <ThemedText type="linkPrimary" themeColor="primary">
              Privacy Policy
            </ThemedText>
            .
          </ThemedText>

          <Button
            label="Create Account"
            variant="primary"
            size="lg"
            loading={isLoading}
            onPress={handleSubmit(onSubmit)}
            className="mb-6"
          />

          {/* Divider */}
          <ThemedView className="flex-row items-center mb-6">
            <ThemedView className="flex-1 h-px" background="border" />
            <ThemedText
              type="small"
              className="mx-3"
              themeColor="textSecondary"
            >
              or continue with
            </ThemedText>
            <ThemedView className="flex-1 h-px" background="border" />
          </ThemedView>

          {/* Social Button */}
          <Button
            variant="secondary"
            size="lg"
            onPress={handleGoogleRegister}
            className="mb-2"
            leftIcon={
              <FontAwesome name="google" size={18} color={theme.text} />
            }
          >
            Continue with Google
          </Button>
        </ThemedView>

        {/* Footer Section */}
        <ThemedView className="flex-row justify-center items-center mt-8">
          <ThemedText type="small" themeColor="textSecondary">
            Already have an account?{" "}
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.replace("/(auth)/login")}
            activeOpacity={0.7}
          >
            <ThemedText type="linkPrimary" themeColor="primary">
              Sign In
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
