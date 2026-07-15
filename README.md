# EngApp — Ứng dụng học tiếng Anh Full-Stack

> Luyện nghe, luyện nói và xây dựng từ vựng qua nội dung YouTube thực tế, với AI làm bạn đồng hành.

**Live demo:** [engapp.vercel.app](https://engapp.vercel.app)  
**GitHub:** [github.com/qminh-06/engapp](https://github.com/qminh-06/engapp)

---

## Tính năng

### Luyện nghe
- Paste link YouTube bất kỳ → app tự lấy transcript
- Tự động chia transcript thành đoạn 1–3 phút
- AI (Gemini) tạo bài Gap Fill 8 chỗ trống theo trình độ B1–B2
- Submit → chấm điểm tức thì, hiện đáp án đúng

### Luyện nói
- Chọn 1 trong 5 chủ đề: Bản thân, Du lịch, Công việc, Sở thích, Ý kiến cá nhân
- Màn hình warm-up với gợi ý từ vựng trước khi bắt đầu
- Hội thoại real-time với AI bằng giọng nói (push-to-talk)
- AI phản hồi bằng text + đọc to (Text-to-Speech)
- Feedback sau buổi: điểm lưu loát, điểm tốt, điểm cần cải thiện

### Từ vựng
- Click vào bất kỳ từ nào trong transcript → popup hiện nghĩa + phiên âm
- Lưu từ kèm câu context gốc vào danh sách cá nhân
- Phát âm từ bằng 1 click

### Tiến độ
- Streak học liên tiếp theo ngày
- Biểu đồ hoạt động 7 ngày
- Điểm trung bình Gap Fill và điểm lưu loát Speaking

---

## Tech Stack

| Layer | Công nghệ |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS |
| Auth & Database | Supabase (PostgreSQL + RLS) |
| AI | Google Gemini API |
| Transcript | Supadata.ai |
| YouTube Player | react-youtube |
| Speech | Web Speech API (STT + TTS) |
| Deploy | Vercel (CI/CD) |

---

## Cấu trúc project

```
engapp/
├── app/
│   ├── api/
│   │   ├── exercise/generate/    # Gemini tạo Gap Fill
│   │   ├── lesson/save/          # Lưu bài tập vào DB
│   │   ├── session/save/         # Lưu kết quả bài làm
│   │   ├── speaking/
│   │   │   ├── chat/             # AI hội thoại
│   │   │   ├── feedback/         # Phân tích buổi nói
│   │   │   └── save/             # Lưu speaking session
│   │   ├── vocabulary/
│   │   │   ├── save/             # Lưu từ vựng
│   │   │   └── list/             # Lấy danh sách từ
│   │   ├── progress/             # Dữ liệu tiến độ
│   │   └── youtube/transcript/   # Lấy transcript YouTube
│   ├── dashboard/
│   ├── exercise/
│   ├── listening/
│   ├── speaking/
│   ├── vocabulary/
│   ├── progress/
│   ├── login/
│   └── register/
├── components/
│   ├── GapFill.js
│   ├── ClickableTranscript.js
│   ├── WordPopup.js
│   └── LogoutButton.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.js
│   │   └── server.js
│   └── splitSegments.js
└── middleware.js
```

---

## Database Schema

```sql
-- Thông tin người dùng
profiles (id, full_name, level, created_at)

-- Bài tập đã tạo (cache tránh gọi AI lại)
lessons (id, user_id, youtube_url, transcript, exercise_data, start_time, duration)

-- Từ vựng đã lưu
vocabulary (id, user_id, word, meaning, phonetic, context_sentence, status, created_at)

-- Kết quả bài Gap Fill
sessions (id, user_id, lesson_id, score, total, completed_at)

-- Buổi luyện nói
speaking_sessions (id, user_id, topic, messages, feedback, duration, completed_at)
```

Tất cả bảng đều bật **Row Level Security** — mỗi user chỉ đọc/ghi được data của chính mình.

---

## Chạy locally

### Yêu cầu
- Node.js 18+
- Tài khoản Supabase (free)
- Gemini API key (free tại [aistudio.google.com](https://aistudio.google.com))
- Supadata API key (free tier tại [supadata.ai](https://supadata.ai))

### Cài đặt

```bash
# Clone repo
git clone https://github.com/qminh-06/engapp.git
cd engapp

# Cài dependencies
npm install

# Tạo file env
cp .env.example .env.local
```

### Cấu hình `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
SUPADATA_API_KEY=your_supadata_api_key
```

### Tạo bảng trong Supabase

Chạy SQL sau trong Supabase SQL Editor:

```sql
-- Bảng profiles
CREATE TABLE public.profiles (
  id uuid REFERENCES auth.users(id) PRIMARY KEY,
  full_name text,
  level text,
  created_at timestamptz DEFAULT now()
);

-- Bảng lessons
CREATE TABLE public.lessons (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  youtube_url text,
  transcript jsonb,
  exercise_data jsonb,
  start_time float4,
  duration float4,
  created_at timestamptz DEFAULT now()
);

-- Bảng vocabulary
CREATE TABLE public.vocabulary (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  word text,
  meaning text,
  phonetic text,
  context_sentence text,
  status text DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

-- Bảng sessions
CREATE TABLE public.sessions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  lesson_id uuid,
  score int4,
  total int4,
  completed_at timestamptz DEFAULT now()
);

-- Bảng speaking_sessions
CREATE TABLE public.speaking_sessions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  topic text,
  messages jsonb,
  feedback jsonb,
  duration int4,
  completed_at timestamptz DEFAULT now()
);

-- Bật RLS cho tất cả bảng
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.speaking_sessions ENABLE ROW LEVEL SECURITY;

-- Grant quyền
GRANT INSERT, SELECT ON public.lessons TO authenticated;
GRANT INSERT, SELECT ON public.vocabulary TO authenticated;
GRANT INSERT, SELECT ON public.sessions TO authenticated;
GRANT INSERT, SELECT ON public.speaking_sessions TO authenticated;
```

### Chạy dev server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) — lưu ý YouTube embed không chạy trên localhost, cần test trên Vercel URL.

---

## Deploy

App được deploy tự động lên Vercel mỗi khi push lên nhánh `main`.

```bash
git push origin main
# → Vercel tự động build và deploy
```

Thêm các environment variables vào Vercel Dashboard trước khi deploy lần đầu:
`Settings → Environment Variables → Add`

---

## Luồng hoạt động chính

```
Listening:
User paste YouTube URL
  → /api/youtube/transcript → Supadata.ai
  → mergeShortSegments() + splitIntoChunks()
  → User chọn đoạn
  → /api/exercise/generate → Gemini API
  → /api/lesson/save → Supabase
  → User làm bài → /api/session/save

Speaking:
User chọn chủ đề → Warm-up screen
  → /api/speaking/chat → Gemini (multi-turn)
  → SpeechSynthesis đọc to phản hồi
  → SpeechRecognition ghi âm user
  → Lặp lại đến khi kết thúc
  → /api/speaking/feedback → Gemini phân tích
  → /api/speaking/save → Supabase
```
