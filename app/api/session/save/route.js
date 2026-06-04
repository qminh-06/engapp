import { createClient } from '@/lib/supabase/server';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: 'Chưa đăng nhập' }, { status: 401 });
  }

  const { lessonId, score, total } = await request.json();

  const { error } = await supabase
    .from('sessions')
    .insert({
      user_id: user.id,
      lesson_id: lessonId,
      score,
      total,
      completed_at: new Date().toISOString(),
    });

  if (error) {
    console.error('Session save error:', error);
    return Response.json({ error: 'Không lưu được' }, { status: 500 });
  }

  return Response.json({ success: true });
}