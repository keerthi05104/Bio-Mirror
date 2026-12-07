import { useEffect, useState } from 'react';
import { BarChart3, Download, TrendingDown, TrendingUp } from 'lucide-react';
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
import { Bar, Line } from 'react-chartjs-2';
import AppLayout from '../components/AppLayout';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { api } from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend, Filler);

function stressNumeric(level) {
  const s = String(level || '').toLowerCase();
  if (s === 'low') return 1;
  if (s === 'high') return 3;
  return 2;
}

export default function ReportsPage() {
  const [period, setPeriod] = useState('weekly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetcher = period === 'weekly' ? api.reports.weekly() : api.reports.monthly();
    fetcher
      .then((res) => setReport(res))
      .finally(() => setLoading(false));
  }, [period]);

  const records = report?.records || [];
  const labels = records.map((r) =>
    new Date(r.recorded_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  );

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#cbd5e1' } } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.08)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
    },
  };

  const sleepWaterChart = {
    labels,
    datasets: [
      {
        label: 'Sleep (hrs)',
        data: records.map((r) => r.sleep_hours),
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.2)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Water (litres)',
        data: records.map((r) => r.water_intake),
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34, 211, 238, 0.16)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const activityChart = {
    labels,
    datasets: [
      {
        label: 'Daily Steps (÷100)',
        data: records.map((r) => Math.round((r.daily_steps || 0) / 100)),
        backgroundColor: 'rgba(59, 130, 246, 0.65)',
        borderRadius: 6,
      },
      {
        label: 'Exercise (min)',
        data: records.map((r) => r.exercise_minutes),
        backgroundColor: 'rgba(16, 185, 129, 0.65)',
        borderRadius: 6,
      },
    ],
  };

  const stressChart = {
    labels,
    datasets: [
      {
        label: 'Stress Level (1=Low, 2=Moderate, 3=High)',
        data: records.map((r) => stressNumeric(r.stress_level)),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        fill: true,
        tension: 0.25,
      },
    ],
  };

  const cur = report?.currentSummary || {};
  const cmp = report?.comparison || {};

  return (
    <AppLayout title="Weekly & Monthly Reports">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header + Controls */}
        <div className="glass-card" style={{ padding: 22, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.42rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 size={21} style={{ color: 'var(--accent-cyan)' }} />
              {period === 'weekly' ? 'Weekly Lifestyle Report (vs. Previous Week)' : 'Monthly Lifestyle Trends (30 Days)'}
            </h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Comparing current averages against your previous period records in SQLite.
            </p>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${period === 'weekly' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setPeriod('weekly')}
            >
              Weekly Report
            </button>
            <button
              type="button"
              className={`btn btn-sm ${period === 'monthly' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setPeriod('monthly')}
            >
              Monthly Report
            </button>
            <button
              type="button"
              className="btn btn-cyan btn-sm"
              onClick={() => window.print()}
            >
              <Download size={15} /> Print / Save PDF
            </button>
          </div>
        </div>

        {loading ? (
          <div className="glass-card" style={{ padding: 24 }}>Generating report charts...</div>
        ) : (
          <>
            {/* Comparison Stat Cards */}
            <div className="grid-4">
              <CompareCard label="Avg Sleep" value={`${cur.avgSleep ?? 0} hrs`} delta={cmp.sleepDeltaPct} positiveUp />
              <CompareCard label="Avg Daily Steps" value={(cur.avgSteps ?? 0).toLocaleString()} delta={cmp.stepsDeltaPct} positiveUp />
              <CompareCard label="Avg Water Intake" value={`${cur.avgWater ?? 0} L`} delta={cmp.waterDeltaPct} positiveUp />
              <CompareCard label="Exercise Frequency" value={`${cur.activeExerciseDays ?? 0} active days`} delta={cmp.exerciseDeltaPct} positiveUp />
            </div>

            {records.length === 0 ? (
              <div className="glass-card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
                No activity logs found for this period yet. Log daily habits in the Activity Tracker to view trends.
              </div>
            ) : (
              <>
                <div className="grid-2">
                  <div className="glass-card" style={{ padding: 20 }}>
                    <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Sleep & Water Intake Trends</h2>
                    <div style={{ height: 250 }}>
                      <Line data={sleepWaterChart} options={commonOptions} />
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: 20 }}>
                    <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Activity & Exercise Frequency</h2>
                    <div style={{ height: 250 }}>
                      <Bar data={activityChart} options={commonOptions} />
                    </div>
                  </div>
                </div>

                <div className="glass-card" style={{ padding: 20 }}>
                  <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Stress Trend</h2>
                  <div style={{ height: 210 }}>
                    <Line data={stressChart} options={commonOptions} />
                  </div>
                </div>
              </>
            )}

            {/* Improvements & Attention */}
            <div className="grid-2">
              <div className="glass-card" style={{ padding: 20, borderColor: 'rgba(16,185,129,0.35)' }}>
                <h3 style={{ fontSize: '1.04rem', color: '#34d399', marginBottom: 8 }}>
                  Lifestyle Improvements
                </h3>
                <ul style={{ paddingLeft: 18, color: 'var(--text-secondary)', fontSize: '0.89rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(report?.improvements || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="glass-card" style={{ padding: 20, borderColor: 'rgba(245,158,11,0.35)' }}>
                <h3 style={{ fontSize: '1.04rem', color: '#fbbf24', marginBottom: 8 }}>
                  Areas Needing Attention
                </h3>
                <ul style={{ paddingLeft: 18, color: 'var(--text-secondary)', fontSize: '0.89rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(report?.attentionAreas || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}

        <DisclaimerBanner />
      </div>
    </AppLayout>
  );
}

function CompareCard({ label, value, delta = 0, positiveUp = true }) {
  const isPositive = positiveUp ? delta >= 0 : delta <= 0;
  return (
    <div className="glass-card" style={{ padding: 18 }}>
      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{label}</div>
      <div className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 700, margin: '6px 0' }}>
        {value}
      </div>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: '0.8rem',
          fontWeight: 600,
          color: isPositive ? '#34d399' : '#fbbf24',
        }}
      >
        {delta >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
        {delta > 0 ? `+${delta}%` : `${delta}%`} vs previous period
      </div>
    </div>
  );
}
