"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client"; // 1. Đổi dòng import này
import { useRouter } from "next/navigation";
import Link from "next/link";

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
    <div className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Chào mừng trở lại</p>
        <h1>Đăng nhập</h1>
        <p className="auth-description">Tiếp tục hành trình học tiếng Anh của bạn.</p>

        <div className="auth-form">
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              placeholder="ban@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label>
            Mật khẩu
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button type="button" onClick={login}>Đăng nhập</button>
          <button type="button" className="auth-secondary" onClick={signUp}>
            Tạo tài khoản mới
          </button>
        </div>

        <p className="auth-switch">
          Muốn dùng biểu mẫu đăng ký? <Link href="/register">Tạo tài khoản</Link>
        </p>
      </section>
    </div>
  );
}