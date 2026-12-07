import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Save, UserCheck } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function OnboardingPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [personal, setPersonal] = useState({
    name: user?.name || '',
    age: user?.age || '',
    gender: user?.gender || '',
    height: user?.height || '',
    weight: user?.weight || '',
    activity_level: user?.activity_level || 'Moderate',
    food_habits: user?.food_habits || 'Balanced meals',
  });

  const [saveBaselineLog, setSaveBaselineLog] = useState(!user?.onboarding_completed);
  const [lifestyle, setLifestyle] = useState({
    sleep_hours: 7,
    daily_steps: 6500,
    water_intake: 2.0,
    exercise_minutes: 30,
    screen_time: 5.5,
    stress_level: 'Moderate',
  });

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setPersonal({
        name: user.name || '',
        age: user.age ?? '',
        gender: user.gender || '',
        height: user.height ?? '',
        weight: user.weight ?? '',
        activity_level: user.activity_level || 'Moderate',
        food_habits: user.food_habits || 'Balanced meals',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const payload = {
        ...personal,
        age: personal.age === '' ? null : Number(personal.age),
        height: personal.height === '' ? null : Number(personal.height),
        weight: personal.weight === '' ? null : Number(personal.weight),
      };

      if (saveBaselineLog) {
        payload.initialLifestyle = {
          ...lifestyle,
          food_habits: personal.food_habits,
          physical_activity_level: personal.activity_level,
        };
      }

      const res = await api.user.updateProfile(payload);
      setUser(res.user);
      setStatusMsg({ type: 'success', text: 'Profile and lifestyle preferences saved!' });

      if (!user?.onboarding_completed) {
        setTimeout(() => navigate('/dashboard'), 900);
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="User Onboarding & Profile">
      <div style={{ maxWidth: 920, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <UserCheck size={22} style={{ color: 'var(--accent-cyan)' }} />
            <h1 style={{ fontSize: '1.45rem' }}>Personalize Your Digital Twin</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Personal details like gender, age, height, and weight are optional—fill in what you are comfortable sharing
            and update anytime.
          </p>
        </div>

        {statusMsg.text && (
          <div
            className="glass-card"
            style={{
              padding: '12px 18px',
              borderColor: statusMsg.type === 'success' ? 'rgba(16,185,129,0.5)' : 'rgba(244,63,94,0.5)',
              color: statusMsg.type === 'success' ? '#34d399' : '#fda4af',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={18} />
            {statusMsg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Personal Information */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>1. Personal Information</h2>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={personal.name}
                  onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Age (optional)</label>
                <input
                  type="number"
                  min="10"
                  max="120"
                  className="form-input"
                  placeholder="e.g. 21"
                  value={personal.age}
                  onChange={(e) => setPersonal({ ...personal, age: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Gender (optional)</label>
                <select
                  className="form-select"
                  value={personal.gender}
                  onChange={(e) => setPersonal({ ...personal, gender: e.target.value })}
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Height (cm, optional)</label>
                <input
                  type="number"
                  min="50"
                  max="260"
                  className="form-input"
                  placeholder="e.g. 170"
                  value={personal.height}
                  onChange={(e) => setPersonal({ ...personal, height: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg, optional)</label>
                <input
                  type="number"
                  min="20"
                  max="350"
                  className="form-input"
                  placeholder="e.g. 65"
                  value={personal.weight}
                  onChange={(e) => setPersonal({ ...personal, weight: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Physical Activity Level</label>
                <select
                  className="form-select"
                  value={personal.activity_level}
                  onChange={(e) => setPersonal({ ...personal, activity_level: e.target.value })}
                >
                  <option value="Sedentary">Sedentary (Mostly seated)</option>
                  <option value="Light">Light (Casual walking)</option>
                  <option value="Moderate">Moderate (Active 3–4 days/wk)</option>
                  <option value="Active">Active (Daily exercise/sports)</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 14 }}>
              <label className="form-label">Typical Food Habits</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Home-cooked balanced meals, vegetarian, high protein, occasional fast food"
                value={personal.food_habits}
                onChange={(e) => setPersonal({ ...personal, food_habits: e.target.value })}
              />
            </div>
          </div>

          {/* Baseline Lifestyle */}
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.15rem' }}>2. Typical Daily Lifestyle Baseline</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Optionally log these baseline numbers as your starting Digital Twin record.
                </p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={saveBaselineLog}
                  onChange={(e) => setSaveBaselineLog(e.target.checked)}
                />
                Save as initial daily check-in
              </label>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Sleep Duration (hours)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  className="form-input"
                  value={lifestyle.sleep_hours}
                  onChange={(e) => setLifestyle({ ...lifestyle, sleep_hours: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Daily Step Count</label>
                <input
                  type="number"
                  min="0"
                  max="100000"
                  className="form-input"
                  value={lifestyle.daily_steps}
                  onChange={(e) => setLifestyle({ ...lifestyle, daily_steps: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Water Intake (litres)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="15"
                  className="form-input"
                  value={lifestyle.water_intake}
                  onChange={(e) => setLifestyle({ ...lifestyle, water_intake: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Exercise Duration (minutes)</label>
                <input
                  type="number"
                  min="0"
                  max="600"
                  className="form-input"
                  value={lifestyle.exercise_minutes}
                  onChange={(e) => setLifestyle({ ...lifestyle, exercise_minutes: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Screen Time (hours/day)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  className="form-input"
                  value={lifestyle.screen_time}
                  onChange={(e) => setLifestyle({ ...lifestyle, screen_time: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Stress Level</label>
                <select
                  className="form-select"
                  value={lifestyle.stress_level}
                  onChange={(e) => setLifestyle({ ...lifestyle, stress_level: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={17} />
              {saving ? 'Saving Profile...' : 'Save Profile & Continue'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
