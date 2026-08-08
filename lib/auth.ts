import { supabase } from "./supabase";

/* ---------------- Register ---------------- */

export async function register(
  name: string,
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
    },
  });

  return { data, error };
}

/* ---------------- Login ---------------- */

export async function login(
  email: string,
  password: string
) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  return { data, error };
}

/* ---------------- Logout ---------------- */

export async function logout() {
  const { error } = await supabase.auth.signOut();

  return error;
}

/* ---------------- Current User ---------------- */

export async function getUser() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

/* ---------------- Session ---------------- */

export async function getSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session;
}