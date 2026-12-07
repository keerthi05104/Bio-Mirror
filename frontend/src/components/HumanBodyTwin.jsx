import { useState } from 'react';

const SYSTEM_COLORS = {
  nervous: { base: '#a855f7', glow: 'rgba(168, 85, 247, 0.55)', label: 'Brain (Nervous)' },
  respiratory: { base: '#22d3ee', glow: 'rgba(34, 211, 238, 0.55)', label: 'Lungs (Respiratory)' },
  cardiovascular: { base: '#f43f5e', glow: 'rgba(244, 63, 94, 0.6)', label: 'Heart (Cardiovascular)' },
  digestive: { base: '#10b981', glow: 'rgba(16, 185, 129, 0.55)', label: 'Stomach (Digestive)' },
  skeletal: { base: '#60a5fa', glow: 'rgba(96, 165, 250, 0.55)', label: 'Bones (Skeletal)' },
  muscular: { base: '#f59e0b', glow: 'rgba(245, 158, 11, 0.55)', label: 'Muscles (Muscular)' },
};

function getToneColor(tone, slug) {
  if (tone === 'warning') return '#f59e0b';
  if (tone === 'positive') return '#22d3ee';
  return SYSTEM_COLORS[slug]?.base || '#3b82f6';
}

export default function HumanBodyTwin({
  activeSlug = 'cardiovascular',
  onSelectSystem,
  systemConnections = {},
  previewOnly = false,
}) {
  const [hovered, setHovered] = useState(null);

  const handleSelect = (slug) => {
    if (onSelectSystem) onSelectSystem(slug);
  };

  const isHighlighted = (slug) => activeSlug === slug || hovered === slug;

  const hotspot = (slug, cx, cy, label, side = 'right') => {
    const active = isHighlighted(slug);
    const tone = systemConnections?.[slug]?.tone;
    const color = getToneColor(tone, slug);
    const labelX = side === 'left' ? cx - 16 : cx + 16;
    const anchor = side === 'left' ? 'end' : 'start';

    return (
      <g
        key={slug}
        style={{ cursor: previewOnly ? 'default' : 'pointer' }}
        onClick={() => !previewOnly && handleSelect(slug)}
        onMouseEnter={() => !previewOnly && setHovered(slug)}
        onMouseLeave={() => !previewOnly && setHovered(null)}
      >
        {/* Outer pulsing ring */}
        <circle
          cx={cx}
          cy={cy}
          r={active ? 15 : 11}
          fill="none"
          stroke={color}
          strokeWidth={active ? 2.2 : 1.4}
          opacity={active ? 0.95 : 0.55}
        />
        <circle
          cx={cx}
          cy={cy}
          r={active ? 6.5 : 5}
          fill={color}
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        {!previewOnly && (
          <g>
            <line
              x1={cx}
              y1={cy}
              x2={labelX}
              y2={cy}
              stroke={color}
              strokeWidth="1.2"
              strokeDasharray="3 2"
              opacity={active ? 1 : 0.65}
            />
            <text
              x={side === 'left' ? labelX - 4 : labelX + 4}
              y={cy + 4}
              textAnchor={anchor}
              fill={active ? '#ffffff' : '#cbd5e1'}
              fontSize="10.5"
              fontWeight={active ? '700' : '500'}
              fontFamily="Space Grotesk, Inter, sans-serif"
            >
              {label}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
      }}
    >
      <svg
        viewBox="0 0 360 480"
        style={{
          width: '100%',
          maxWidth: previewOnly ? 320 : 390,
          height: 'auto',
          filter: 'drop-shadow(0 0 28px rgba(34, 211, 238, 0.16))',
        }}
        role="img"
        aria-label="Interactive Human Digital Twin Anatomy"
      >
        <defs>
          <linearGradient id="bodySilhouetteGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.22)" />
            <stop offset="50%" stopColor="rgba(59, 130, 246, 0.14)" />
            <stop offset="100%" stopColor="rgba(139, 92, 246, 0.2)" />
          </linearGradient>
          <linearGradient id="scanBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(34,211,238,0)" />
            <stop offset="50%" stopColor="rgba(34,211,238,0.75)" />
            <stop offset="100%" stopColor="rgba(34,211,238,0)" />
          </linearGradient>
          <filter id="neonGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background futuristic grid rings */}
        <circle cx="180" cy="240" r="165" fill="none" stroke="rgba(59,130,246,0.12)" strokeDasharray="4 6" />
        <circle cx="180" cy="240" r="125" fill="none" stroke="rgba(34,211,238,0.12)" />

        {/* Human Body Anatomical Silhouette */}
        <path
          d="M180 26
             C197 26, 209 39, 209 57
             C209 73, 199 84, 193 88
             L194 98
             C214 103, 236 112, 246 130
             L268 195
             L278 248
             C280 257, 271 262, 265 256
             L252 212
             L237 156
             L230 220
             L234 268
             L225 360
             L220 448
             C220 456, 206 458, 203 449
             L196 355
             L185 276
             L175 276
             L164 355
             L157 449
             C154 458, 140 456, 140 448
             L135 360
             L126 268
             L130 220
             L123 156
             L108 212
             L95 256
             C89 262, 80 257, 82 248
             L92 195
             L114 130
             C124 112, 146 103, 166 98
             L167 88
             C161 84, 151 73, 151 57
             C151 39, 163 26, 180 26 Z"
          fill="url(#bodySilhouetteGrad)"
          stroke="rgba(56, 189, 248, 0.55)"
          strokeWidth="1.8"
        />

        {/* SKELETAL SYSTEM: Spine, Ribcage, Pelvis & Femur */}
        <g
          onClick={() => !previewOnly && handleSelect('skeletal')}
          onMouseEnter={() => !previewOnly && setHovered('skeletal')}
          onMouseLeave={() => !previewOnly && setHovered(null)}
          style={{ cursor: previewOnly ? 'default' : 'pointer' }}
          opacity={isHighlighted('skeletal') ? 1 : 0.52}
          filter={isHighlighted('skeletal') ? 'url(#neonGlow)' : undefined}
        >
          {/* Spine */}
          <line x1="180" y1="92" x2="180" y2="255" stroke="#93c5fd" strokeWidth="4" strokeDasharray="6 3" />
          {/* Clavicles & Ribs */}
          <path d="M142 114 Q180 124 218 114" fill="none" stroke="#93c5fd" strokeWidth="2.4" />
          <path d="M148 134 Q180 144 212 134" fill="none" stroke="#93c5fd" strokeWidth="2" />
          <path d="M146 150 Q180 160 214 150" fill="none" stroke="#93c5fd" strokeWidth="2" />
          <path d="M150 166 Q180 176 210 166" fill="none" stroke="#93c5fd" strokeWidth="2" />
          {/* Pelvis & Leg Bones */}
          <path d="M144 242 Q180 264 216 242" fill="none" stroke="#93c5fd" strokeWidth="3.2" />
          <line x1="156" y1="264" x2="150" y2="395" stroke="#93c5fd" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="204" y1="264" x2="210" y2="395" stroke="#93c5fd" strokeWidth="3.2" strokeLinecap="round" />
        </g>

        {/* MUSCULAR SYSTEM: Shoulder, Arm & Thigh Muscle Groups */}
        <g
          onClick={() => !previewOnly && handleSelect('muscular')}
          onMouseEnter={() => !previewOnly && setHovered('muscular')}
          onMouseLeave={() => !previewOnly && setHovered(null)}
          style={{ cursor: previewOnly ? 'default' : 'pointer' }}
          opacity={isHighlighted('muscular') ? 0.95 : 0.52}
          filter={isHighlighted('muscular') ? 'url(#neonGlow)' : undefined}
        >
          {/* Left & Right Deltoid/Bicep */}
          <path d="M126 124 C112 136, 108 162, 114 185 C122 175, 128 152, 126 124 Z" fill="rgba(245,158,11,0.55)" stroke="#fbbf24" strokeWidth="1.4" />
          <path d="M234 124 C248 136, 252 162, 246 185 C238 175, 232 152, 234 124 Z" fill="rgba(245,158,11,0.55)" stroke="#fbbf24" strokeWidth="1.4" />
          {/* Quadriceps */}
          <path d="M138 278 C134 312, 138 345, 148 358 C158 340, 162 310, 158 278 Z" fill="rgba(245,158,11,0.5)" stroke="#fbbf24" strokeWidth="1.4" />
          <path d="M222 278 C226 312, 222 345, 212 358 C202 340, 198 310, 202 278 Z" fill="rgba(245,158,11,0.5)" stroke="#fbbf24" strokeWidth="1.4" />
        </g>

        {/* NERVOUS SYSTEM: Brain & Neural Pathways */}
        <g
          onClick={() => !previewOnly && handleSelect('nervous')}
          onMouseEnter={() => !previewOnly && setHovered('nervous')}
          onMouseLeave={() => !previewOnly && setHovered(null)}
          style={{ cursor: previewOnly ? 'default' : 'pointer' }}
          filter={isHighlighted('nervous') ? 'url(#neonGlow)' : undefined}
        >
          <path
            d="M161 52 C160 39, 171 33, 180 34 C189 33, 200 39, 199 52 C202 60, 195 69, 186 68 C182 68, 180 65, 180 65 C180 65, 178 68, 174 68 C165 69, 158 60, 161 52 Z"
            fill={isHighlighted('nervous') ? 'rgba(168,85,247,0.85)' : 'rgba(168,85,247,0.58)'}
            stroke="#d8b4fe"
            strokeWidth="1.6"
            className={isHighlighted('nervous') ? 'pulse-organ' : ''}
          />
          {/* Neural signal lines */}
          <path d="M180 68 L180 112 M180 105 L140 132 M180 105 L220 132" stroke="#c084fc" strokeWidth="1.3" opacity="0.7" />
        </g>

        {/* RESPIRATORY SYSTEM: Trachea & Lungs */}
        <g
          onClick={() => !previewOnly && handleSelect('respiratory')}
          onMouseEnter={() => !previewOnly && setHovered('respiratory')}
          onMouseLeave={() => !previewOnly && setHovered(null)}
          style={{ cursor: previewOnly ? 'default' : 'pointer' }}
          filter={isHighlighted('respiratory') ? 'url(#neonGlow)' : undefined}
        >
          <line x1="180" y1="95" x2="180" y2="132" stroke="#67e8f9" strokeWidth="3.5" strokeLinecap="round" />
          {/* Left Lung */}
          <path
            d="M174 126 C158 124, 145 140, 143 166 C142 180, 156 184, 171 178 C174 164, 175 142, 174 126 Z"
            fill={isHighlighted('respiratory') ? 'rgba(34,211,238,0.65)' : 'rgba(34,211,238,0.34)'}
            stroke="#22d3ee"
            strokeWidth="1.6"
          />
          {/* Right Lung */}
          <path
            d="M186 126 C202 124, 215 140, 217 166 C218 180, 204 184, 189 178 C186 164, 185 142, 186 126 Z"
            fill={isHighlighted('respiratory') ? 'rgba(34,211,238,0.65)' : 'rgba(34,211,238,0.34)'}
            stroke="#22d3ee"
            strokeWidth="1.6"
          />
        </g>

        {/* CARDIOVASCULAR SYSTEM: Heart */}
        <g
          onClick={() => !previewOnly && handleSelect('cardiovascular')}
          onMouseEnter={() => !previewOnly && setHovered('cardiovascular')}
          onMouseLeave={() => !previewOnly && setHovered(null)}
          style={{ cursor: previewOnly ? 'default' : 'pointer' }}
          filter={isHighlighted('cardiovascular') ? 'url(#neonGlow)' : undefined}
        >
          <path
            d="M184 148 C184 140, 195 138, 198 146 C201 154, 190 166, 183 171 C176 166, 166 154, 169 146 C172 138, 183 140, 184 148 Z"
            fill={isHighlighted('cardiovascular') ? '#fb7185' : '#f43f5e'}
            stroke="#ffe4e6"
            strokeWidth="1.5"
            className="pulse-organ"
          />
        </g>

        {/* DIGESTIVE SYSTEM: Stomach & Intestines */}
        <g
          onClick={() => !previewOnly && handleSelect('digestive')}
          onMouseEnter={() => !previewOnly && setHovered('digestive')}
          onMouseLeave={() => !previewOnly && setHovered(null)}
          style={{ cursor: previewOnly ? 'default' : 'pointer' }}
          filter={isHighlighted('digestive') ? 'url(#neonGlow)' : undefined}
        >
          {/* Stomach */}
          <path
            d="M178 186 C195 184, 206 196, 199 208 C192 218, 174 217, 170 205 C168 197, 172 188, 178 186 Z"
            fill={isHighlighted('digestive') ? 'rgba(16,185,129,0.75)' : 'rgba(16,185,129,0.42)'}
            stroke="#34d399"
            strokeWidth="1.5"
          />
          {/* Intestines */}
          <path
            d="M161 218 C170 212, 190 212, 199 218 C206 226, 203 242, 190 244 C178 246, 165 244, 159 236 C155 229, 156 222, 161 218 Z"
            fill={isHighlighted('digestive') ? 'rgba(16,185,129,0.65)' : 'rgba(16,185,129,0.32)'}
            stroke="#34d399"
            strokeWidth="1.4"
          />
        </g>

        {/* Animated Futuristic Scan Beam */}
        <rect x="70" y="0" width="220" height="2.5" fill="url(#scanBeamGrad)" className="scan-beam" />

        {/* Interactive Hotspots */}
        {hotspot('nervous', 180, 52, 'Brain', 'right')}
        {hotspot('respiratory', 155, 155, 'Lungs', 'left')}
        {hotspot('cardiovascular', 186, 154, 'Heart', 'right')}
        {hotspot('digestive', 182, 212, 'Digestive', 'right')}
        {hotspot('muscular', 117, 154, 'Muscles', 'left')}
        {hotspot('skeletal', 153, 326, 'Bones', 'left')}
      </svg>
    </div>
  );
}
