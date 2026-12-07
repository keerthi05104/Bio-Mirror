import { useEffect, useState } from 'react';
import { Calendar, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { api } from '../services/api';

const INITIAL_FORM = {
  sleep_hours: 7.5,
  daily_steps: 7000,
  water_intake: 2.2,
  exercise_minutes: 30,
  screen_time: 5.0,
  stress_level: 'Moderate',
  food_habits: 'Balanced home meals',
  notes: '',
};

export default function TrackerPage() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadRecords = async () => {
    setLoading(true);
    try {
      const res = await api.lifestyle.list(50);
      setRecords(res.records || []);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      if (editingId) {
        await api.lifestyle.update(editingId, form);
        setMessage({ type: 'success', text: 'Activity record updated successfully.' });
      } else {
        await api.lifestyle.create(form);
        setMessage({ type: 'success', text: 'New daily activity logged to database!' });
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await loadRecords();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (rec) => {
    setEditingId(rec.id);
    setForm({
      sleep_hours: rec.sleep_hours,
      daily_steps: rec.daily_steps,
      water_intake: rec.water_intake,
      exercise_minutes: rec.exercise_minutes,
      screen_time: rec.screen_time,
      stress_level: rec.stress_level,
      food_habits: rec.food_habits || '',
      notes: rec.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    try {
      await api.lifestyle.remove(id);
      setMessage({ type: 'success', text: 'Record deleted.' });
      if (editingId === id) {
        setEditingId(null);
        setForm(INITIAL_FORM);
      }
      await loadRecords();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <AppLayout title="Daily Activity Tracker">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Log / Edit Form */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h1 style={{ fontSize: '1.38rem' }}>
                {editingId ? 'Edit Lifestyle Entry' : 'Record Daily Lifestyle Habits'}
              </h1>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Save, edit, or delete daily entries—your Dashboard, Digital Twin, and Reports update automatically.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_FORM);
                }}
              >
                <X size={15} /> Cancel Edit
              </button>
            )}
          </div>

          {message.text && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                marginBottom: 14,
                background: message.type === 'success' ? 'rgba(16,185,129,0.14)' : 'rgba(244,63,94,0.14)',
                color: message.type === 'success' ? '#34d399' : '#fda4af',
                fontSize: '0.88rem',
              }}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-3">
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

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Food Habits</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Oats, dal & rice, salad, fruits"
                  value={form.food_habits}
                  onChange={(e) => setForm({ ...form, food_habits: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Evening walk after study session"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {editingId ? <Save size={16} /> : <Plus size={16} />}
                {saving ? 'Saving...' : editingId ? 'Update Activity' : 'Save Activity'}
              </button>
            </div>
          </form>
        </div>

        {/* History List */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Calendar size={18} style={{ color: 'var(--accent-cyan)' }} />
            Activity History ({records.length})
          </h2>

          {loading ? (
            <div>Loading activity history...</div>
          ) : records.length === 0 ? (
            <div style={{ padding: '28px 0', color: 'var(--text-muted)' }}>
              No records yet. Log your first daily check-in above!
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 8px' }}>Date</th>
                    <th style={{ padding: '10px 8px' }}>Sleep</th>
                    <th style={{ padding: '10px 8px' }}>Steps</th>
                    <th style={{ padding: '10px 8px' }}>Water</th>
                    <th style={{ padding: '10px 8px' }}>Exercise</th>
                    <th style={{ padding: '10px 8px' }}>Screen</th>
                    <th style={{ padding: '10px 8px' }}>Stress</th>
                    <th style={{ padding: '10px 8px' }}>Food</th>
                    <th style={{ padding: '10px 8px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
                      <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>
                        {new Date(r.recorded_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '10px 8px' }}>{r.sleep_hours}h</td>
                      <td style={{ padding: '10px 8px' }}>{Number(r.daily_steps).toLocaleString()}</td>
                      <td style={{ padding: '10px 8px' }}>{r.water_intake}L</td>
                      <td style={{ padding: '10px 8px' }}>{r.exercise_minutes}m</td>
                      <td style={{ padding: '10px 8px' }}>{r.screen_time}h</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          className={`badge ${
                            r.stress_level === 'Low'
                              ? 'badge-positive'
                              : r.stress_level === 'High'
                              ? 'badge-warning'
                              : 'badge-moderate'
                          }`}
                        >
                          {r.stress_level}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', maxWidth: 180, color: 'var(--text-secondary)' }}>
                        {r.food_habits || '—'}
                      </td>
                      <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleEdit(r)}
                            title="Edit"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(r.id)}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
