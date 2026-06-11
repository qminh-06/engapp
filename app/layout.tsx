import React from 'react';
import './globals.css';
import Link from 'next/link';
import LogoutButton from '@/components/LogoutButton';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <nav style={{
            width: 200,
            padding: '1.5rem 1rem',
            borderRight: '0.5px solid #e5e5e5',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}>
            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>EngApp</p>
            <Link href="/dashboard" style={navStyle}>Dashboard</Link>
            <Link href="/listening" style={navStyle}>Luyện nghe</Link>
            <Link href="/vocabulary" style={navStyle}>Từ vựng</Link>
            <Link href="/progress" style={navStyle}>Tiến độ</Link>

            {/* Logout đẩy xuống cuối sidebar */}
            <div style={{ marginTop: 'auto' }}>
              <LogoutButton />
            </div>
          </nav>

          <main style={{ flex: 1, overflow: 'auto' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

const navStyle = {
  fontSize: 14,
  padding: '6px 10px',
  borderRadius: 6,
  color: 'inherit',
  textDecoration: 'none',
  display: 'block',
};