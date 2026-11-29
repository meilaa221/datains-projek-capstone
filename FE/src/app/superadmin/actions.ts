"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_SESSION_COOKIE, opsiCookieSesi } from "@/lib/admin-session";
import { apiKirim } from "@/lib/api";

/** `username` dikembalikan agar isian tidak kosong lagi setelah login gagal. */
export type LoginState = { error?: string; username?: string } | undefined;

/** Akun diperiksa backend; token sesi yang diterbitkannya disimpan di cookie httpOnly. */
export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Username dan kata sandi wajib diisi.", username };
  }

  let hasil: { error: string } | { token: string; maxAge: number };
  try {
    hasil = await apiKirim("POST", "/auth/login", { username, password });
  } catch (error) {
    return { error: (error as Error).message, username };
  }
  if ("error" in hasil) return { error: hasil.error, username };

  // Durasi sesi mengikuti menu Pengaturan (dihitung backend); bawaan 8 jam.
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, hasil.token, opsiCookieSesi(hasil.maxAge));

  redirect("/superadmin/beranda");
}

export async function logout() {
  // Dicatat di log aktivitas backend selagi token masih ada.
  await apiKirim("POST", "/auth/logout").catch(() => null);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", opsiCookieSesi(0));
  redirect(`/${process.env.ADMIN_LOGIN_PATH ?? ""}`);
}
