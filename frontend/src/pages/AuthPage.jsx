import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { login, register, loginDemo } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (isRegister && form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register(form.name.trim(), form.email.trim(), form.password);
        navigate('/onboarding');
      } else {
        const user = await login(form.email.trim(), form.password);
        navigate(user?.onboarding_completed ? '/dashboard' : '/onboarding');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Could not sign into demo account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '32px 16px',
      }}
    >
      <div style={{ maxWidth: 460, width: '100%', margin: '0 auto' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: 'var(--text-secondary)',
            fontSize: '0.88rem',
            marginBottom: 18,
          }}
        >
          <ArrowLeft size={16} /> Back to BODYVERSE Home
        </Link>

        <div className="glass-card" style={{ padding: 30 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <div
              style={{
                width: 40,
                height: 40,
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
              <h1 style={{ fontSize: '1.45rem', lineHeight: 1.15 }}>
                {isRegister ? 'Create Your Digital Twin' : 'Welcome Back to BODYVERSE'}
              </h1>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {isRegister ? 'Register to begin tracking your lifestyle' : 'Sign in to access your dashboard'}
              </p>
            </div>
          </div>

          {error && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(244, 63, 94, 0.14)',
                border: '1px solid rgba(244, 63, 94, 0.35)',
                color: '#fda4af',
                fontSize: '0.86rem',
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={16}
                    style={{ position: 'absolute', left: 12, top: 14, color: 'var(--text-muted)' }}
                  />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    placeholder="e.g. Priya Sharma"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{ position: 'absolute', left: 12, top: 14, color: 'var(--text-muted)' }}
                />
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password {isRegister && <span style={{ color: 'var(--text-muted)' }}>(min 6 chars)</span>}
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{ position: 'absolute', left: 12, top: 14, color: 'var(--text-muted)' }}
                />
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    style={{ position: 'absolute', left: 12, top: 14, color: 'var(--text-muted)' }}
                  />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Login to BODYVERSE'}
            </button>
          </form>

          <div
            style={{
              margin: '18px 0',
              borderTop: '1px solid var(--border-glass)',
              paddingTop: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <button
              type="button"
              className="btn btn-cyan"
              onClick={handleDemoLogin}
              disabled={submitting}
            >
              <KeyRound size={16} />
              Try Demo Account (14 Days Seeded Data)
            </button>
            <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Demo credentials: <code>demo@bodyverse.app</code> / <code>Demo@1234</code>
            </div>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link to="/login" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>
                  Login here
                </Link>
              </>
            ) : (
              <>
                New to BODYVERSE?{' '}
                <Link to="/register" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>
                  Create an account
                </Link>
              </>
            )}
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <DisclaimerBanner compact />
        </div>
      </div>
    </div>
  );
}
