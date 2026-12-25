// A small painted mark for every blessing and teaching, in a 48 by 48 box.
const GOLD = "#f0cd86",
  PALE = "#fff3c2",
  EMBER = "#e5793b",
  LEAF = "#8fb56c",
  STONE = "#9aa7a0",
  WOOD = "#8a6440",
  NIGHT = "#132220";

const flame = (x, y, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path fill={EMBER} d="M0-16q13 13 9 24-4 8-9 8t-9-8Q-13-3 0-16z" />
    <path fill={PALE} d="M0-3q6 7 4 13-2 4-4 4t-4-4q-2-6 4-13z" />
  </g>
);
const wall = (
  <g fill={STONE}>
    <path d="M9 32h13v8H9zM24 32h15v8H24zM9 22h8v8H9zM19 22h12v8H19zM33 22h6v8h-6z" />
  </g>
);
const lamp = (x, y, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path fill="none" stroke={STONE} strokeWidth="2.4" d="M-5-8q0-7 5-7t5 7" />
    <path fill={GOLD} d="M-7-8H7V9H-7z" />
    <path fill={PALE} d="M-3-5h6V6h-6z" />
    <path fill={STONE} d="M-9 9H9v4H-9zM-8-10H8v3H-8z" />
  </g>
);

const MARKS = {
  kindle: (
    <>
      {flame(15, 27, 0.8)}
      {flame(33, 27, 0.8)}
      {flame(24, 24, 1.1)}
    </>
  ),
  chain: (
    <>
      {lamp(24, 27, 0.8)}
      <path
        fill="none"
        stroke={PALE}
        strokeWidth="3"
        d="M5 25l6-6 1 8 5-5M43 25l-6-6-1 8-5-5"
      />
    </>
  ),
  shelter: (
    <>
      <path fill={WOOD} d="M15 24h18v14H15z" />
      <path fill="#a8453f" d="M24 11l14 13H10z" />
      <path fill={PALE} d="M21 28h6v10h-6z" />
      <path
        fill="none"
        stroke={GOLD}
        strokeWidth="3"
        d="M7 25q0 17 14 18M41 25q0 17-14 18"
      />
    </>
  ),
  reserves: (
    <>
      <path fill={WOOD} d="M20 27h8v15h-8z" />
      {flame(24, 18, 0.85)}
      <path fill="none" stroke={GOLD} strokeWidth="3" d="M37 9v10M32 14h10" />
    </>
  ),
  salvage: (
    <>
      <path fill={WOOD} d="M7 34l28-8 2 6-28 8z" />
      <path fill="#a67c50" d="M9 24l6-3 22 16-3 5z" />
      <circle cx="30" cy="15" r="7" fill={GOLD} />
      <circle cx="30" cy="15" r="3" fill={PALE} />
    </>
  ),
  watch: (
    <>
      <path fill="none" stroke={WOOD} strokeWidth="3.4" d="M15 7q18 17 0 34" />
      <path stroke={PALE} strokeWidth="1.6" d="M15 7v34" />
      <path stroke={GOLD} strokeWidth="2.6" d="M10 24h27" />
      <path fill={PALE} d="M35 19l9 5-9 5z" />
    </>
  ),
  steady: (
    <>
      <path fill="none" stroke={WOOD} strokeWidth="4" d="M9 38L25 18" />
      {lamp(27, 15, 0.55)}
      <path
        fill="none"
        stroke={GOLD}
        strokeWidth="2.8"
        d="M24 38q11-3 15-14M30 42q12-4 14-14"
      />
    </>
  ),
  mortar: (
    <>
      {wall}
      <path fill="none" stroke={GOLD} strokeWidth="2.6" d="M21 17V7l10-2v10" />
      <circle cx="18.500" cy="17" r="3" fill={GOLD} />
      <circle cx="28.500" cy="15" r="3" fill={GOLD} />
    </>
  ),
  sear: (
    <>
      {lamp(24, 24, 0.95)}
      <path
        stroke={EMBER}
        strokeWidth="3"
        d="M8 24h4M36 24h4M12 11l3 3M36 11l-3 3M12 38l3-3M36 38l-3-3"
      />
    </>
  ),
  reach: (
    <>
      <path stroke={WOOD} strokeWidth="4" d="M8 41L36 11" />
      {lamp(37, 12, 0.55)}
      <path
        fill="none"
        stroke={GOLD}
        strokeWidth="2.4"
        strokeDasharray="4 4"
        d="M11 14q17-6 29 20"
      />
    </>
  ),
  gleaning: (
    <>
      <path
        fill="none"
        stroke={GOLD}
        strokeWidth="2.6"
        d="M24 41V14M24 41Q15 30 13 17M24 41q9-11 11-24"
      />
      <path
        fill={GOLD}
        d="M24 5q5 5 0 12-5-7 0-12zM12 8q6 3 3 11-6-4-3-11zM36 8q-6 3-3 11 6-4 3-11zM17 19q4 4 1 9-4-4-1-9zM31 19q-4 4-1 9 4-4 1-9z"
      />
      <path fill="#a8453f" d="M18 32h12v4H18z" />
    </>
  ),
  thrift: (
    <>
      <path fill={WOOD} d="M21 20h6v23h-6z" />
      <path fill={STONE} d="M10 9h24l5 5-5 6H10z" />
      <path fill="none" stroke={LEAF} strokeWidth="3" d="M8 33l5 6 5-8" />
    </>
  ),
  mend: (
    <>
      {flame(18, 25, 0.9)}
      <path fill={LEAF} d="M32 19h4v5h5v4h-5v5h-4v-5h-5v-4h5z" />
    </>
  ),
  last: (
    <>
      <circle
        cx="24"
        cy="25"
        r="17"
        fill="none"
        stroke={GOLD}
        strokeWidth="2"
        strokeDasharray="3 5"
      />
      <circle
        cx="24"
        cy="25"
        r="11"
        fill="none"
        stroke={EMBER}
        strokeWidth="2"
      />
      {flame(24, 25, 0.55)}
    </>
  ),
  bright: (
    <>
      {lamp(13, 27, 0.75)}
      <path stroke={GOLD} strokeWidth="2.6" d="M22 27h17" />
      <path fill={PALE} d="M37 21l8 6-8 6z" />
      <path stroke={EMBER} strokeWidth="2.4" d="M25 18l9-4M25 36l9 4" />
    </>
  ),
  echo: (
    <>
      <path fill={GOLD} d="M24 10q9 1 9 14l4 8H11l4-8q0-13 9-14z" />
      <circle cx="24" cy="36" r="3.500" fill={PALE} />
      <path
        fill="none"
        stroke={PALE}
        strokeWidth="2.4"
        d="M8 14q-4 8 0 16M40 14q4 8 0 16"
      />
    </>
  ),
  muster: (
    <>
      {[12, 24, 36].map((x) => (
        <g key={x}>
          <path fill="#a8453f" d={`M${x - 5} 40q-1-14 5-16 6 2 5 16z`} />
          <circle cx={x} cy="20" r="4" fill="#e3c79f" />
          <path stroke={STONE} strokeWidth="2" d={`M${x + 6} 40V12`} />
        </g>
      ))}
    </>
  ),
  nectar: (
    <>
      <path fill="#d9a850" d="M10 40q-2-26 14-30 16 4 14 30z" />
      <path
        stroke="#8a5f24"
        strokeWidth="2"
        fill="none"
        d="M12 30h24M13 22h22M17 15h14"
      />
      <path fill="#2a1a0e" d="M19 40q0-8 5-8t5 8z" />
      <path fill="#ffe9ad" d="M38 7q5 7 0 10-5-3 0-10z" />
    </>
  ),
  orchard: (
    <>
      <path stroke={WOOD} strokeWidth="3" d="M6 39h36" />
      {[12, 24, 36].map((x) => (
        <g key={x}>
          <path
            fill="none"
            stroke={LEAF}
            strokeWidth="2.6"
            d={`M${x} 38V22M${x} 32l-5-5M${x} 32l5-5`}
          />
          <circle cx={x} cy="17" r="4.500" fill={GOLD} />
        </g>
      ))}
    </>
  ),
  pyre: (
    <>
      <path fill={WOOD} d="M9 41l9-24 5 2-9 24zM39 41l-9-24-5 2 9 24z" />
      {flame(24, 25, 1.15)}
    </>
  ),
  fed: (
    <>
      {flame(24, 24, 0.75)}
      <path
        fill="none"
        stroke={GOLD}
        strokeWidth="2.6"
        d="M9 27a15 15 0 0 1 24-14M39 22a15 15 0 0 1-24 14"
      />
      <path fill={GOLD} d="M31 7l6 7-9 2zM17 42l-6-7 9-2z" />
    </>
  ),
  stride: (
    <>
      <path fill="#4f8d92" d="M18 27q0-15 8-18 9 4 7 18z" />
      <path stroke={WOOD} strokeWidth="4" d="M23 27l-7 13M28 27l8 11" />
      <path stroke={GOLD} strokeWidth="2.4" d="M4 16h9M3 23h11M6 30h7" />
    </>
  ),
  arc: (
    <>
      <path stroke={WOOD} strokeWidth="4" d="M10 40L26 20" />
      <path fill={GOLD} d="M8 14Q31 2 42 31 30 14 8 14z" />
      <path fill={PALE} d="M14 22q14-4 20 14-7-10-20-14z" />
    </>
  ),
  stand: (
    <>
      <path fill="#4f8d92" d="M16 36q-2-20 8-25 10 5 8 25z" />
      <path fill={NIGHT} d="M20 20q4-5 8 0v5h-8z" />
      <path
        fill="none"
        stroke={GOLD}
        strokeWidth="2.6"
        d="M6 38q18 8 36 0M10 30q-3 3-3 6M38 30q3 3 3 6"
      />
    </>
  ),
  traveller: (
    <>
      <circle cx="33" cy="25" r="11" fill="#f0cd8644" />
      <path fill="#7a5a3a" d="M11 21q-5 6-2 13h7V20z" />
      <path fill="#8fa79a" d="M20 13q9 3 8 25H13q-1-22 7-25z" />
      <circle cx="21" cy="17" r="4.200" fill="#edc79a" />
      <path
        fill="none"
        stroke={PALE}
        strokeWidth="2.4"
        d="M27 25l6-3M33 22v3"
      />
      {lamp(33, 29, 0.55)}
    </>
  ),
  // One mark for every promise made to the stranger: a knotted cord and a seal.
  bargain: (
    <>
      <path
        fill="none"
        stroke={PALE}
        strokeWidth="3"
        d="M6 16q12-8 18 4t18 2M6 32q12 8 18-6t18-2"
      />
      <circle cx="24" cy="24" r="9" fill="#a5443a" />
      <path
        fill="none"
        stroke="#ffd9c0"
        strokeWidth="2.2"
        d="M20 27l4-7 4 7zM24 20v8"
      />
    </>
  ),
  lamp: (
    <>
      <circle cx="24" cy="25" r="18" fill="#f0cd8633" />
      {lamp(24, 25, 1.15)}
    </>
  ),
};

export function Sigil({ id }) {
  return (
    <svg className="sigil" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23.500" fill={NIGHT} />
      <g strokeLinecap="round" strokeLinejoin="round">
        {MARKS[id]}
      </g>
    </svg>
  );
}
