import { useEffect, useState } from 'react';
import { BrainCircuit, History, Sparkles, Wand2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { api } from '../services/api';

const EMPTY_FORM = {
  sleep_hours: 7,
  daily_steps: 6500,
  water_intake: 2,
  exercise_minutes: 30,
  screen_time: 5,
  stress_level: 'Moderate',
  food_habits: 'Balanced meals',
};

export default function AnalysisPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.lifestyle
      .today()
      .then((res) => {
        if (res.record) {
          setForm({
            sleep_hours: res.record.sleep_hours,
            daily_steps: res.record.daily_steps,
            water_intake: res.record.water_intake,
            exercise_minutes: res.record.exercise_minutes,
            screen_time: res.record.screen_time,
            stress_level: res.record.stress_level,
            food_habits: res.record.food_habits || 'Balanced meals',
          });
        }
      })
      .catch(() => {});

    api.ai
      .history()
      .then((res) => {
        setHistory(res.analyses || []);
        if (res.analyses?.[0]) {
          setResult({
            analysis: res.analyses[0].analysis,
            source: res.analyses[0].source,
          });
        }
      })
      .catch(() => {});
  }, []);

  const loadSampleLowRoutine = () => {
    setForm({
      sleep_hours: 5,
      daily_steps: 2000,
      water_intake: 1,
      exercise_minutes: 0,
      screen_time: 9,
      stress_level: 'High',
      food_habits: 'Skipped breakfast, fast food',
    });
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.ai.analyze(form);
      setResult({ analysis: res.analysis, source: res.source });
      const histRes = await api.ai.history();
      setHistory(histRes.analyses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const a = result?.analysis;

  return (
    <AppLayout title="AI Lifestyle Analysis">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Input Form */}
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <div>
                <h1 style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BrainCircuit size={21} style={{ color: 'var(--accent-cyan)' }} />
                  Submit Lifestyle Snapshot
                </h1>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Test how any daily routine impacts your six body systems.
                </p>
              </div>
              <button type="button" onClick={loadSampleLowRoutine} className="btn btn-outline btn-sm">
                <Wand2 size={14} /> Load Stress Scenario
              </button>
            </div>

            {error && (
              <div style={{ color: '#fda4af', marginBottom: 12, fontSize: '0.88rem' }}>{error}</div>
            )}

            <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Sleep (hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    className="form-input"
                    value={form.sleep_hours}
                    onChange={(e) => setForm({ ...form, sleep_hours: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Daily Steps</label>
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    className="form-input"
                    value={form.daily_steps}
                    onChange={(e) => setForm({ ...form, daily_steps: e.target.value })}
                    required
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
                    value={form.water_intake}
                    onChange={(e) => setForm({ ...form, water_intake: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Exercise (minutes)</label>
                  <input
                    type="number"
                    min="0"
                    max="600"
                    className="form-input"
                    value={form.exercise_minutes}
                    onChange={(e) => setForm({ ...form, exercise_minutes: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Screen Time (hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    className="form-input"
                    value={form.screen_time}
                    onChange={(e) => setForm({ ...form, screen_time: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stress Level</label>
                  <select
                    className="form-select"
                    value={form.stress_level}
                    onChange={(e) => setForm({ ...form, stress_level: e.target.value })}
                  >
                    <option value="Low">Low</option>
                    <option value="Moderate">Moderate</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Food Habits</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.food_habits}
                  onChange={(e) => setForm({ ...form, food_habits: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Sparkles size={17} />
                {loading ? 'Analyzing Lifestyle...' : 'Run AI Lifestyle Analysis'}
              </button>
            </form>
          </div>

          {/* Analysis Output */}
          <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Analysis Report</h2>
              {result?.source && (
                <span className="badge badge-moderate">Engine: {result.source}</span>
              )}
            </div>

            {!a ? (
              <div style={{ padding: '40px 10px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Submit your lifestyle metrics on the left to generate a full 7-part Digital Twin analysis.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <SectionBox title="1. Lifestyle Summary" text={a.lifestyleSummary} highlight />
                <SectionBox title="2. Sleep Analysis" text={a.sleepAnalysis} />
                <SectionBox title="3. Physical Activity Analysis" text={a.physicalActivityAnalysis} />
                <SectionBox title="4. Hydration Analysis" text={a.hydrationAnalysis} />
                <SectionBox title="5. Stress Analysis" text={a.stressAnalysis} />

                <div style={{ padding: 12, borderRadius: 11, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
                    6. Body System Connections
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(a.bodySystemConnections || []).map((item, idx) => (
                      <div key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <strong style={{ color: 'var(--accent-cyan)' }}>{item.system}</strong> ({item.impact}): {item.detail}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 12, borderRadius: 11, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6, color: '#34d399' }}>
                    7. Improvement Suggestions
                  </div>
                  <ul style={{ paddingLeft: 18, fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {(a.improvementSuggestions || []).map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Saved Analysis History */}
        {history.length > 0 && (
          <div className="glass-card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <History size={17} style={{ color: 'var(--accent-cyan)' }} /> Past AI Analyses
            </h3>
            <div className="grid-3">
              {history.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setResult({ analysis: item.analysis, source: item.source })}
                  style={{
                    textAlign: 'left',
                    padding: 14,
                    borderRadius: 12,
                    border: '1px solid var(--border-glass)',
                    background: 'rgba(255,255,255,0.03)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', color: 'var(--accent-cyan)', marginBottom: 4 }}>
                    {new Date(item.created_at).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {item.analysis?.lifestyleSummary?.slice(0, 110)}...
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <DisclaimerBanner />
      </div>
    </AppLayout>
  );
}

function SectionBox({ title, text, highlight = false }) {
  return (
    <div
      style={{
        padding: 12,
        borderRadius: 11,
        background: highlight ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${highlight ? 'rgba(59,130,246,0.35)' : 'var(--border-glass)'}`,
      }}
    >
      <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 4, color: highlight ? 'var(--accent-cyan)' : 'var(--text-primary)' }}>
        {title}
      </div>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{text}</p>
    </div>
  );
}
