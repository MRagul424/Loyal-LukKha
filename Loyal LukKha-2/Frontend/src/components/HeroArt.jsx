
/* Illustrated hero backgrounds — every illustration relates to its page.
   Drawn as inline SVG so they are sharp on every screen, tiny in size and
   recoloured by the brand palette. */

const Defs = () => (
  <defs>
    <linearGradient id="la-card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#0B1F4B" />
      <stop offset=".6" stopColor="#1B6FB5" />
      <stop offset="1" stopColor="#38BDF8" />
    </linearGradient>
    <linearGradient id="la-gift" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#8B5CF6" />
      <stop offset="1" stopColor="#5B21B6" />
    </linearGradient>
    <filter id="la-glow">
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
);

const G = ({ x = 0, y = 0, s = 1, r = 0, o = 1, children }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <g className="bob" style={{ animationDelay: `-${((Math.abs(x) * 7 + Math.abs(y) * 3) % 40) / 10}s` }}>
      {children}
    </g>
  </g>
);

const Spark = ({ x, y, s = 20, c = "#7DD3FC", o = 1 }) => (
  <g transform={`translate(${x - s / 2},${y - s / 2}) scale(${s / 24})`} opacity={o}>
    <path className="twinkle" style={{ animationDelay: `-${(x % 7) / 3}s` }} d="M12 0C12 8 16 12 24 12 16 12 12 16 12 24 12 16 8 12 0 12 8 12 12 8 12 0Z" fill={c} />
  </g>
);

const Dots = ({ x, y, cols, rows, gap = 14 }) => (
  <g fill="#fff" fillOpacity=".28">
    {Array.from({ length: cols * rows }).map((_, i) => (
      <circle key={i} cx={x + (i % cols) * gap} cy={y + Math.floor(i / cols) * gap} r="2" />
    ))}
  </g>
);

const Cup = (p) => (
  <G {...p}>
    <ellipse cx="0" cy="64" rx="66" ry="13" fill="#CFE9FB" />
    <ellipse cx="0" cy="60" rx="52" ry="9" fill="#EAF6FF" />
    <path d="M44 6C80 2 80 48 42 46" fill="none" stroke="#38BDF8" strokeWidth="9" strokeLinecap="round" />
    <path d="M-46 0H46C46 40 30 62 0 62C-30 62-46 40-46 0Z" fill="#123A7A" />
    <ellipse cx="0" cy="0" rx="46" ry="10" fill="#EAF6FF" />
    <ellipse cx="0" cy="1" rx="39" ry="7.5" fill="#B9855A" />
    <path d="M-11 0q11-8 22 0q-11 7-22 0z" fill="#F6E7D6" />
    <rect x="-12" y="24" width="24" height="17" rx="3" fill="none" stroke="#fff" strokeWidth="2.5" />
    <path d="M-12 31H12M0 24V41" stroke="#fff" strokeWidth="2.5" />
    <path className="steam" d="M-17-24q-8-12 0-22q8-10 0-22M0-28q-8-12 0-22q8-10 0-22M17-24q-8-12 0-22q8-10 0-22" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="5" strokeLinecap="round" />
  </G>
);

const Gift = (p) => (
  <G {...p}>
    <rect x="-40" y="-8" width="80" height="58" rx="8" fill="url(#la-gift)" />
    <rect x="-47" y="-28" width="94" height="24" rx="7" fill="#A78BFA" />
    <rect x="-8" y="-28" width="16" height="78" fill="#7DD3FC" />
    <path d="M0-30C-30-62-48-34-14-30M0-30C30-62 48-34 14-30" fill="none" stroke="#7DD3FC" strokeWidth="7" strokeLinecap="round" />
    <circle cx="0" cy="-30" r="8" fill="#38BDF8" />
  </G>
);

