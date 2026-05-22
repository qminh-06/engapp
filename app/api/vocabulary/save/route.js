import { createClient } from '@/lib/supabase/server';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: 'Chưa đăng nhập' }, { status: 401 });
  }

  const { word, meaning, phonetic, context } = await request.json();

  // Nếu từ đã có thì update, không insert trùng
  const { data: existing } = await supabase
    .from('vocabulary')
    .select('id')
    .eq('user_id', user.id)
    .eq('word', word.toLowerCase())
    .single();

  if (existing) {
    return Response.json({ message: 'Từ đã có trong danh sách' });
  }

  const { error } = await supabase
    .from('vocabulary')
    .insert({
      user_id: user.id,
      word: word.toLowerCase(),
      meaning,
      phonetic,
      context_sentence: context,
      status: 'new',
    });

  if (error) {
    return Response.json({ error: 'Không lưu được' }, { status: 500 });
  }

  return Response.json({ success: true });
}