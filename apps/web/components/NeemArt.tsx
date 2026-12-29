/** Drawings for the neem story, in the site's green and gold. */
const LEAF = "M0 0C10-5 14-15 26-17 30-23 40-24 46-22 54-26 64-22 78-10 68-4 60 1 50 1 42 7 32 6 26 4 16 7 6 5 0 0Z";
const Leaf = ({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d={LEAF} fill="url(#na-leaf)" /><path d="M0 0C24-7 50-11 76-10M22-6l7-7M40-9l8-9M30-7l9 7M50-10l7 7" fill="none" stroke="#e9d08f" strokeWidth=".9" /></g>
);
const Fruit = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M0-34V-22" stroke="#7b8b45" strokeWidth="2.500" /><ellipse rx="15" ry="22" fill="url(#na-fruit)" /><ellipse cx="-5" cy="-8" rx="3.500" ry="7" fill="#fff" opacity=".5" /></g>
);

export function NeemDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <linearGradient id="na-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1d5a41" /><stop offset="1" stopColor="#6fa483" /></linearGradient>
        <radialGradient id="na-fruit" cx=".35" cy=".3"><stop offset="0" stopColor="#f0ecb0" /><stop offset=".55" stopColor="#c5c66a" /><stop offset="1" stopColor="#8d9440" /></radialGradient>
        <radialGradient id="na-kernel" cx=".4" cy=".35"><stop offset="0" stopColor="#fffaf0" /><stop offset=".7" stopColor="#f0dfbc" /><stop offset="1" stopColor="#cfae76" /></radialGradient>
        <linearGradient id="na-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0c4" /><stop offset=".5" stopColor="#e3b95f" /><stop offset="1" stopColor="#a87426" /></linearGradient>
      </defs>
    </svg>
  );
}

export function NeemArt({ step }: { step: number }) {
  if (step === 3) return <img src="/media/products/neem-story.webp" alt="" loading="lazy" />;
  return (
    <svg viewBox="0 0 320 400" aria-hidden>
      {step === 0 && (
        <>
          <path d="M160 392C158 300 172 190 156 40" fill="none" stroke="#8a6d3a" strokeWidth="4" strokeLinecap="round" />
          <Leaf x={157} y={46} r={-82} s={1.1} />
          {[80, 130, 182, 236, 290].map((y, i) => <g key={y}><Leaf x={161} y={y} r={-28 + i * 3} s={1.15 + i * 0.13} /><g transform={`translate(${322} 0) scale(-1 1)`}><Leaf x={161} y={y + 14} r={-28 + i * 3} s={1.15 + i * 0.13} /></g></g>)}
          <Fruit x={196} y={344} r={-14} /><Fruit x={226} y={332} r={-28} s={0.9} /><Fruit x={126} y={350} r={14} s={0.95} />
        </>
      )}
      {step === 1 && (
        <>
          <Leaf x={150} y={120} r={-38} s={2} /><g transform="translate(320 0) scale(-1 1)"><Leaf x={176} y={118} r={-30} s={1.8} /></g>
          <g transform="translate(160 236) rotate(18)">
            <ellipse rx="84" ry="116" fill="url(#na-fruit)" /><ellipse rx="70" ry="101" fill="#e9e6b4" /><ellipse rx="54" ry="82" fill="#9b7440" /><ellipse rx="47" ry="74" fill="#c39a5c" />
            <ellipse rx="37" ry="62" fill="url(#na-kernel)" /><path d="M0-56C-9-20-9 22 0 56" fill="none" stroke="#c9a566" strokeWidth="1.800" />
          </g>
          <circle cx="160" cy="236" r="146" fill="none" stroke="url(#na-gold)" strokeWidth="1.500" strokeDasharray="2 9" strokeLinecap="round" />
        </>
      )}
      {step === 2 && (
        <>
          <path d="M160 62C196 132 238 180 238 240a78 78 0 0 1-156 0C82 180 124 132 160 62Z" fill="url(#na-gold)" />
          <path d="M108 236c0-26 14-52 28-74" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".65" />
          <g transform="translate(160 246)"><Leaf x={-36} y={24} r={-32} s={1.02} /></g>
          <circle cx="66" cy="126" r="13" fill="url(#na-gold)" /><circle cx="262" cy="150" r="9" fill="url(#na-gold)" /><circle cx="246" cy="96" r="5" fill="url(#na-gold)" />
          {[0, 1, 2].map((i) => <ellipse key={i} cx="160" cy="352" rx={56 + i * 34} ry={9 + i * 6} fill="none" stroke="#c79a45" strokeWidth="1.400" opacity={0.9 - i * 0.28} />)}
        </>
      )}
    </svg>
  );
}
