"use client";

import { useState, useRef, useLayoutEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { popIn } from "@/lib/anim";

export default function Register() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const cardRef = useRef(null);

  useLayoutEffect(() => {
    popIn(cardRef.current, { fromY: 28, scale: 0.94 });
  }, []);

  async function handleRegister(e) {
    e.preventDefault();
    setMsg("");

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
    <div className="auth-page">
      <section className="auth-card" ref={cardRef}>
        <p className="eyebrow">Bắt đầu từ hôm nay</p>
        <h1>Tạo tài khoản</h1>
        <p className="auth-description">Lưu lại tiến độ và xây dựng thói quen học mỗi ngày.</p>

        <form className="auth-form" onSubmit={handleRegister}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              placeholder="ban@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Mật khẩu
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Tạo mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit">Đăng ký</button>
        </form>

        {msg && <p className="auth-message" role="status">{msg}</p>}
        <p className="auth-switch">
          Đã có tài khoản? <Link href="/login">Đăng nhập</Link>
        </p>
      </section>
    </div>
  );
}
