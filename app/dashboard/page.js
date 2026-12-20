import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import HeroScene from '@/components/HeroScene';
import CountUp from '@/components/motion/CountUp';
import Reveal from '@/components/motion/Reveal';
import Tilt from '@/components/motion/Tilt';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { count: vocabCount } = await supabase
    .from('vocabulary')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const { count: speakingCount } = await supabase
    .from('speaking_sessions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const { count: listeningCount } = await supabase
    .from('sessions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const learningLinks = [
    {
      href: '/listening',
      icon: '◖))',
      title: 'Luyện nghe',
      description: 'Học cùng video và transcript thực tế',
    },
    {
      href: '/speaking',
      icon: 'Aa',
      title: 'Luyện nói',
      description: 'Thực hành hội thoại cùng AI',
    },
    {
      href: '/vocabulary',
      icon: 'A–Z',
      title: 'Từ vựng của tôi',
      description: vocabCount ? `${vocabCount} từ đã lưu` : 'Bắt đầu lưu từ mới',
    },
    {
      href: '/progress',
      icon: '↗',
      title: 'Tiến độ học tập',
      description: 'Theo dõi nhịp học của bạn',
    },
  ];

  return (
    <div className="dashboard-page">
      <Reveal className="dashboard-hero" y={16} duration={700}>
        <header className="dashboard-heading">
          <div>
            <p className="eyebrow">Không gian học tập của bạn</p>
            <h1>Xin chào<span aria-hidden="true">.</span></h1>
            <p>{user?.email || 'Sẵn sàng học thêm điều mới hôm nay?'}</p>
          </div>
          <p className="daily-note">Một chút tiếng Anh mỗi ngày sẽ tạo nên khác biệt.</p>
        </header>
        <HeroScene />
      </Reveal>

      <section aria-labelledby="activity-heading">
        <h2 className="section-label" id="activity-heading">Hoạt động của bạn</h2>
        <Reveal className="stats-grid" staggerDelay={90}>
          <div className="stat-card">
            <p className="stat-value"><CountUp value={listeningCount || 0} /></p>
            <p className="stat-label">Bài nghe đã hoàn thành</p>
          </div>
          <div className="stat-card">
            <p className="stat-value"><CountUp value={speakingCount || 0} /></p>
            <p className="stat-label">Buổi nói đã luyện</p>
          </div>
          <div className="stat-card">
            <p className="stat-value"><CountUp value={vocabCount || 0} /></p>
            <p className="stat-label">Từ vựng đã lưu</p>
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="learning-heading">
        <h2 className="section-label" id="learning-heading">Tiếp tục hành trình</h2>
        <Reveal className="learning-grid" delay={150} staggerDelay={80}>
          {learningLinks.map((item) => (
            <Tilt key={item.href} className="learning-card-wrap" maxDeg={6}>
              <Link href={item.href} className="learning-card">
                <span className="learning-icon" aria-hidden="true">{item.icon}</span>
                <span className="learning-card-copy">
                  <span className="learning-card-title">{item.title}</span>
                  <span className="learning-card-description">{item.description}</span>
                </span>
                <span className="learning-arrow" aria-hidden="true">→</span>
              </Link>
            </Tilt>
          ))}
        </Reveal>
      </section>
    </div>
  );
}
