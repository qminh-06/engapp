'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { animate, easings } from 'animejs';
import Reveal from '@/components/motion/Reveal';
import CountUp from '@/components/motion/CountUp';
import { prefersReducedMotion } from '@/lib/anim';

const TOPICS = [
  { id: 'self', label: 'Bản thân', prompt: 'Tell me about yourself and your daily routine.' },
  { id: 'travel', label: 'Du lịch', prompt: 'Talk about a place you have visited or want to visit.' },
  { id: 'work', label: 'Công việc & học tập', prompt: 'Tell me about your studies or your future career goals.' },
  { id: 'hobby', label: 'Sở thích', prompt: 'What do you enjoy doing in your free time?' },
  { id: 'opinion', label: 'Ý kiến cá nhân', prompt: 'What do you think about social media and its impact on young people?' },
];

export default function SpeakingPage() {
  const [phase, setPhase] = useState('select'); // select | warmup | chat | feedback
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesRef = useRef(null);
  const micRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Animate bong bóng tin nhắn mới nhất
  useEffect(() => {
    if (!messages.length || !messagesRef.current || prefersReducedMotion()) return;
    const bubbles = messagesRef.current.querySelectorAll('.msg-bubble');
    const last = bubbles[bubbles.length - 1];
    if (!last) return;
    const fromX = messages[messages.length - 1].role === 'user' ? 14 : -14;
    animate(last, {
      opacity: [0, 1],
      translateY: [12, 0],
      translateX: [fromX, 0],
      duration: 380,
      ease: easings.eases.outQuad,
    });
  }, [messages]);

  // Fade-in cho bong bóng "AI đang gõ"
  useEffect(() => {
    if (!isAiTyping || !messagesRef.current || prefersReducedMotion()) return;
    const el = messagesRef.current.querySelector('.typing-bubble');
    if (el) {
      animate(el, {
        opacity: [0, 1],
        translateY: [10, 0],
        scale: [0.9, 1],
        duration: 320,
        ease: easings.eases.outBack(),
      });
    }
  }, [isAiTyping]);

  // Thở nhẹ cho nút mic khi đang ghi âm
  useEffect(() => {
    const el = micRef.current;
    if (!el || !isRecording || prefersReducedMotion()) return;
    const anim = animate(el, {
      scale: [1, 1.06, 1],
      duration: 750,
      loop: true,
      ease: easings.eases.inOutSine,
    });
    return () => {
      anim.cancel();
      animate(el, { scale: 1, duration: 250, ease: easings.eases.outQuad });
    };
  }, [isRecording]);

  function speak(text) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  }

  function startRecording() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Trình duyệt không hỗ trợ. Dùng Chrome hoặc Edge nhé.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      handleUserMessage(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech error:', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => setIsRecording(false);

    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }

  async function handleUserMessage(text) {
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setIsAiTyping(true);

    const res = await fetch('/api/speaking/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: newMessages, topic: selectedTopic.label }),
    });

    const data = await res.json();
    setIsAiTyping(false);

    if (data.reply) {
      const updatedMessages = [...newMessages, { role: 'model', content: data.reply }];
      setMessages(updatedMessages);
      speak(data.reply);
    }
  }

  async function handleStartTopic(topic) {
    setSelectedTopic(topic);
    setPhase('warmup');
  }

  async function handleStartChat() {
    setPhase('chat');
    setStartTime(Date.now());
    setIsAiTyping(true);

    const opening = [{ role: 'user', content: `Let's practice speaking about: ${selectedTopic.label}. ${selectedTopic.prompt}` }];

    const res = await fetch('/api/speaking/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: opening, topic: selectedTopic.label }),
    });

    const data = await res.json();
    setIsAiTyping(false);

    if (data.reply) {
      setMessages([{ role: 'model', content: data.reply }]);
      speak(data.reply);
    }
  }

  async function handleEndChat() {
    window.speechSynthesis.cancel();
    setIsAiTyping(true);
    setPhase('feedback');

    const duration = Math.round((Date.now() - startTime) / 1000);

    const res = await fetch('/api/speaking/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, topic: selectedTopic.label }),
    });

    const data = await res.json();
    setIsAiTyping(false);

    if (data.feedback) {
      setFeedback(data.feedback);

      await fetch('/api/speaking/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic.label,
          messages,
          feedback: data.feedback,
          duration,
        }),
      });
    }
  }

  // Phase: Chọn chủ đề
  if (phase === 'select') return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-2">Luyện nói</h1>
      <p className="text-sm text-gray-400 mb-8">Chọn chủ đề để bắt đầu hội thoại với AI</p>

      <Reveal className="flex flex-col gap-3" selector=".topic-btn" staggerDelay={70}>
        {TOPICS.map(topic => (
          <button
            key={topic.id}
            onClick={() => handleStartTopic(topic)}
            className="topic-btn text-left border rounded-xl p-5 hover:border-black hover:bg-white/90 hover:shadow-sm transition-all group"
          >
            <p className="font-medium group-hover:text-black transition-colors">{topic.label}</p>
            <p className="text-sm text-gray-400 mt-1 group-hover:text-gray-600 transition-colors">{topic.prompt}</p>
          </button>
        ))}
      </Reveal>
    </div>
  );

  // Phase: Warm-up
  if (phase === 'warmup') return (
    <div className="max-w-xl mx-auto p-8">
      <Reveal selector=".warmup-card, .warmup-chip" staggerDelay={60}>
      <div className="warmup-card border rounded-2xl p-8 text-center">
        <p className="text-xs text-gray-400 uppercase tracking-widest mb-3">Chủ đề</p>
        <h2 className="text-2xl font-semibold mb-4">{selectedTopic.label}</h2>
        <p className="text-sm text-gray-500 mb-8 leading-relaxed">{selectedTopic.prompt}</p>

        <div className="bg-gray-50 rounded-xl p-4 mb-8 text-left">
          <p className="text-xs font-medium text-gray-400 mb-2">Gợi ý từ vựng:</p>
          <div className="flex flex-wrap gap-2">
            {getVocabHints(selectedTopic.id).map(word => (
              <span key={word} className="warmup-chip text-xs bg-white border rounded-lg px-3 py-1 text-gray-600">
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setPhase('select')}
            className="flex-1 border py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
          >
            ← Đổi chủ đề
          </button>
          <button
            onClick={handleStartChat}
            className="flex-1 bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            Bắt đầu →
          </button>
        </div>
      </div>
      </Reveal>
    </div>
  );

  // Phase: Chat
  if (phase === 'chat') return (
    <div className="max-w-2xl mx-auto p-8 flex flex-col" style={{ height: 'calc(100vh - 80px)' }}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium">{selectedTopic.label}</p>
        <button
          onClick={handleEndChat}
          className="text-sm text-gray-400 hover:text-red-500 border border-gray-200 px-4 py-1.5 rounded-lg transition-colors"
        >
          Kết thúc buổi
        </button>
      </div>

      {/* Messages */}
      <div ref={messagesRef} className="flex-1 overflow-y-auto flex flex-col gap-3 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`msg-bubble max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-black text-white rounded-br-sm'
                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {isAiTyping && (
          <div className="flex justify-start">
            <div className="typing-bubble bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Mic button */}
      <div className="flex flex-col items-center gap-2">
        <button
          ref={micRef}
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          disabled={isAiTyping}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
            isRecording
              ? 'mic-live bg-red-500 shadow-lg'
              : isAiTyping
              ? 'bg-gray-200 cursor-not-allowed'
              : 'bg-black hover:bg-gray-800'
          }`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" fill="white"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <line x1="12" y1="19" x2="12" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <line x1="8" y1="23" x2="16" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
        <p className="text-xs text-gray-400">
          {isRecording ? 'Đang nghe... (thả để gửi)' : isAiTyping ? 'AI đang trả lời...' : 'Giữ để nói'}
        </p>
      </div>
    </div>
  );

  // Phase: Feedback
  if (phase === 'feedback') return (
    <div className="max-w-xl mx-auto p-8">
      <h2 className="text-2xl font-semibold mb-6">Kết quả buổi nói</h2>

      {isAiTyping && (
        <div className="flex flex-col items-center py-12 text-gray-400">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin mb-3" />
          <p className="text-sm">Đang phân tích buổi nói...</p>
        </div>
      )}

      {feedback && (
        <Reveal className="flex flex-col gap-4" selector=".feedback-card" staggerDelay={80}>

          {/* Score */}
          <div className="feedback-card border rounded-2xl p-6 text-center">
            <p className="text-xs text-gray-400 mb-1">Điểm lưu loát</p>
            <p className="text-5xl font-semibold mb-1"><CountUp value={feedback.fluency_score} /><span className="text-2xl text-gray-300">/10</span></p>
            <p className="text-sm text-gray-400">{selectedTopic.label}</p>
          </div>

          {/* Good point */}
          <div className="feedback-card border border-green-100 bg-green-50 rounded-xl p-4">
            <p className="text-xs font-medium text-green-600 mb-1">✓ Điểm tốt</p>
            <p className="text-sm text-green-800">{feedback.good_point}</p>
          </div>

          {/* Improve point */}
          <div className="feedback-card border border-amber-100 bg-amber-50 rounded-xl p-4">
            <p className="text-xs font-medium text-amber-600 mb-1">→ Cần cải thiện</p>
            <p className="text-sm text-amber-800">{feedback.improve_point}</p>
          </div>

          {/* Vocab highlights */}
          {feedback.vocabulary_highlights?.length > 0 && (
            <div className="feedback-card border rounded-xl p-4">
              <p className="text-xs font-medium text-gray-400 mb-3">Từ vựng đã dùng tốt</p>
              <div className="flex flex-wrap gap-2">
                {feedback.vocabulary_highlights.map(word => (
                  <span key={word} className="text-sm bg-gray-100 px-3 py-1 rounded-lg text-gray-700">
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <button
              onClick={() => { setPhase('select'); setMessages([]); setFeedback(null); }}
              className="flex-1 border py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
            >
              Chủ đề khác
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="flex-1 bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Về Dashboard
            </button>
          </div>
        </Reveal>
      )}
    </div>
  );
}

function getVocabHints(topicId) {
  const hints = {
    self: ['currently', 'tend to', 'in my spare time', 'I\'m passionate about', 'looking forward to'],
    travel: ['breathtaking', 'local cuisine', 'off the beaten track', 'immerse myself', 'highly recommend'],
    work: ['career goal', 'specialize in', 'collaborate with', 'challenging yet rewarding', 'gain experience'],
    hobby: ['unwind', 'pick up a skill', 'dedicated to', 'it keeps me', 'I got into it'],
    opinion: ['in my opinion', 'on the other hand', 'it depends on', 'there\'s no denying', 'to a certain extent'],
  };
  return hints[topicId] || [];
}