import React, { useState } from "react";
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

import { useAuthStore } from "@/store/auth.store";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/text-input";

// Define a login validation schema using Zod
const schema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const router = useRouter();
  const theme = useTheme();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      // Mimic authentication process or handle actual login
      // const response = await api.post("/auth/login", data);
      // const { user, accessToken } = response.data;
      // await saveAuthToken(accessToken);
      // setAuth(user, accessToken);

      // Temporary simulated delay for premium feel
      await new Promise((resolve) => setTimeout(resolve, 1200));

      // Temporary fallback user creation
      setAuth({ id: "1", email: data.email }, "dummy-token");
      router.replace("/(root)");
    } catch (error: any) {
      setAuthError(
        error?.response?.data?.message || "Invalid email or password",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setAuth(
        { id: "google-1", email: "googleuser@dayloom.com" },
        "google-dummy-token",
      );
      router.replace("/(root)");
    } catch (err: any) {
      setAuthError("Google Sign-In failed. Please try again.");
    } finally {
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
        <ThemedView
          className="items-center mt-4 mb-6"
          style={{ backgroundColor: "transparent" }}
        >
          <ThemedView
            className="w-17 h-17 rounded-full justify-center items-center mb-3"
            background="primarySoft"
          >
            <Image
              source={require("@/assets/images/android-icon-foreground.png")}
              className="w-14 h-14"
              resizeMode="contain"
            />
            {/* <Ionicons name="sunny-sharp" size={32} color={theme.primary} /> */}
          </ThemedView>
          <ThemedText type="title" className="font-extrabold tracking-tight">
            Dayloom
          </ThemedText>
          {/* <ThemedText
              type="small"
              style={{ color: theme.textSecondary, marginTop: 4 }}
            >
              Reflect your journey. One day at a time.
            </ThemedText> */}
        </ThemedView>

        {/* Form Fields Card */}
        <ThemedView
          className="flex-1 justify-center w-full"
          style={{ backgroundColor: "transparent" }}
        >
          <ThemedText type="sectionTitle" className="mb-6">
            Welcome Back
          </ThemedText>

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
                placeholder="Enter your password"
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

          <TouchableOpacity className="self-end mb-6" activeOpacity={0.7}>
            <ThemedText type="linkPrimary" themeColor="primary">
              Forgot Password?
            </ThemedText>
          </TouchableOpacity>

          <Button
            label="Sign In"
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
            onPress={handleGoogleLogin}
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
            Don&apos;t have an account?{" "}
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/register")}
            activeOpacity={0.7}
          >
            <ThemedText type="linkPrimary" themeColor="primary">
              Sign Up
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
