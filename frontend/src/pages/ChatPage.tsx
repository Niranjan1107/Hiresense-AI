import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Bot, User, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { chatService } from '../services/api';
import type { ChatMessage } from '../types';

const QUICK_PROMPTS = [
  'How can I raise my resume ATS score above 85%?',
  'Explain JWT authentication vs HttpOnly session cookies',
  'Design a scalable URL shortener API',
  'How to structure a STAR answer for system failure?',
];

function SafeMarkdownText({ text }: { text: string }) {
  const blocks = text.split(/```([\s\S]*?)```/g);
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blocks.map((block, idx) => {
        if (idx % 2 === 1) {
          return (
            <pre
              key={idx}
              className="p-3 rounded-lg overflow-x-auto text-xs font-mono"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', color: '#e2e8f0' }}
            >
              <code>{block.trim()}</code>
            </pre>
          );
        }
        return (
          <div key={idx} className="space-y-1">
            {block.split('\n').map((line, lIdx) => {
              const parts = line.split(/\*\*(.*?)\*\*/g);
              return (
                <p key={lIdx} className="min-h-[1em]">
                  {parts.map((part, pIdx) =>
                    pIdx % 2 === 1 ? <strong key={pIdx}>{part}</strong> : <span key={pIdx}>{part}</span>
                  )}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatService
      .getHistory()
      .then((res) => setMessages(res.data?.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || isTyping) return;
    setInput('');
    setErrorBanner(null);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: msg,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsTyping(true);

    try {
      const res = await chatService.sendMessage(
        msg,
        nextHistory.map((m) => ({ role: m.role, content: m.content }))
      );
      const aiMsg: ChatMessage = res.data.data;
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Unable to reach AI Mentor service.';
      setErrorBanner(errMsg);
      toast.error(errMsg);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = async () => {
    try {
      const res = await chatService.clearHistory();
      setMessages(res.data?.data || []);
      setErrorBanner(null);
    } catch {
      toast.error('Could not clear chat history.');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color: 'var(--hs-text-muted)' }}>
          Grounded in your latest uploaded resume & job match reports
        </p>
        <button onClick={handleClear} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
          <Trash2 size={13} /> Clear Chat
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => sendMessage(p)}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--hs-surface)',
              border: '1px solid var(--hs-border)',
              color: 'var(--hs-text-muted)',
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {errorBanner && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-500 flex items-center gap-2">
          <AlertCircle size={15} className="flex-shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      <div className="saas-card flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div key={msg.id} className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: isUser ? '#4f46e5' : 'var(--hs-surface-muted)',
                  color: isUser ? '#ffffff' : 'var(--hs-accent)',
                }}
              >
                {isUser ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div
                className="max-w-[78%] rounded-2xl px-4 py-3"
                style={
                  isUser
                    ? { backgroundColor: '#4f46e5', color: '#ffffff' }
                    : {
                        backgroundColor: 'var(--hs-surface-muted)',
                        border: '1px solid var(--hs-border)',
                        color: 'var(--hs-text)',
                      }
                }
              >
                <SafeMarkdownText text={msg.content} />
                <p className="text-[10px] mt-1.5 opacity-60 tabular-nums">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
            <Bot size={14} /> Thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="saas-card p-3 flex gap-3 items-end">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask about your ATS report, JD skill gaps, DSA, or system design..."
          rows={2}
          className="input-field resize-none flex-1"
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
          className="btn-primary h-10 w-10 p-0 flex items-center justify-center disabled:opacity-40"
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