const Phone = (p) => (
  <G {...p}>
    <rect x="-52" y="-104" width="104" height="208" rx="22" fill="#0B1F4B" stroke="#7DD3FC" strokeOpacity=".8" strokeWidth="3" />
    <rect x="-16" y="-98" width="32" height="6" rx="3" fill="#123A7A" />
    <rect x="-44" y="-88" width="88" height="176" rx="15" fill="#F4FAFF" />
    <rect x="-36" y="-76" width="42" height="8" rx="4" fill="#0B1F4B" />
    <circle cx="30" cy="-72" r="6" fill="#38BDF8" />
    <rect x="-38" y="-60" width="76" height="52" rx="11" fill="url(#la-card)" />
    {Array.from({ length: 8 }).map((_, i) => (
      <circle key={i} cx={-26 + (i % 4) * 17} cy={-47 + Math.floor(i / 4) * 17} r="6" fill="#fff" fillOpacity={i < 5 ? 0.95 : 0.35} />
    ))}
    {[2, 26, 50].map((y) => (
      <rect key={y} x="-38" y={y} width="76" height="18" rx="8" fill="#EAF6FF" />
    ))}
    <rect x="-38" y="72" width="76" height="12" rx="6" fill="#38BDF8" />
  </G>
);

const Qr = (p) => {
  const cells = [];
  let seed = 7;
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      seed = (seed * 9301 + 49297) % 233280;
      if (seed / 233280 > 0.42) cells.push([i, j]);
    }
  return (
    <G {...p}>
      <rect x="-46" y="-46" width="92" height="92" rx="18" fill="#fff" fillOpacity=".96" />
      {cells.map(([i, j]) => (
        <rect key={`${i}${j}`} x={-26 + i * 9} y={-26 + j * 9} width="7" height="7" rx="1.5" fill="#0B1F4B" />
      ))}
      <path d="M-38-20v-18h18M20-38h18v18M38 20v18H20M-20 38h-18V20" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
      <rect x="-44" y="-2" width="88" height="5" rx="2.5" fill="#38BDF8" />
    </G>
  );
};

const StampCard = ({ w = 170, h = 100, ...p }) => (
  <G {...p}>
    <rect width={w} height={h} rx="18" fill="url(#la-card)" stroke="#fff" strokeOpacity=".4" strokeWidth="1.5" />
    <rect x="14" y="14" width="46" height="8" rx="4" fill="#fff" fillOpacity=".9" />
    <circle cx={w - 24} cy="20" r="9" fill="#fff" fillOpacity=".9" />
    {Array.from({ length: 8 }).map((_, i) => (
      <circle
        key={i}
        cx={20 + (i % 4) * ((w - 40) / 3)}
        cy={52 + Math.floor(i / 4) * 28}
        r="10"
        fill={i < 5 ? "#fff" : "none"}
        stroke="#fff"
        strokeOpacity=".7"
        strokeWidth="2"
        strokeDasharray={i < 5 ? "0" : "4 3"}
      />
    ))}
  </G>
);

const Shop = ({ x, y, w, h, body, a1, a2, label }) => {
  const n = 6;
  const sw = w / n;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width={w} height={h} rx="7" fill={body} />
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={`M${i * sw} 0h${sw}v16q-${sw / 2} 12-${sw} 0z`} fill={i % 2 ? a2 : a1} />
      ))}
      <rect x={w * 0.1} y={h * 0.36} width={w * 0.5} height={h * 0.4} rx="5" fill="#CFE9FB" fillOpacity=".85" />
      <rect x={w * 0.68} y={h * 0.4} width={w * 0.22} height={h * 0.6} rx="4" fill="#071538" fillOpacity=".75" />
      <rect x={w * 0.12} y="-28" width={w * 0.76} height="25" rx="7" fill="#0B1F4B" stroke="#38BDF8" strokeWidth="1.5" />
      <text x={w / 2} y="-10.5" textAnchor="middle" fontFamily="Poppins" fontWeight="700" fontSize="11" fill="#fff">
        {label}
      </text>
    </g>
  );
};

const Pin = ({ c = "#38BDF8", ...p }) => (
  <G {...p}>
    <path d="M0 0C-14-22-24-32-24-46a24 24 0 1 1 48 0C24-32 14-22 0 0Z" fill={c} />
    <circle cx="0" cy="-46" r="9" fill="#fff" />
  </G>
);

