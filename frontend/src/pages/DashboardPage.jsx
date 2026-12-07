import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bell,
  BrainCircuit,
  Dna,
  Droplets,
  Dumbbell,
  Footprints,
  MonitorSmartphone,
  Moon,
  PlusCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import AppLayout from '../components/AppLayout';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend, Filler);

const SYSTEM_META = [
  { slug: 'cardiovascular', title: 'Cardiovascular', organ: 'Heart' },
  { slug: 'respiratory', title: 'Respiratory', organ: 'Lungs' },
  { slug: 'muscular', title: 'Muscular', organ: 'Muscles' },
  { slug: 'skeletal', title: 'Skeletal', organ: 'Bones' },
  { slug: 'nervous', title: 'Nervous', organ: 'Brain' },
  { slug: 'digestive', title: 'Digestive', organ: 'Stomach & Intestines' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.lifestyle
      .today()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const record = summary?.record;
  const score = summary?.lifestyleScore;
  const recentRecords = summary?.recentRecords || [];
  const systemConnections = summary?.systemConnections || {};
  const notifications = summary?.notifications || [];
  const latestInsight = summary?.latestInsight;

  const chartData = {
    labels: recentRecords.map((r) =>
      new Date(r.recorded_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Daily Steps (÷100)',
        data: recentRecords.map((r) => Math.round((r.daily_steps || 0) / 100)),
        backgroundColor: 'rgba(34, 211, 238, 0.55)',
        borderColor: '#22d3ee',
        borderWidth: 1.5,
        borderRadius: 6,
      },
      {
        label: 'Exercise (min)',
        data: recentRecords.map((r) => r.exercise_minutes || 0),
        backgroundColor: 'rgba(139, 92, 246, 0.6)',
        borderColor: '#a855f7',
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1' } },
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.08)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
    },
  };

  return (
    <AppLayout title="Main Dashboard">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Welcome + Lifestyle Score Banner */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                DIGITAL TWIN OVERVIEW
              </div>
              <h1 style={{ fontSize: '1.65rem', marginTop: 4 }}>
                Welcome back, <span className="gradient-text">{user?.name}</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
                {record
                  ? `Showing your latest database log from ${new Date(record.recorded_at).toLocaleDateString()}.`
                  : 'No daily activity records logged yet. Add today’s check-in to activate live analytics.'}
              </p>
            </div>

            {score ? (
              <div
                style={{
                  minWidth: 230,
                  padding: '14px 18px',
                  borderRadius: 14,
                  background: 'rgba(34, 211, 238, 0.08)',
                  border: '1px solid rgba(34, 211, 238, 0.35)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Educational Lifestyle Score
                  </span>
                  <span className="brand-font gradient-text" style={{ fontSize: '1.75rem', fontWeight: 700 }}>
                    {score.score}/100
                  </span>
                </div>
                <div
                  style={{
                    height: 7,
                    borderRadius: 99,
                    background: 'rgba(148,163,184,0.2)',
                    marginTop: 8,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${score.score}%`,
                      height: '100%',
                      background: 'var(--gradient-hero)',
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', marginTop: 6, fontWeight: 600 }}>
                  Status: {score.label}
                </div>
              </div>
            ) : (
              <Link to="/tracker" className="btn btn-primary">
                <PlusCircle size={17} />
                Log Today’s Habits
              </Link>
            )}
          </div>
        </div>

        {loading && <div className="glass-card" style={{ padding: 24 }}>Loading your live dashboard records...</div>}
        {error && (
          <div className="glass-card" style={{ padding: 18, color: '#fda4af', borderColor: 'rgba(244,63,94,0.4)' }}>
            {error}
          </div>
        )}

        {/* Daily Progress Cards */}
        {!loading && record && (
          <div className="grid-3">
            <MetricCard
              icon={Moon}
              label="Sleep Duration"
              value={`${record.sleep_hours} hrs`}
              target="Goal: 7–9 hrs"
              pct={Math.min(100, Math.round((record.sleep_hours / 8) * 100))}
              color="#a855f7"
            />
            <MetricCard
              icon={Footprints}
              label="Physical Activity (Steps)"
              value={Number(record.daily_steps).toLocaleString()}
              target="Goal: 8,000+ steps"
              pct={Math.min(100, Math.round((record.daily_steps / 8000) * 100))}
              color="#22d3ee"
            />
            <MetricCard
              icon={Droplets}
              label="Hydration (Water)"
              value={`${record.water_intake} L`}
              target="Goal: 2.2+ L"
              pct={Math.min(100, Math.round((record.water_intake / 2.2) * 100))}
              color="#3b82f6"
            />
            <MetricCard
              icon={Dumbbell}
              label="Exercise Duration"
              value={`${record.exercise_minutes} min`}
              target="Goal: 30+ min"
              pct={Math.min(100, Math.round((record.exercise_minutes / 30) * 100))}
              color="#10b981"
            />
            <MetricCard
              icon={MonitorSmartphone}
              label="Screen Time"
              value={`${record.screen_time} hrs`}
              target="Lower is gentler on eyes/sleep"
              pct={Math.min(100, Math.round((record.screen_time / 10) * 100))}
              color="#f59e0b"
            />
            <MetricCard
              icon={Zap}
              label="Stress Level"
              value={record.stress_level}
              target={`Food: ${record.food_habits || 'Not set'}`}
              pct={record.stress_level === 'Low' ? 30 : record.stress_level === 'Moderate' ? 60 : 95}
              color={record.stress_level === 'High' ? '#f43f5e' : '#38bdf8'}
            />
          </div>
        )}

        {/* Chart + Notifications */}
        <div className="grid-2">
          <div className="glass-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={18} style={{ color: 'var(--accent-cyan)' }} />
                Recent Activity Chart
              </h2>
              <Link to="/reports" style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)' }}>
                Full Reports →
              </Link>
            </div>
            {recentRecords.length > 0 ? (
              <div style={{ height: 240 }}>
                <Bar data={chartData} options={chartOptions} />
              </div>
            ) : (
              <div style={{ padding: '44px 12px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Log at least 1 day in the Activity Tracker to display your activity chart.
              </div>
            )}
          </div>

          <div className="glass-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} style={{ color: 'var(--accent-purple)' }} />
              Smart Lifestyle Notifications
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notifications.map((note) => (
                <div
                  key={note.id}
                  style={{
                    padding: 12,
                    borderRadius: 11,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-glass)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>{note.title}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{note.message}</div>
                </div>
              ))}
            </div>

            {latestInsight && (
              <div
                style={{
                  marginTop: 'auto',
                  padding: 14,
                  borderRadius: 12,
                  background: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid rgba(139, 92, 246, 0.35)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 600, color: '#c4b5fd' }}>
                  <Sparkles size={15} /> Latest AI Insight
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {latestInsight.lifestyleSummary}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Body System Overview */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: '1.18rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Dna size={19} style={{ color: 'var(--accent-cyan)' }} />
                Body System Lifestyle Connections
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Click any system to explore it interactively on your Human Digital Twin.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/digital-twin" className="btn btn-cyan btn-sm">
                Open Interactive Twin
              </Link>
              <Link to="/analysis" className="btn btn-primary btn-sm">
                <BrainCircuit size={15} /> Run AI Analysis
              </Link>
            </div>
          </div>

          <div className="grid-3">
            {SYSTEM_META.map((sys) => {
              const conn = systemConnections[sys.slug] || {
                status: 'No Data',
                tone: 'neutral',
                summary: 'Log daily habits to evaluate educational lifestyle connections.',
              };
              const badgeClass =
                conn.tone === 'positive'
                  ? 'badge-positive'
                  : conn.tone === 'warning'
                  ? 'badge-warning'
                  : conn.tone === 'moderate'
                  ? 'badge-moderate'
                  : 'badge-neutral';
              return (
                <Link
                  key={sys.slug}
                  to={`/digital-twin?system=${sys.slug}`}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    border: '1px solid var(--border-glass)',
                    background: 'rgba(255,255,255,0.025)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 600 }}>{sys.title}</span>
                    <span className={`badge ${badgeClass}`}>{conn.status}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>{sys.organ}</div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{conn.summary}</p>
                </Link>
              );
            })}
          </div>
        </div>

        <DisclaimerBanner />
      </div>
    </AppLayout>
  );
}

function MetricCard({ icon: Icon, label, value, target, pct, color }) {
  return (
    <div className="glass-card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: `${color}22`,
            color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={18} />
        </div>
      </div>
      <div className="brand-font" style={{ fontSize: '1.55rem', fontWeight: 700 }}>
        {value}
      </div>
      <div
        style={{
          height: 5,
          borderRadius: 99,
          background: 'rgba(148,163,184,0.18)',
          margin: '10px 0 6px',
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${pct}%`, height: '100%', background: color }} />
      </div>
      <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>{target}</div>
    </div>
  );
}
