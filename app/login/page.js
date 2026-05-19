"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client"; // 1. Đổi dòng import này
import { useRouter } from "next/navigation";

const supabase = createClient();
export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();


  async function signUp() {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Signup success!");
    }
  }

  async function login() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      return;
    } else {
      alert("Login success!");
      router.refresh();
      router.push("/");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">EngApp</h1>

      <input
        className="border p-2 rounded"
        type="email"
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="border p-2 rounded"
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="bg-black text-white px-4 py-2 rounded"
        onClick={signUp}
      >
        Sign Up
      </button>

      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={login}
      >
        Login
      </button>

    </main>
  );
}