const Bubble = ({ x, y, w, h, fill, side = "l", dots, r = 0 }) => (
  <G x={x} y={y} r={r}>
    <rect width={w} height={h} rx="20" fill={fill} />
    <path d={`M${side === "l" ? 18 : w - 18} ${h - 2}l${side === "l" ? -12 : 12} 20l${side === "l" ? 26 : -26} -20z`} fill={fill} />
    {dots ? (
      [0, 1, 2].map((i) => <circle key={i} cx={w / 2 - 16 + i * 16} cy={h / 2} r="5" fill={dots} />)
    ) : (
      <>
        <rect x="16" y={h / 2 - 10} width={w - 60} height="7" rx="3.5" fill="#fff" fillOpacity=".9" />
        <rect x="16" y={h / 2 + 4} width={w - 90} height="7" rx="3.5" fill="#fff" fillOpacity=".6" />
      </>
    )}
  </G>
);

const Envelope = (p) => (
  <G {...p}>
    <rect x="-40" y="-28" width="80" height="56" rx="10" fill="#fff" fillOpacity=".96" />
    <path d="M-40-20L0 8L40-20" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinejoin="round" />
  </G>
);

const Plane = (p) => (
  <G {...p}>
    <path d="M-40 6L44-24L18 30L2 8L-40 6Z" fill="#7DD3FC" />
    <path d="M2 8L44-24L-6 14Z" fill="#fff" fillOpacity=".85" />
  </G>
);

const Lights = ({ w = 380 }) => (
  <g>
    <path d={`M0 40Q${w / 2} 84 ${w} 40`} fill="none" stroke="#7DD3FC" strokeOpacity=".5" strokeWidth="2" />
    {Array.from({ length: 7 }).map((_, i) => {
      const t = i / 6;
      const x = t * w;
      const y = 40 + (1 - (2 * t - 1) ** 2) * 22 + 4;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r="11" fill="#7DD3FC" opacity=".4" filter="url(#la-glow)" />
          <circle className="twinkle" style={{ animationDelay: `-${i * 0.45}s` }} cx={x} cy={y} r="5.5" fill="#fff" />
        </g>
      );
    })}
  </g>
);

const Cluster = ({ side, children }) => (
  <svg className={`hero-art hero-art-${side}`} viewBox="0 0 380 340" aria-hidden="true" focusable="false">
    <Defs />
    {children}
  </svg>
);

