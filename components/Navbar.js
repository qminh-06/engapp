'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function Navbar() {
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
      <Link href="/dashboard" className="font-semibold text-gray-900 hover:opacity-70 transition-opacity">
        EngApp
      </Link>
      <div className="flex items-center gap-6">
        <Link href="/listening" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          Luyện nghe
        </Link>
        <Link href="/vocabulary" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          Từ vựng
        </Link>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-gray-700 transition-colors"
        >
          Log out
        </button>
      </div>
    </nav>
  );
}