import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Lấy số từ vựng đã lưu
  const { count: vocabCount } = await supabase
    .from('vocabulary')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Lấy số buổi nói đã luyện
  const { count: speakingCount } = await supabase
    .from('speaking_sessions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Lấy số bài nghe đã làm
  const { count: listeningCount } = await supabase
    .from('sessions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  return (
    <div className="max-w-2xl mx-auto p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Xin chào 👋</h1>
        <p className="text-sm text-gray-400 mt-1">{user?.email}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="border rounded-xl p-4 text-center">
          <p className="text-2xl font-semibold">{listeningCount || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Bài nghe</p>
        </div>
        <div className="border rounded-xl p-4 text-center">
          <p className="text-2xl font-semibold">{speakingCount || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Buổi nói</p>
        </div>
        <div className="border rounded-xl p-4 text-center">
          <p className="text-2xl font-semibold">{vocabCount || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Từ vựng</p>
        </div>
      </div>

      {/* Main actions */}
      <div className="flex flex-col gap-3">
        <Link
          href="/listening"
          className="flex items-center gap-4 p-5 border rounded-2xl hover:border-black hover:bg-white/90 hover:shadow-sm transition-all group"
        >
          <span className="text-2xl">🎧</span>
          <div className="flex-1">
            <p className="font-medium group-hover:text-black transition-colors">Luyện nghe</p>
            <p className="text-sm text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">
              Practice with real YouTube audio
            </p>
          </div>
          <span className="text-gray-300 group-hover:text-gray-600 transition-colors">→</span>
        </Link>

        <Link
          href="/speaking"
          className="flex items-center gap-4 p-5 border rounded-2xl hover:border-black hover:bg-white/90 hover:shadow-sm transition-all group"
        >
          <span className="text-2xl">🗣️</span>
          <div className="flex-1">
            <p className="font-medium group-hover:text-black transition-colors">Luyện nói</p>
            <p className="text-sm text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">
              Practice conversation with AI
            </p>
          </div>
          <span className="text-gray-300 group-hover:text-gray-600 transition-colors">→</span>
        </Link>

        <Link
          href="/vocabulary"
          className="flex items-center gap-4 p-5 border rounded-2xl hover:border-black hover:bg-white/90 hover:shadow-sm transition-all group"
        >
          <span className="text-2xl">📖</span>
          <div className="flex-1">
            <p className="font-medium group-hover:text-black transition-colors">Từ vựng của tôi</p>
            <p className="text-sm text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">
              {vocabCount ? `${vocabCount} từ đã lưu` : 'Chưa có từ nào'}
            </p>
          </div>
          <span className="text-gray-300 group-hover:text-gray-600 transition-colors">→</span>
        </Link>

        <Link
          href="/progress"
          className="flex items-center gap-4 p-5 border rounded-2xl hover:border-black hover:bg-white/90 hover:shadow-sm transition-all group"
        >
          <span className="text-2xl">📊</span>
          <div className="flex-1">
            <p className="font-medium group-hover:text-black transition-colors">Tiến độ học tập</p>
            <p className="text-sm text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">
              Xem tiến độ và thống kê
            </p>
          </div>
          <span className="text-gray-300 group-hover:text-gray-600 transition-colors">→</span>
        </Link>
      </div>
    </div>
  );
}