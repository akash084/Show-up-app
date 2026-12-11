// The Your climb hero: one original character in five ranks. Spec: design/CLIMB.md, "Hero".
// Ranks show and hide parts by CSS (src/styles/climb.css): .tier.tN is visible only at data-tier="N".
// Never redraw or restyle the character per page: the landing page preview and /climb use this same component.
import { TIERS } from '../../lib/climb.js'

const ClimbHero = ({ tier, className, label }) => (
  <svg
    viewBox="0 0 200 260"
    className={`climb-hero${className ? ' ' + className : ''}`}
    data-tier={tier + 1}
    style={{ '--shirt': TIERS[tier].shirt }}
    role="img"
    aria-label={label ?? `Your hero, ${TIERS[tier].name}`}
  >
    {/* ground */}
    <ellipse cx="100" cy="248" rx="58" ry="7" fill="#000" opacity=".35" />
    {/* legend aura */}
    <g className="tier t5 aura">
      <path d="M100 18 C130 50 168 70 160 150 C156 200 138 236 100 244 C62 236 44 200 40 150 C32 70 70 50 100 18 Z" fill="#FF8F5E" opacity=".25" />
      <path d="M100 50 C122 76 146 92 142 152 C140 196 126 226 100 232 C74 226 60 196 58 152 C54 92 78 76 100 50 Z" fill="#F5C46B" opacity=".25" />
    </g>
    {/* veteran glow */}
    <g className="tier t4 aura">
      <ellipse cx="100" cy="160" rx="62" ry="92" fill="#FF8F5E" opacity=".14" />
    </g>
    {/* legend cape */}
    <path className="tier t5" d="M74 112 C54 170 50 214 58 242 L142 242 C150 214 146 170 126 112 Z" fill="#7A2A0A" />
    {/* backpack */}
    <rect className="tier t3" x="118" y="114" width="26" height="48" rx="8" fill="#5A4436" />
    <g className="body-bob">
      {/* legs */}
      <path className="ch-pants" d="M86 176 h12 l-2 64 h-12 z M102 176 h12 l2 64 h-12 z" />
      <g className="tier t3 t4 t5">
        <rect x="78" y="232" width="22" height="12" rx="5" className="ch-boot" />
        <rect x="100" y="232" width="22" height="12" rx="5" className="ch-boot" />
      </g>
      <g className="tier t1 t2">
        <rect x="82" y="236" width="16" height="8" rx="4" fill="#8C7B6E" />
        <rect x="102" y="236" width="16" height="8" rx="4" fill="#8C7B6E" />
      </g>
      {/* torso: narrow early, broad later */}
      <path className="ch-shirt tier t1 t2 t3" d="M84 112 h32 a8 8 0 0 1 8 8 v60 h-48 v-60 a8 8 0 0 1 8 -8 z" />
      <path className="ch-shirt tier t4 t5" d="M74 110 h52 a10 10 0 0 1 10 10 l-8 60 h-56 l-8 -60 a10 10 0 0 1 10 -10 z" />
      <path className="tier t3" d="M118 116 l-8 40" stroke="#5A4436" strokeWidth="5" strokeLinecap="round" />
      {/* emblem */}
      <g className="tier t4 t5">
        <circle cx="100" cy="138" r="10" fill="#FFF8F1" />
        <path d="M95 138 l4 4 l7 -8" fill="none" stroke="#C2410C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* arms */}
      <g className="tier t1 t2">
        <path d="M84 118 L76 166" stroke="#F1C7A3" strokeWidth="10" strokeLinecap="round" />
        <path d="M116 118 L124 166" stroke="#F1C7A3" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g className="tier t3">
        <path d="M84 118 L72 160" stroke="#F1C7A3" strokeWidth="10" strokeLinecap="round" />
        <path d="M116 118 L112 150" stroke="#F1C7A3" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g className="tier t4 t5">
        <path d="M76 118 L62 152 L80 172" fill="none" stroke="#F1C7A3" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M124 118 L138 152 L120 172" fill="none" stroke="#F1C7A3" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* neck and head */}
      <rect x="94" y="100" width="12" height="14" rx="4" className="ch-skin" />
      <circle cx="100" cy="78" r="30" className="ch-skin" />
      <path className="ch-hair" d="M69 78 C66 46 92 34 116 42 C134 48 136 66 131 80 C124 64 108 58 94 66 C90 58 80 62 76 70 C73 72 71 75 69 78 Z" />
      <g>
        <ellipse cx="89" cy="82" rx="3.2" ry="4" fill="#231A14" />
        <ellipse cx="111" cy="82" rx="3.2" ry="4" fill="#231A14" />
        <g className="tier t5">
          <ellipse cx="89" cy="82" rx="3.4" ry="4.2" className="eyes-glow" />
          <ellipse cx="111" cy="82" rx="3.4" ry="4.2" className="eyes-glow" />
        </g>
        <path className="tier t1 ch-ink" d="M93 95 h14" />
        <path className="tier t2 t3 t4 t5 ch-ink" d="M92 93 q8 6 16 0" />
      </g>
      {/* scarf */}
      <g className="tier t2 t3 t4 t5">
        <rect x="86" y="102" width="28" height="10" rx="5" className="ch-scarf" />
        <path className="ch-scarf tail" d="M112 106 C126 104 140 110 150 104 C146 114 134 118 116 114 Z" />
      </g>
    </g>
  </svg>
)

export default ClimbHero