const ART = {
  how: {
    l: (
      <>
        <Dots x={10} y={40} cols={5} rows={4} />
        <Cup x={105} y={205} s={1.2} r={-4} />
        <StampCard x={175} y={225} w={170} h={96} r={-8} />
        <Spark x={300} y={130} s={26} />
        <Spark x={50} y={140} s={16} c="#C4B5FD" />
      </>
    ),
    r: (
      <>
        <Dots x={260} y={30} cols={5} rows={3} />
        <Qr x={80} y={258} s={0.85} r={-6} />
        <Phone x={225} y={185} s={1.15} r={7} />
        <Gift x={330} y={278} s={0.85} r={-8} />
        <Spark x={40} y={120} s={22} c="#fff" o={0.8} />
        <Spark x={340} y={90} s={26} />
      </>
    ),
  },
  features: {
    l: (
      <>
        <Dots x={10} y={40} cols={5} rows={3} />
        <G x={20} y={130} s={1.05} r={-6}>
          <rect width="200" height="140" rx="20" fill="#fff" fillOpacity=".96" />
          <rect x="18" y="16" width="70" height="9" rx="4.5" fill="#0B1F4B" />
          <rect x="18" y="30" width="44" height="6" rx="3" fill="#9DB6D6" />
          {[34, 50, 42, 70, 58, 82].map((v, i) => (
            <rect key={i} x={22 + i * 26} y={112 - v} width="16" height={v} rx="5" fill={i === 3 ? "#6D28D9" : "#38BDF8"} />
          ))}
          <path d="M14 112h172" stroke="#DCEBF7" strokeWidth="2" />
        </G>
        <G x={170} y={108}>
          <rect width="66" height="30" rx="15" fill="#38BDF8" />
          <text x="33" y="21" textAnchor="middle" fontFamily="Poppins" fontWeight="700" fontSize="14" fill="#0B1F4B">+24%</text>
        </G>
        <Spark x={290} y={150} s={24} />
        <Spark x={40} y={110} s={16} c="#C4B5FD" />
      </>
    ),
    r: (
      <>
        <Dots x={270} y={240} cols={4} rows={3} />
        <Phone x={240} y={180} s={1.15} r={6} />
        <G x={105} y={150}>
          <circle r="32" fill="#fff" fillOpacity=".95" />
          <path d="M0 -16l15 6v10c0 11-7 18-15 22c-8-4-15-11-15-22v-10z" fill="#38BDF8" />
          <path d="M-6 2l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        </G>
        <G x={345} y={90}>
          <circle r="27" fill="#6D28D9" />
          <path d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff" />
        </G>
        <Gift x={110} y={282} s={0.7} r={-10} />
        <Spark x={160} y={70} s={22} c="#fff" o={0.8} />
      </>
    ),
  },
  shops: {
    l: (
      <>
        <Lights />
        <Shop x={14} y={190} w={110} h={150} body="#123A7A" a1="#38BDF8" a2="#fff" label="CAFE" />
        <Shop x={136} y={168} w={118} h={172} body="#1B6FB5" a1="#6D28D9" a2="#EAF6FF" label="BAKERY" />
        <Pin x={310} y={210} s={0.9} />
        <Spark x={290} y={120} s={22} />
        <rect x="0" y="332" width="380" height="8" fill="#071538" opacity=".5" />
      </>
    ),
    r: (
      <>
        <Lights />
        <Shop x={16} y={180} w={118} h={160} body="#0B1F4B" a1="#6D28D9" a2="#EAF6FF" label="SALON" />
        <Shop x={146} y={160} w={116} h={180} body="#1B6FB5" a1="#38BDF8" a2="#fff" label="FOOD" />
        <Pin x={320} y={190} s={0.8} c="#6D28D9" />
        <Spark x={290} y={120} s={20} c="#fff" o={0.8} />
        <rect x="0" y="332" width="380" height="8" fill="#071538" opacity=".5" />
      </>
    ),
  },
  contact: {
    l: (
      <>
        <Dots x={10} y={50} cols={4} rows={4} />
        <Bubble x={18} y={120} w={170} h={68} fill="#fff" side="l" dots="#38BDF8" r={-3} />
        <Bubble x={80} y={218} w={170} h={58} fill="#38BDF8" side="r" r={3} />
        <Envelope x={272} y={160} s={0.85} r={10} />
        <Spark x={300} y={250} s={20} />
        <Spark x={40} y={90} s={16} c="#C4B5FD" />
      </>
    ),
    r: (
      <>
        <Dots x={270} y={40} cols={4} rows={3} />
        <G x={60} y={130} s={0.95} r={5}>
          <rect width="210" height="132" rx="22" fill="#EAF6FF" />
          <path d="M0 44H210M0 88H210M70 0V132M140 0V132" stroke="#CFE9FB" strokeWidth="3" />
          <path d="M26 108C70 100 80 50 120 62S170 50 188 26" fill="none" stroke="#6D28D9" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" />
          <circle cx="26" cy="108" r="8" fill="#0B1F4B" />
        </G>
        <Pin x={250} y={200} s={1.05} />
        <Plane x={150} y={84} s={0.8} r={-10} />
        <Bubble x={200} y={262} w={120} h={52} fill="#6D28D9" side="r" r={-4} />
        <Spark x={60} y={250} s={18} c="#fff" o={0.8} />
        <Spark x={330} y={100} s={22} />
      </>
    ),
  },
};

export default function HeroArt({ name }) {
  const a = ART[name];
  if (!a) return null;
  return (
    <>
      <Cluster side="l">{a.l}</Cluster>
      <Cluster side="r">{a.r}</Cluster>
    </>
  );
}

/* A single illustration cluster, used inside dashboard welcome banners. */
export function ArtSide({ name, side = "r", className = "" }) {
  const a = ART[name];
  if (!a) return null;
  return (
    <svg className={`welcome-art ${className}`.trim()} viewBox="0 0 380 340" aria-hidden="true" focusable="false">
      <Defs />
      {a[side]}
    </svg>
  );
}
