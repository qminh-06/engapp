import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: 'Chưa đăng nhập' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('vocabulary')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return Response.json({ error: 'Không lấy được dữ liệu' }, { status: 500 });
  }

  return Response.json({ words: data });
}