import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, MessageSquare, BookOpen, CheckCircle, Zap, AlertTriangle, ArrowRight } from 'lucide-react';

export function CommunicationPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiFeedback, setAiFeedback] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [lessonActive, setLessonActive] = useState(true);

  // Simulated AI Speech Coach Lessons
  const lessons = [
    { title: 'Eliminating Filler Words', tip: 'Avoid "um", "like", and "you know". Pause silently instead to convey confidence.' },
    { title: 'Active Voice', tip: 'Say "I implemented the feature" instead of "The feature was implemented by me".' },
    { title: 'Structuring Answers', tip: 'Use the STAR method: Situation, Task, Action, Result.' },
  ];

  const handleMicClick = () => {
    if (isRecording) {
      setIsRecording(false);
      setAnalyzing(true);
      // Simulate AI analysis
      setTimeout(() => {
        setAnalyzing(false);
        setAiFeedback({
          grammar: 'Good, but watch your verb tenses.',
          clarity: 85,
          pace: 'Perfect (140 wpm)',
          fillers: 2,
          suggestions: [
            { text: 'Try replacing "I think" with "I am confident that"', type: 'improvement' },
            { text: 'You used the filler word "um" 2 times', type: 'warning' }
          ]
        });
      }, 1500);
    } else {
      setIsRecording(true);
      setTranscript('');
      setAiFeedback(null);
      // Simulate real-time speech transcription
      if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (e: any) => {
          const text = Array.from(e.results)
            .map((r: any) => r[0].transcript)
            .join(' ');
          setTranscript(text);
        };
        recognition.start();
      } else {
        // Fallback simulation
        let text = "Well, um, I recently worked on a React project where I, like, built the entire frontend dashboard. ";
        let current = "";
        let i = 0;
        const interval = setInterval(() => {
          if (i < text.length) {
            current += text[i];
            setTranscript(current);
            i++;
          } else {
            clearInterval(interval);
          }
        }, 50);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto h-full pb-10">
      <div>
        <h2 className="text-xl font-bold text-white">AI Communication Coach</h2>
        <p className="text-sm text-white/50 mt-1">Practice speaking and get real-time feedback on grammar, clarity, and tone</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left: Speaking Area */}
        <div className="md:col-span-2 space-y-6">
          {/* Prompt Box */}
          <div className="p-6 rounded-2xl" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(168,85,247,0.05))', border: '1px solid rgba(99,102,241,0.2)' }}>
            <div className="flex gap-3 mb-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Volume2 size={16} className="text-white" />
              </div>
              <div>
                <p className="text-sm text-indigo-300 font-medium mb-1">AI Coach says:</p>
                <p className="text-white text-lg">"Tell me about a time you had to learn a new technology quickly to complete a project."</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="text-xs px-3 py-1.5 rounded-lg text-white/60 bg-white/5 hover:bg-white/10 transition-colors">New Practice Prompt</button>
            </div>
          </div>

          {/* Recording Box */}
          <div className="p-6 rounded-2xl text-center relative overflow-hidden"
            style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
            
            <button
              onClick={handleMicClick}
              className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center transition-all ${isRecording ? 'animate-pulse-glow shadow-[0_0_40px_rgba(239,68,68,0.4)]' : 'shadow-[0_0_30px_rgba(99,102,241,0.2)]'}`}
              style={{ background: isRecording ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #6366f1, #a855f7)' }}
            >
              {isRecording ? <MicOff size={32} className="text-white" /> : <Mic size={32} className="text-white" />}
            </button>
            
            <h3 className="text-lg font-bold text-white mb-2">
              {isRecording ? 'Listening...' : 'Tap the microphone to begin'}
            </h3>
            
            {/* Live Transcript Area */}
            <div className="mt-6 p-4 rounded-xl min-h-[120px] text-left relative"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px inset rgba(255,255,255,0.05)' }}>
              {!transcript && !isRecording && <p className="text-white/30 text-center mt-8 italic">Your speech will appear here...</p>}
              <p className="text-white/90 leading-relaxed">{transcript}</p>
              {isRecording && <span className="inline-block w-2 h-4 bg-indigo-400 ml-1 animate-pulse" />}
            </div>

            {analyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10" style={{ background: 'rgba(15,15,26,0.9)', backdropFilter: 'blur(4px)' }}>
                <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-3" />
                <p className="text-indigo-400 font-medium">AI is analyzing your communication...</p>
              </div>
            )}
          </div>

          {/* Feedback Section */}
          <AnimatePresence>
            {aiFeedback && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-2xl" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <h3 className="font-bold text-green-400 mb-4 flex items-center gap-2"><CheckCircle size={18} /> Feedback Ready</h3>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <p className="text-xs text-white/50 mb-1">Clarity Score</p>
                    <p className="text-2xl font-bold text-white">{aiFeedback.clarity}%</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <p className="text-xs text-white/50 mb-1">Speaking Pace</p>
                    <p className="text-sm font-bold text-white mt-2">{aiFeedback.pace}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <p className="text-xs text-white/50 mb-1">Filler Words</p>
                    <p className="text-2xl font-bold text-yellow-400">{aiFeedback.fillers}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-white/70">Suggestions</h4>
                  {aiFeedback.suggestions.map((s: any, i: number) => (
                    <div key={i} className="flex gap-3 items-start p-3 rounded-xl"
                      style={{ background: s.type === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(99,102,241,0.1)' }}>
                      {s.type === 'warning' ? <AlertTriangle size={16} className="text-yellow-400 mt-0.5" /> : <Zap size={16} className="text-indigo-400 mt-0.5" />}
                      <p className="text-sm text-white/80">{s.text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: AI Lessons Panel */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen size={16} className="text-indigo-400" /> Communication Lessons
            </h3>
            <div className="space-y-3">
              {lessons.map((lesson, idx) => (
                <div key={idx} className="p-4 rounded-xl transition-all cursor-pointer hover:bg-white/5"
                  style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
                  <p className="text-sm font-bold text-white mb-1">{lesson.title}</p>
                  <p className="text-xs text-white/60 leading-relaxed">{lesson.tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl text-center" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15))', border: '1px solid rgba(99,102,241,0.3)' }}>
            <MessageSquare size={24} className="mx-auto text-indigo-400 mb-2" />
            <p className="text-sm font-semibold text-white mb-1">Want to practice a full conversation?</p>
            <p className="text-xs text-white/50 mb-4">Jump into the AI Chat for interactive back-and-forth dialogue.</p>
            <button className="btn-primary text-sm py-2 px-4 w-full flex justify-center items-center gap-2">
              Go to AI Chat <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
