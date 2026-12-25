"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  PRESET_NAME,
  PRESET_PASSWORD,
  AUTH_COOKIE_NAME,
  TOKEN_MAX_AGE,
  createAuthToken,
} from "@/lib/auth";

export type LoginResult = {
  success?: boolean;
  error?: string;
};

export async function loginAction(
  _prevState: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  const name = (formData.get("name") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!name || !password) {
    return { error: "Please enter both your name and password." };
  }

  if (name !== PRESET_NAME || password !== PRESET_PASSWORD) {
    return { error: "Incorrect name or password. Please verify your credentials." };
  }

  const token = createAuthToken(name);
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  });

  return { success: true };
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  redirect("/login");
}
