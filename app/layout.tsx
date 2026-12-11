import React from 'react';
import './globals.css';
import Link from 'next/link';
import LogoutButton from '@/components/LogoutButton';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <div className="app-shell">
          <header className="site-header">
            <div className="site-header-inner">
              <Link href="/dashboard" className="brand">
                <span className="brand-mark" aria-hidden="true">e</span>
                <span>EngApp</span>
              </Link>

              <nav className="site-nav" aria-label="Điều hướng chính">
                <Link href="/dashboard" className="site-nav-link">Tổng quan</Link>
                <Link href="/listening" className="site-nav-link">Luyện nghe</Link>
                <Link href="/speaking" className="site-nav-link">Luyện nói</Link>
                <Link href="/vocabulary" className="site-nav-link">Từ vựng</Link>
                <Link href="/progress" className="site-nav-link">Tiến độ</Link>
              </nav>

              <LogoutButton />
            </div>
          </header>

          <main className="app-main">{children}</main>

          <footer className="site-footer">
            <p className="site-footer-brand">EngApp · Học từng chút mỗi ngày</p>
            <p>© 2026 EngApp</p>
          </footer>
        </div>
      </body>
    </html>
  );
}