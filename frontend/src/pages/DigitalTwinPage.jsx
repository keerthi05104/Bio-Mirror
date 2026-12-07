import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Dna, Sparkles } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import HumanBodyTwin from '../components/HumanBodyTwin';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { api } from '../services/api';

export default function DigitalTwinPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSlug = searchParams.get('system') || 'cardiovascular';

  const [systems, setSystems] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [aiDetail, setAiDetail] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.bodySystems
      .list()
      .then((res) => {
        setSystems(res.systems || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectSystem = (slug) => {
    setSelectedSlug(slug);
    setAiDetail(null);
    setSearchParams({ system: slug });
  };

  const handleGenerateAiExplanation = async () => {
    setAiLoading(true);
    try {
      const res = await api.bodySystems.get(selectedSlug, true);
      setAiDetail({
        text: res.system.ai_explanation,
        source: res.system.ai_source,
      });
    } catch (err) {
      setAiDetail({ text: err.message, source: 'error' });
    } finally {
      setAiLoading(false);
    }
  };

  const activeSystem = systems.find((s) => s.slug === selectedSlug) || systems[0];

  const connectionsMap = systems.reduce((acc, s) => {
    if (s.user_connection) acc[s.slug] = s.user_connection;
    return acc;
  }, {});

  return (
    <AppLayout title="Interactive Human Digital Twin">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* System quick-select pills */}
        <div className="glass-card" style={{ padding: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginRight: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Dna size={16} style={{ color: 'var(--accent-cyan)' }} /> Select System:
          </span>
          {systems.map((sys) => {
            const active = sys.slug === selectedSlug;
            return (
              <button
                key={sys.slug}
                type="button"
                onClick={() => handleSelectSystem(sys.slug)}
                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
              >
                {sys.system_name.replace(' System', '')} ({sys.organ_name.split(' ')[0]})
              </button>
            );
          })}
        </div>

        {/* Main Twin + Details */}
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div
            className="glass-card"
            style={{
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: 'radial-gradient(circle at center, rgba(34,211,238,0.09), rgba(10,16,38,0.8))',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 8 }}>
              CLICK ANY ORGAN HOTSPOT TO INSPECT
            </div>
            <HumanBodyTwin
              activeSlug={selectedSlug}
              onSelectSystem={handleSelectSystem}
              systemConnections={connectionsMap}
            />
          </div>

          <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {loading || !activeSystem ? (
              <div>Loading anatomical system details...</div>
            ) : (
              <>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>
                      {activeSystem.organ_name}
                    </span>
                    {activeSystem.user_connection && (
                      <span
                        className={`badge ${
                          activeSystem.user_connection.tone === 'positive'
                            ? 'badge-positive'
                            : activeSystem.user_connection.tone === 'warning'
                            ? 'badge-warning'
                            : 'badge-moderate'
                        }`}
                      >
                        Your Status: {activeSystem.user_connection.status}
                      </span>
                    )}
                  </div>
                  <h1 style={{ fontSize: '1.65rem', marginTop: 4 }}>{activeSystem.system_name}</h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', marginTop: 8 }}>
                    <strong>Main Function:</strong> {activeSystem.main_function}
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.89rem', marginTop: 6 }}>
                    {activeSystem.description}
                  </p>
                </div>

                {activeSystem.user_connection && (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                      YOUR LATEST LIFESTYLE CONNECTION
                    </div>
                    <p style={{ fontSize: '0.9rem', marginTop: 4 }}>{activeSystem.user_connection.summary}</p>
                  </div>
                )}

                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Relevant Lifestyle Factors</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {activeSystem.lifestyle_connections.map((factor) => (
                      <span key={factor} className="badge badge-moderate">
                        {factor}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 7, color: '#fbbf24' }}>
                    <AlertTriangle size={16} /> Possible Effects of Unhealthy Habits
                  </h3>
                  <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-secondary)', fontSize: '0.89rem' }}>
                    {activeSystem.unhealthy_effects.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 7, color: '#34d399' }}>
                    <CheckCircle2 size={16} /> Healthy Lifestyle Suggestions
                  </h3>
                  <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-secondary)', fontSize: '0.89rem' }}>
                    {activeSystem.healthy_suggestions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: 14 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleGenerateAiExplanation}
                    disabled={aiLoading}
                  >
                    <Sparkles size={16} />
                    {aiLoading ? 'Generating AI Explanation...' : 'Get AI Explanation for Your Routine'}
                  </button>

                  {aiDetail && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: 14,
                        borderRadius: 12,
                        background: 'rgba(139, 92, 246, 0.12)',
                        border: '1px solid rgba(139, 92, 246, 0.35)',
                      }}
                    >
                      <div style={{ fontSize: '0.78rem', color: '#c4b5fd', fontWeight: 600, marginBottom: 4 }}>
                        AI-GENERATED EDUCATIONAL INSIGHT ({aiDetail.source})
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{aiDetail.text}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <DisclaimerBanner />
      </div>
    </AppLayout>
  );
}
