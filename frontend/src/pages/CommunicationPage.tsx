import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Volume2, MessageSquare, BookOpen, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const PROMPTS = [
  'Tell me about a time you had to learn a new technology quickly to ship a project.',
  'Describe a production bottleneck you diagnosed and how you measured the fix.',
  'Walk through a disagreement on technical architecture and how you resolved it.',
];

export function CommunicationPage() {
  const [promptIdx, setPromptIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<{
    clarity: number;
    wordCount: number;
    fillerCount: number;
    tips: string[];
  } | null>(null);
  const recognitionRef = useRef<any>(null);
  const navigate = useNavigate();

  const lessons = [
    {
      title: 'Eliminate Filler Words',
      tip: 'Pause silently for 1 second instead of saying "um", "uh", or "like" to project authority.',
    },
    {
      title: 'Use Active Engineering Verbs',
      tip: 'Lead with "I architected" or "I reduced latency by 35%" rather than passive team phrasing.',
    },
    {
      title: '90-Second STAR Pacing',
      tip: 'Spend 20% on Situation/Task, 50% on Action, and 30% on measurable Result.',
    },
  ];

  const analyzeTranscript = (text: string) => {
    const clean = text.trim();
    if (!clean) {
      toast.error('Please speak or type a response first.');
      return;
    }
    const words = clean.split(/\s+/).filter(Boolean);
    const fillers = (clean.toLowerCase().match(/\b(um|uh|like|you know|basically|actually)\b/g) || []).length;
    const hasMetrics = /\d+%|\d+\s*(ms|seconds|users|x)/i.test(clean);
    const clarity = Math.max(45, Math.min(98, 86 - fillers * 6 + (hasMetrics ? 8 : 0) + (words.length >= 25 ? 4 : -10)));

    const tips: string[] = [];
    if (fillers > 0) tips.push(`Detected ${fillers} filler phrase(s) — pause briefly between sentences.`);
    if (!hasMetrics) tips.push('Add at least one quantified metric (%, latency, or scale) to strengthen your Result.');
    if (words.length < 25) tips.push('Expand your Action step with specific tools and technical decisions.');
    if (tips.length === 0) tips.push('Clear, concise structure with strong ownership and minimal filler words.');

    setFeedback({ clarity, wordCount: words.length, fillerCount: fillers, tips });
  };

  const handleMicClick = () => {
    if (isRecording) {
      recognitionRef.current?.stop?.();
      setIsRecording(false);
      analyzeTranscript(transcript);
      return;
    }

    setFeedback(null);
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (e: any) => {
        const text = Array.from(e.results)
          .map((r: any) => r[0].transcript)
          .join(' ');
        setTranscript(text);
      };
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } else {
      toast.error('Browser speech recognition is unavailable — type or paste your response below to analyze.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-5">
          <div className="saas-card p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
                <Volume2 size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-500 mb-1">Behavioral Prompt</p>
                <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--hs-text)' }}>
                  "{PROMPTS[promptIdx]}"
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setPromptIdx((i) => (i + 1) % PROMPTS.length);
                setFeedback(null);
              }}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Next Prompt
            </button>
          </div>

          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                Spoken or Written Response Practice
              </h3>
              <button
                onClick={handleMicClick}
                className={`btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5 ${
                  isRecording ? 'bg-rose-600' : ''
                }`}
              >
                {isRecording ? <MicOff size={14} /> : <Mic size={14} />}
                {isRecording ? 'Stop & Analyze' : 'Start Microphone'}
              </button>
            </div>

            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={5}
              placeholder="Speak via microphone or type your behavioral response here..."
              className="input-field resize-none"
            />

            <div className="flex justify-end">
              <button onClick={() => analyzeTranscript(transcript)} className="btn-secondary text-xs">
                Analyze Clarity & Fillers
              </button>
            </div>
          </div>

          {feedback && (
            <div className="saas-card p-5 space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2 text-emerald-500">
                <CheckCircle size={16} /> Communication Analysis Ready
              </h3>
              <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
                <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--hs-surface-muted)' }}>
                  <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                    Clarity Score
                  </p>
                  <p className="text-xl font-bold mt-0.5" style={{ color: 'var(--hs-text)' }}>
                    {feedback.clarity}%
                  </p>
                </div>
                <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--hs-surface-muted)' }}>
                  <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                    Word Count
                  </p>
                  <p className="text-xl font-bold mt-0.5" style={{ color: 'var(--hs-text)' }}>
                    {feedback.wordCount}
                  </p>
                </div>
                <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--hs-surface-muted)' }}>
                  <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                    Filler Words
                  </p>
                  <p className="text-xl font-bold mt-0.5 text-amber-500">{feedback.fillerCount}</p>
                </div>
              </div>
              <div className="space-y-2">
                {feedback.tips.map((t, i) => (
                  <p key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--hs-text-muted)' }}>
                    <AlertTriangle size={13} className="text-indigo-500 flex-shrink-0 mt-0.5" /> {t}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="saas-card p-5 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
              <BookOpen size={15} className="text-indigo-500" /> Speaking Playbook
            </h3>
            {lessons.map((l) => (
              <div key={l.title} className="p-3 rounded-xl" style={{ backgroundColor: 'var(--hs-surface-muted)' }}>
                <p className="text-xs font-bold mb-1" style={{ color: 'var(--hs-text)' }}>
                  {l.title}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                  {l.tip}
                </p>
              </div>
            ))}
          </div>

          <div className="saas-card p-5 text-center space-y-3">
            <MessageSquare size={22} className="mx-auto text-indigo-500" />
            <p className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
              Practice Live Dialogue
            </p>
            <p className="text-xs" style={{ color: 'var(--hs-text-muted)' }}>
              Refine behavioral stories directly with the Gemini AI Mentor.
            </p>
            <button onClick={() => navigate('/chat')} className="btn-primary w-full text-xs flex items-center justify-center gap-1.5">
              Open AI Mentor <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
