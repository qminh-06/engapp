import { createClient } from '@/lib/supabase/server';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: 'Chưa đăng nhập' }, { status: 401 });

  const { topic, messages, feedback, duration } = await request.json();

  const { error } = await supabase
    .from('speaking_sessions')
    .insert({ user_id: user.id, topic, messages, feedback, duration });

  if (error) {
    console.error('Speaking save error:', error);
    return Response.json({ error: 'Không lưu được' }, { status: 500 });
  }

  return Response.json({ success: true });
}