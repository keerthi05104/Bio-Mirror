import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bot,
  BrainCircuit,
  Dna,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import HumanBodyTwin from '../components/HumanBodyTwin';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Dna,
    title: 'Interactive Human Digital Twin',
    text: 'Click across six interconnected body systems—Cardiovascular, Respiratory, Muscular, Skeletal, Nervous, and Digestive—to see how habits connect.',
  },
  {
    icon: BrainCircuit,
    title: 'AI Lifestyle Analysis',
    text: 'Translate sleep, hydration, steps, screen time, and stress into clear, beginner-friendly educational explanations.',
  },
  {
    icon: TrendingUp,
    title: 'Weekly & Monthly Trends',
    text: 'Track daily check-ins, compare week-over-week progress with interactive charts, and spot habits that need attention.',
  },
  {
    icon: Bot,
    title: 'BODYVERSE AI Assistant',
    text: 'Ask everyday wellness questions in plain English and receive safe, non-diagnostic educational guidance.',
  },
];

const STEPS = [
  { step: '01', title: 'Build Your Profile', desc: 'Create your account and add optional personal and baseline lifestyle details.' },
  { step: '02', title: 'Log Daily Habits', desc: 'Record sleep, water intake, steps, exercise, food habits, screen time, and stress.' },
  { step: '03', title: 'Explore Your Digital Twin', desc: 'Click any organ hotspot to see how your daily choices support or strain that system.' },
  { step: '04', title: 'Receive AI Insights', desc: 'Run AI lifestyle analysis and track improvements across weekly and monthly charts.' },
];

export default function LandingPage() {
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleExplore = async () => {
    if (user) {
      navigate('/digital-twin');
      return;
    }
    try {
      await loginDemo();
      navigate('/digital-twin');
    } catch {
      navigate('/login');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header */}
      <header
        style={{
          borderBottom: '1px solid var(--border-glass)',
          backdropFilter: 'blur(14px)',
          background: 'rgba(5, 8, 22, 0.78)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          className="container"
          style={{ height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
              <Sparkles size={20} />
            </div>
            <div>
              <span className="brand-font" style={{ fontWeight: 700, fontSize: '1.15rem' }}>
                BODYVERSE
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.66rem',
                  color: 'var(--accent-cyan)',
                  letterSpacing: '0.08em',
                }}
              >
                BETATHON 2026 • FITNESS TRACK
              </span>
            </div>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Open Dashboard
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '64px 0 48px' }}>
        <div
          className="container grid-2"
          style={{ alignItems: 'center', gap: 36 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span className="badge badge-moderate">
                <HeartPulse size={14} /> AI-Powered Human Digital Twin
              </span>
            </div>

            <h1 style={{ fontSize: 'clamp(2.4rem, 5vw, 3.7rem)', lineHeight: 1.08, fontWeight: 700 }}>
              <span className="gradient-text">BODYVERSE</span>
              <span style={{ display: 'block', fontSize: 'clamp(1.3rem, 2.5vw, 1.8rem)', marginTop: 8, color: 'var(--text-primary)' }}>
                Your Life. Your Body. Your Digital Twin.
              </span>
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: 560 }}>
              Understand how your daily lifestyle influences your body through an intelligent digital human experience.
              Go beyond ordinary step counters—connect sleep, hydration, movement, screen time, and stress to six
              physiological systems.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
              <Link to="/register" className="btn btn-primary">
                Get Started
                <ArrowRight size={17} />
              </Link>
              <button type="button" onClick={handleExplore} className="btn btn-cyan">
                <Dna size={17} />
                Explore BODYVERSE
              </button>
              <Link to="/login" className="btn btn-outline">
                Login
              </Link>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 8, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={16} style={{ color: 'var(--accent-cyan)' }} /> Educational & Non-Diagnostic
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Activity size={16} style={{ color: 'var(--accent-purple)' }} /> 6 Interactive Body Systems
              </span>
            </div>
          </div>

          <div
            className="glass-card animate-float"
            style={{
              padding: 28,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: 'radial-gradient(circle at center, rgba(34,211,238,0.12), rgba(10,16,38,0.85))',
            }}
          >
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', letterSpacing: '0.1em', fontWeight: 600 }}>
              LIVE DIGITAL TWIN PREVIEW
            </div>
            <HumanBodyTwin previewOnly activeSlug="cardiovascular" />
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Heart • Lungs • Brain • Muscles • Bones • Digestive System
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section style={{ padding: '32px 0 48px' }}>
        <div className="container">
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: 6 }}>Why BODYVERSE?</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Built to make human physiology understandable through your everyday habits.
            </p>
          </div>

          <div className="grid-4">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="glass-card" style={{ padding: 22 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 11,
                    background: 'rgba(59, 130, 246, 0.16)',
                    border: '1px solid rgba(34, 211, 238, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-cyan)',
                    marginBottom: 14,
                  }}
                >
                  <Icon size={21} />
                </div>
                <h3 style={{ fontSize: '1.04rem', marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '24px 0 56px' }}>
        <div className="container">
          <div className="glass-card" style={{ padding: 30 }}>
            <h2 style={{ fontSize: '1.6rem', marginBottom: 20 }}>How BODYVERSE Works</h2>
            <div className="grid-4">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-glass)',
                  }}
                >
                  <div className="gradient-text brand-font" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                    {item.step}
                  </div>
                  <h3 style={{ fontSize: '1rem', margin: '6px 0' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            <DisclaimerBanner />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          borderTop: '1px solid var(--border-glass)',
          background: 'var(--bg-black)',
          padding: '24px 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>BODYVERSE</strong> — Your Life. Your Body. Your Digital Twin.
          </div>
          <div>BETATHON 2026 Fitness Track • Educational Wellness Platform (Non-Diagnostic)</div>
        </div>
      </footer>
    </div>
  );
}
