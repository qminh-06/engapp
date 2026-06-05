import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-gray-400">
      <p className="text-6xl font-semibold text-gray-200">404</p>
      <p className="text-sm">Trang không tồn tại</p>
      <Link href="/dashboard" className="text-sm text-black underline">
        Về Dashboard
      </Link>
    </div>
  );
}