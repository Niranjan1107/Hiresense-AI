import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Brain, MessageSquare, Trash2, Bot, User, Zap } from 'lucide-react';
import { mockChatMessages } from '../lib/mockData';
import type { ChatMessage } from '../types';

const QUICK_PROMPTS = [
  '💡 Explain Binary Search Trees',
  '🗄️ What is Database Normalization?',
  '🔧 System Design: Design Twitter',
  '📝 How to answer "Tell me about yourself"',
  '⚡ What is React Virtual DOM?',
  '🐍 Python list vs tuple — when to use which?',
  '💼 How to negotiate salary?',
  '🔐 Explain JWT authentication',
];

const SIMULATED_RESPONSES: Record<string, string> = {
  default: `I'm your AI placement mentor! I can help you with:

**Technical Topics:**
• Data Structures & Algorithms
• System Design concepts
• Programming languages (Python, Java, JS, C++)
• Database concepts (SQL, NoSQL, ACID)
• Operating Systems & Networks

**Interview Preparation:**
• HR & Behavioral questions
• STAR method answers
• Resume tips & ATS optimization
• Company-specific preparation

**What would you like to learn today?**`,

  dsa: `## Binary Search Trees (BST)

A BST is a tree data structure where:
- **Left subtree** nodes < current node
- **Right subtree** nodes > current node

### Key Operations:
| Operation | Average | Worst Case |
|-----------|---------|------------|
| Search    | O(log n)| O(n)       |
| Insert    | O(log n)| O(n)       |
| Delete    | O(log n)| O(n)       |

### Common Interview Questions:
1. Validate if a tree is a BST
2. Find kth smallest element
3. LCA (Lowest Common Ancestor)
4. Serialize/Deserialize BST

Want me to walk through any of these problems?`,

  hr: `## Answering "Tell Me About Yourself"

Use the **Present → Past → Future** structure:

**Present (30 sec):** Start with your current role/status
> "I'm a final-year CS student at Anna University with a strong background in full-stack development..."

**Past (30 sec):** Key experiences and achievements
> "During my internship at XYZ, I built a React dashboard that reduced load time by 40%..."

**Future (15 sec):** Connect to this role
> "I'm excited about this Senior Developer role because it aligns with my passion for scalable systems..."

### Pro Tips:
✅ Keep it under 2 minutes
✅ Tailor to the job description
✅ Mention 1-2 specific achievements
❌ Don't recite your resume
❌ Don't start with "I was born..."`,

  system: `## How to Design Twitter (System Design)

### Requirements Clarification:
- **Users:** 300M daily active users
- **Tweets:** 500M tweets/day
- **Timeline:** Show latest tweets from followees
- **Scale:** Read-heavy (100:1 read:write ratio)

### High-Level Architecture:
\`\`\`
Client → CDN → Load Balancer → API Servers
                              ↓
                    Tweet Service | User Service
                              ↓
                    Redis Cache → MySQL + Cassandra
                              ↓
                    Fan-out Service → Message Queue
\`\`\`

### Key Design Decisions:
1. **Fan-out on Write** for celebrities → pre-compute timelines
2. **Fan-out on Read** for regular users
3. **Redis** for hot timelines (cache)
4. **Cassandra** for tweet storage (distributed)
5. **CDN** for media files

Want me to deep-dive into any component?`,
};

function getResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('bst') || lower.includes('binary search') || lower.includes('tree') || lower.includes('dsa')) return SIMULATED_RESPONSES.dsa;
  if (lower.includes('tell me about yourself') || lower.includes('hr') || lower.includes('behavioral')) return SIMULATED_RESPONSES.hr;
  if (lower.includes('twitter') || lower.includes('system design') || lower.includes('design')) return SIMULATED_RESPONSES.system;
  return SIMULATED_RESPONSES.default;
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? '' : ''}`}
        style={{ background: isUser ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(255,255,255,0.08)' }}>
        {isUser ? <User size={14} className="text-white" /> : <Bot size={14} className="text-indigo-300" />}
      </div>
      <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser ? 'rounded-tr-none' : 'rounded-tl-none'}`}
        style={isUser
          ? { background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white' }
          : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)' }}>
        <div className="whitespace-pre-wrap prose-invert text-sm" dangerouslySetInnerHTML={{
          __html: msg.content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br/>')
            .replace(/```[\w]*\n?([\s\S]*?)```/g, '<code class="block bg-black/30 rounded p-2 mt-2 font-mono text-xs">$1</code>')
        }} />
        <p className="text-xs mt-2 opacity-50">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
      </div>
    </motion.div>
  );
}

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(mockChatMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg) return;
    setInput('');

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: msg,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 800 + Math.random() * 800));

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: getResponse(msg),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">AI Chat Mentor</h2>
          <p className="text-sm text-white/50 mt-1">Ask anything about DSA, System Design, HR questions, resume tips</p>
        </div>
        <button onClick={() => setMessages(mockChatMessages)}
          className="btn-secondary text-sm py-2 px-3 flex items-center gap-2">
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {QUICK_PROMPTS.map((p) => (
          <button key={p} onClick={() => sendMessage(p.replace(/^[^\s]+\s/, ''))}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs text-white/60 hover:text-white transition-all hover:bg-indigo-500/10"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>
            {p}
          </button>
        ))}
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-2xl"
        style={{ background: 'rgba(10,10,15,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
        {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}

        {/* Typing Indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.08)' }}>
                <Bot size={14} className="text-indigo-300" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex gap-1.5 items-center">
                  {[0, 0.2, 0.4].map((d) => (
                    <motion.div key={d} className="w-2 h-2 rounded-full bg-indigo-400"
                      animate={{ y: [0, -6, 0] }} transition={{ duration: 0.8, delay: d, repeat: Infinity }} />
                  ))}
                  <span className="text-xs text-white/30 ml-2">AI is thinking...</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 items-end p-3 rounded-2xl"
        style={{ background: 'rgba(15,15,26,0.9)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about DSA, System Design, HR questions, or coding doubts..."
            rows={2}
            className="input-field resize-none w-full pr-4"
            style={{ minHeight: 56 }}
          />
          <p className="absolute bottom-2 right-2 text-xs text-white/20">Enter to send</p>
        </div>
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || isTyping}
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-40 transition-all"
          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
        >
          <Send size={16} className="text-white" />
        </button>
      </div>

      {/* Powered by */}
      <p className="text-center text-xs text-white/20 flex items-center justify-center gap-1">
        <Brain size={11} /> Powered by Google Gemini AI • Responses are simulated in demo mode
      </p>
    </div>
  );
}
