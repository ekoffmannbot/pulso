'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, MessageSquare, Sparkles } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  '¿Qué oportunidades hay hoy para mi rubro?',
  '¿Cuáles son los mejores organismos pagadores?',
  '¿Qué proveedores compiten en pavimentación?',
  '¿Cómo preparo una oferta competitiva?',
];

export default function AIPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('pulso-chat-session');
      if (stored) return stored;
      const id = uuidv4();
      localStorage.setItem('pulso-chat-session', id);
      return id;
    }
    return uuidv4();
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { id: uuidv4(), role: 'user', content: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim(), sessionId }),
      });

      const data = await res.json();

      if (data.error) {
        setMessages(prev => [...prev, {
          id: uuidv4(),
          role: 'assistant',
          content: data.error,
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: uuidv4(),
          role: 'assistant',
          content: data.message,
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        id: uuidv4(),
        role: 'assistant',
        content: 'Error de conexión. Verifica tu conexión a internet.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="py-4 border-b border-pulso-border/30">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-pulso-accent" />
          <h1 className="text-lg font-bold">PULSO AI</h1>
        </div>
        <p className="text-xs text-pulso-muted mt-0.5">Asistente de compras públicas</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="w-10 h-10 text-pulso-dim mx-auto mb-3" />
            <p className="text-sm text-pulso-muted mb-4">
              Hola. ¿En qué te puedo ayudar?
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="px-3 py-1.5 bg-pulso-card border border-pulso-border/50 rounded-lg
                             text-xs text-pulso-muted hover:text-pulso-text hover:border-pulso-accent/50
                             transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed
              ${msg.role === 'user'
                ? 'bg-pulso-accent text-white'
                : 'bg-pulso-card border border-pulso-border/50 text-pulso-text'
              }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-pulso-card border border-pulso-border/50 rounded-xl px-4 py-2.5">
              <Loader2 className="w-4 h-4 text-pulso-accent animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="py-3 border-t border-pulso-border/30">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu pregunta..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-pulso-card border border-pulso-border/50 rounded-lg
                       text-sm text-pulso-text placeholder:text-pulso-dim
                       focus:outline-none focus:border-pulso-accent/50 transition-colors
                       disabled:opacity-50"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="px-4 py-2.5 bg-pulso-accent text-white rounded-lg
                       hover:bg-pulso-accent-hover transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
