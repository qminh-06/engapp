import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="flex gap-3 mt-6">
      <Link
        href="/listening"
        className="flex-1 bg-black text-white text-center py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
      >
        Luyện nghe →
      </Link>
      <Link
        href="/vocabulary"
        className="flex-1 border border-gray-200 text-center py-3 rounded-xl text-sm text-gray-600 hover:border-gray-400 transition-colors"
      >
        Từ vựng ({/* số từ sau này */})
      </Link>
    </div>
    );
}
