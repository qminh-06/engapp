"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Register() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handleRegister(e) {
    e.preventDefault();

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMsg("Lỗi: " + error.message);
    } else {
      setMsg("Đăng ký thành công! Kiểm tra email để xác nhận.");
    }
  }

  return (
    <form onSubmit={handleRegister}>
      <h1>Register</h1>

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button type="submit">Đăng ký</button>

      <p>{msg}</p>
    </form>
  );
}