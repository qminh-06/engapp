import { createClient } from '@/lib/supabase/server';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: 'Chưa đăng nhập' }, { status: 401 });
  }

  const { videoId, start, duration, segments, exercise } = await request.json();

  const { data, error } = await supabase
    .from('lessons')
    .insert({
      user_id: user.id,
      youtube_url: `https://youtube.com/watch?v=${videoId}`,
      transcript: segments,
      exercise_data: exercise,
      start_time: start,
      duration,
    })
    .select()
    .single();

  if (error) {
    console.error('Supabase error:', error);
    return Response.json({ error: 'Không lưu được' }, { status: 500 });
  }

  return Response.json({ lessonId: data.id });
}