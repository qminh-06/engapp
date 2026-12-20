"use client";

import { useState, useRef, useLayoutEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { popIn } from "@/lib/anim";

const supabase = createClient();
export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const cardRef = useRef(null);

  useLayoutEffect(() => {
    popIn(cardRef.current, { fromY: 28, scale: 0.94 });
  }, []);

  async function signUp() {
    setError("");
    setPending(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    setPending(false);

    if (error) {
      setError(error.message);
    } else {
      setError("Đăng ký thành công! Kiểm tra email để xác nhận tài khoản.");
    }
  }

  async function login() {
    setError("");
    setPending(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setPending(false);
      return;
    }
    router.refresh();
    router.push("/");
  }

  return (
    <div className="auth-page">
      <section className="auth-card" ref={cardRef}>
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
              onKeyDown={(e) => e.key === "Enter" && !pending && login()}
            />
          </label>

          <button type="button" onClick={login} disabled={pending}>
            {pending ? "Đang xử lý..." : "Đăng nhập"}
          </button>
          <button type="button" className="auth-secondary" onClick={signUp} disabled={pending}>
            Tạo tài khoản mới
          </button>
        </div>

        {error && (
          <p className="auth-message" role="alert" style={{ color: "#b42318" }}>
            {error}
          </p>
        )}

        <p className="auth-switch">
          Muốn dùng biểu mẫu đăng ký? <Link href="/register">Tạo tài khoản</Link>
        </p>
      </section>
    </div>
  );
}
