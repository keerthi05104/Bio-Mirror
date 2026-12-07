import { ShieldAlert } from 'lucide-react';

export default function DisclaimerBanner({ compact = false }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: compact ? 'center' : 'flex-start',
        gap: '10px',
        padding: compact ? '10px 14px' : '12px 16px',
        borderRadius: '12px',
        background: 'rgba(59, 130, 246, 0.08)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        color: 'var(--text-secondary)',
        fontSize: '0.83rem',
      }}
    >
      <ShieldAlert size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: compact ? 0 : 2 }} />
      <span>
        <strong>Educational Digital Twin Notice:</strong> BODYVERSE connects daily lifestyle habits with physiological
        education. Insights are estimates—not medical diagnoses or direct measurements of internal organ health.
      </span>
    </div>
  );
}
