import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { api } from '../services/api';

const QUICK_QUESTIONS = [
  'How does sleep affect my body?',
  'Why is exercise important?',
  'How does stress influence the nervous system?',
  'How can I improve my daily routine?',
  'Why is hydration important?',
];

export default function AssistantPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    api.ai
      .chatHistory()
      .then((res) => setMessages(res.history || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;

    setInput('');
    setError('');
    setSending(true);

    try {
      const res = await api.ai.chat(clean);
      setMessages((prev) => [...prev, res.entry]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <AppLayout title="BODYVERSE AI Assistant">
      <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: 'var(--gradient-hero)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <Bot size={20} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.35rem' }}>BODYVERSE AI ASSISTANT</h1>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Ask simple questions about sleep, hydration, movement, stress, and body systems.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => sendMessage(q)}
                disabled={sending}
              >
                <Sparkles size={13} style={{ color: 'var(--accent-cyan)' }} />
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Window */}
        <div
          className="glass-card"
          style={{
            padding: 20,
            minHeight: 380,
            maxHeight: 500,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', maxWidth: 460 }}>
              <Bot size={36} style={{ color: 'var(--accent-cyan)', marginBottom: 8 }} />
              <p>
                Hello! I am <strong>BODYVERSE AI ASSISTANT</strong>. Click any suggested question above or type your
                own question below to learn how lifestyle habits affect your body.
              </p>
            </div>
          ) : (
            messages.map((item) => (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* User bubble */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <div
                    style={{
                      maxWidth: '78%',
                      padding: '11px 15px',
                      borderRadius: '14px 14px 4px 14px',
                      background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(124,58,237,0.3))',
                      border: '1px solid rgba(59,130,246,0.4)',
                      fontSize: '0.92rem',
                    }}
                  >
                    {item.message}
                  </div>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: 'rgba(59,130,246,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <User size={15} />
                  </div>
                </div>

                {/* Assistant bubble */}
                <div style={{ display: 'flex', justifyContent: 'flex-start', gap: 8 }}>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: 'rgba(34,211,238,0.2)',
                      color: 'var(--accent-cyan)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Bot size={15} />
                  </div>
                  <div
                    style={{
                      maxWidth: '82%',
                      padding: '12px 16px',
                      borderRadius: '14px 14px 14px 4px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid var(--border-glass)',
                      fontSize: '0.91rem',
                      color: 'var(--text-secondary)',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {item.response}
                  </div>
                </div>
              </div>
            ))
          )}
          {sending && (
            <div style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem' }}>
              BODYVERSE AI Assistant is thinking...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <div style={{ color: '#fda4af', fontSize: '0.88rem' }}>{error}</div>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          style={{ display: 'flex', gap: 10 }}
        >
          <input
            type="text"
            className="form-input"
            placeholder="Ask BODYVERSE AI Assistant a wellness question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
          />
          <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
            <Send size={16} />
            Send
          </button>
        </form>

        <DisclaimerBanner compact />
      </div>
    </AppLayout>
  );
}
