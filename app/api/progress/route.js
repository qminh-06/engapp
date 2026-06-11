import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Chưa đăng nhập' }, { status: 401 });

  // Lấy 30 ngày gần nhất của sessions (listening)
  const { data: listeningSessions } = await supabase
    .from('sessions')
    .select('score, total, completed_at')
    .eq('user_id', user.id)
    .gte('completed_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    .order('completed_at', { ascending: true });

  // Lấy 30 ngày gần nhất của speaking_sessions
  const { data: speakingSessions } = await supabase
    .from('speaking_sessions')
    .select('feedback, completed_at')
    .eq('user_id', user.id)
    .gte('completed_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    .order('completed_at', { ascending: true });

  // Tổng từ vựng
  const { count: vocabCount } = await supabase
    .from('vocabulary')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Tính streak
  const allDates = [
    ...(listeningSessions || []).map(s => s.completed_at),
    ...(speakingSessions || []).map(s => s.completed_at),
  ]
    .map(d => new Date(d).toISOString().split('T')[0])
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();

  let streak = 0;
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  let checkDate = allDates.includes(today) ? today : allDates.includes(yesterday) ? yesterday : null;

  if (checkDate) {
    streak = 1;
    let prev = new Date(checkDate);
    for (let i = allDates.indexOf(checkDate) - 1; i >= 0; i--) {
      prev.setDate(prev.getDate() - 1);
      if (allDates[i] === prev.toISOString().split('T')[0]) streak++;
      else break;
    }
  }

  // Tính điểm trung bình listening 7 ngày
  const last7 = (listeningSessions || []).slice(-7);
  const avgScore = last7.length
    ? Math.round(last7.reduce((sum, s) => sum + (s.score / s.total) * 100, 0) / last7.length)
    : null;

  // Tính điểm fluency trung bình speaking
  const avgFluency = (speakingSessions || []).length
    ? Math.round(
        speakingSessions.reduce((sum, s) => sum + (s.feedback?.fluency_score || 0), 0) /
        speakingSessions.length * 10
      ) / 10
    : null;

  // Data cho biểu đồ 7 ngày
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
    const dayLabel = new Date(Date.now() - i * 86400000)
      .toLocaleDateString('vi-VN', { weekday: 'short' });

    const listeningCount = (listeningSessions || [])
      .filter(s => s.completed_at.split('T')[0] === date).length;
    const speakingCount = (speakingSessions || [])
      .filter(s => s.completed_at.split('T')[0] === date).length;

    chartData.push({ date, label: dayLabel, listening: listeningCount, speaking: speakingCount });
  }

  return Response.json({
    streak,
    avgScore,
    avgFluency,
    vocabCount: vocabCount || 0,
    totalListening: listeningSessions?.length || 0,
    totalSpeaking: speakingSessions?.length || 0,
    chartData,
  });
}