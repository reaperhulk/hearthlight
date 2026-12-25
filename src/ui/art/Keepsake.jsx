// The things a keeper carries, drawn in a 48 by 48 box and standing on y = 44.
const INK = "#1b2320";

const THINGS = {
  quilt: (
    <>
      <path fill="#a8453f" d="M6 30h36v14H6z" />
      <path fill="#d9a05b" d="M6 20h36v10H6z" />
      <path fill="#4d7a86" d="M8 11h32q2 0 2 3v6H6v-6q0-3 2-3z" />
      <path
        fill="#f0dfb4"
        d="M12 34l4 3-4 3-4-3zM24 34l4 3-4 3-4-3zM36 34l4 3-4 3-4-3zM18 22l3.5 3-3.5 3-3.5-3zM30 22l3.5 3-3.5 3-3.5-3z"
        stroke="none"
      />
      <path fill="none" d="M6 20h36M6 30h36" />
    </>
  ),
  pouch: (
    <>
      <path fill="#a87a4b" d="M17 17q-11 9-11 19 0 8 18 8t18-8q0-10-11-19z" />
      <path fill="#c79a62" d="M15 8l5 3 4-4 4 4 5-3-2 9H17z" />
      <path fill="none" stroke="#e8c987" strokeWidth="3" d="M16 17h16" />
      <path
        fill="none"
        stroke="#7da35c"
        strokeWidth="2.6"
        d="M24 38v-9m0 3q-6 0-6-6 6 0 6 6zm0 0q6 0 6-6-6 0-6 6z"
      />
    </>
  ),
  whistle: (
    <>
      <path fill="#d2a24a" d="M4 24h24q15 0 15 10t-11 10q-11 0-11-10H4z" />
      <circle cx="32" cy="34" r="4.5" fill="#5b4321" />
      <path fill="#5b4321" d="M15 24h7l-3 5h-4z" stroke="none" />
      <path
        fill="none"
        stroke="#b7584b"
        strokeWidth="2.6"
        d="M40 26q6-12-8-14-14-2-20 3"
      />
      <path
        fill="none"
        stroke="#f6dfa0"
        strokeWidth="1.8"
        d="M7 27.500h6m11 0h6"
      />
    </>
  ),
  nails: (
    <>
      <path
        fill="#aab4b5"
        d="M11 9h7v3h-2v14h-3V12h-2zM22 5h7v3h-2v18h-3V8h-2zM32 10h7v3h-2v13h-3V13h-2z"
      />
      <path fill="#8a6440" d="M5 24h38v20H5z" />
      <path fill="#a67c50" d="M5 24h38v6H5z" />
      <path fill="none" d="M5 37h38" strokeWidth="1.200" />
      <path
        fill="none"
        stroke="#c9d0ce"
        strokeWidth="2.400"
        d="M9 27h.1M39 27h.1M9 41h.1M39 41h.1"
      />
    </>
  ),
  spyglass: (
    <>
      <path fill="#6b4a2e" d="M12 44l9-17 9 17h-4l-5-10-5 10z" />
      <path fill="#d2a24a" d="M4 25l12-4 3 8-12 4z" />
      <path fill="#7a4a35" d="M15 20l14-5 4 10-14 5z" />
      <path fill="#d2a24a" d="M28 13l12-5 5 13-12 5z" />
      <path fill="#a9d3d6" d="M40 8q3-1 6 5.500t-1 7.500z" />
    </>
  ),
  wick: (
    <>
      <path fill="#b98a3f" d="M8 38h32l-4 6H12z" />
      <path fill="#efe2bf" d="M13 24h8v14h-8zM27 18h8v20h-8z" />
      <path fill="#f3a84c" d="M17 9q6 8 4 12-4 4-8 0-1-4 4-12z" />
      <path fill="#f3a84c" d="M31 3q6 8 4 12-4 4-8 0-1-4 4-12z" />
      <path
        fill="#fff3c2"
        stroke="none"
        d="M17 15q3 4 0 7-3-3 0-7zM31 9q3 4 0 7-3-3 0-7z"
      />
    </>
  ),
  antler: (
    <>
      <path fill="#6b4a2e" d="M10 38h28v6H10z" />
      <path
        fill="none"
        stroke={INK}
        strokeWidth="7.500"
        d="M24 38V28Q10 26 9 9m3 11Q4 19 4 13m20 15q14-2 15-19m-3 11q8-1 8-7M18 26l1-11m11 11l-1-11"
      />
      <path
        fill="none"
        stroke="#ead9b5"
        strokeWidth="4"
        d="M24 38V28Q10 26 9 9m3 11Q4 19 4 13m20 15q14-2 15-19m-3 11q8-1 8-7M18 26l1-11m11 11l-1-11"
      />
    </>
  ),
  staff: (
    <>
      <path fill="#6b4a2e" d="M8 38h32v6H8z" />
      <path fill="none" stroke={INK} strokeWidth="8" d="M17 39L30 9" />
      <path fill="none" stroke="#a67c50" strokeWidth="4.500" d="M17 39L30 9" />
      <path fill="#c79a62" d="M26 9q0-6 6-6t6 6-6 5-6-5z" />
      <path fill="#b7584b" d="M24 17l7 3-1 3-7-3z" />
      <path fill="#b7584b" d="M29 21l9 6-4 1-1 5-7-9z" />
    </>
  ),
  shelf: (
    <>
      <path fill="#8a6440" d="M2 20h44v9H2z" />
      <path fill="#a67c50" d="M2 20h44v3.500H2z" />
      <path fill="#6b4a2e" d="M8 29h7q0 9-7 11zM40 29h-7q0 9 7 11z" />
    </>
  ),
  // Kits
  keeper: (
    <>
      <path
        fill="none"
        stroke="#c9b27a"
        strokeWidth="3"
        d="M15 16q0-12 9-12t9 12"
      />
      <path fill="#4b5a52" d="M12 14h24v5H12zM10 38h28v6H10z" />
      <path fill="#f7d98b" d="M14 19h20v19H14z" />
      <path fill="#e5793b" d="M24 21q8 9 5 14-5 5-10 0-3-6 5-14z" />
      <path fill="#fff3c2" stroke="none" d="M24 28q4 5 0 8-4-3 0-8z" />
    </>
  ),
  mason: (
    <>
      <path fill="#8b9490" d="M4 32h18v12H4zM24 32h20v12H24z" />
      <path fill="#a6aea6" d="M13 20h20v12H13z" />
      <path fill="#a67c50" d="M27 16l4-3 13 15-4 3z" />
      <path fill="#c3cac4" d="M20 9l12-6 5 9-12 6z" />
    </>
  ),
  ranger: (
    <>
      <path fill="#6b4a2e" d="M9 6h4v38H9z" />
      <path fill="#d2a24a" d="M10 6h18v4H10z" />
      <path fill="#4b5a52" d="M22 12h12v4H22zM21 30h14v4H21z" />
      <path fill="#ffe08e" d="M23 16h10v14H23z" />
      <path
        fill="none"
        stroke="#ffe08e"
        strokeWidth="2"
        d="M39 17l5-3M40 23h6M39 29l5 3"
      />
    </>
  ),
  ringer: (
    <>
      <path fill="#d9b36a" d="M20 8q11 1 12 15l5 9H3l5-9Q9 9 20 8z" />
      <circle cx="20" cy="36" r="4" fill="#fff3c2" />
      <path fill="none" stroke="#8a6440" strokeWidth="3" d="M20 8V3" />
      <path fill="#6e8f86" d="M33 26h12l2 18H31z" />
      <path fill="#92d8c6" d="M36 20h6v6h-6z" />
    </>
  ),
  captain: (
    <>
      <path fill="#a8453f" d="M4 38q0-9 8-9h24q8 0 8 9-20 8-40 0z" />
      <path fill="#c98f4f" d="M7 30Q6 14 24 13t17 17Q24 38 7 30z" />
      <path
        fill="none"
        stroke="#f3d9a4"
        strokeWidth="2.6"
        d="M15 19l4 8M23 17l4 9M31 19l3 7"
      />
    </>
  ),
  gardener: (
    <>
      <path fill="#9c5b3c" d="M11 28h26l-4 16H15z" />
      <path fill="#b8704b" d="M9 24h30v6H9z" />
      <path
        fill="#7da35c"
        d="M23 24V14Q11 15 9 5q13-2 15 8 2-8 14-8 0 11-13 11v8z"
      />
    </>
  ),
};

/** One keepsake or kit as a group, for placing inside a larger picture. */
export function Thing({ id, x = 0, y = 0, size = 48 }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 48})`}
      stroke={INK}
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {THINGS[id]}
    </g>
  );
}

export function Keepsake({ id }) {
  return (
    <svg className="keepsake-icon" viewBox="-1 0 50 48" aria-hidden="true">
      <Thing id={id} />
    </svg>
  );
}

const STONES = [
  [0, 0, 74],
  [78, 0, 52],
  [134, 0, 88],
  [226, 0, 60],
  [290, 0, 70],
  [0, 1, 46],
  [50, 1, 82],
  [136, 1, 58],
  [198, 1, 80],
  [282, 1, 78],
];
const STONE_TINTS = ["#46544f", "#3e4b47", "#4d5a53", "#424f4c"];

/** The keeper's own fireplace, with whatever stands on the mantel tonight. */
export function Fireplace({ shelf, places, flame }) {
  const spots = places > 1 ? [118, 212] : [165];
  return (
    <svg
      className="fireplace"
      viewBox="0 0 380 224"
      role="img"
      aria-label="Your fireplace at home"
    >
      <defs>
        <radialGradient id="fireplace-glow" cx="50%" cy="84%" r="62%">
          <stop offset="0" stopColor={flame} stopOpacity=".55" />
          <stop offset="1" stopColor={flame} stopOpacity="0" />
        </radialGradient>
        <clipPath id="fireplace-wall">
          <path d="M0 0h380v224H0z" />
        </clipPath>
      </defs>
      <g clipPath="url(#fireplace-wall)">
        <path fill="#1d2c2a" d="M0 0h380v224H0z" />
        <g transform="translate(10 108)">
          {[0, 1, 2, 3].flatMap((row) =>
            STONES.filter(([, r]) => r === row % 2).map(([x, , w]) => (
              <rect
                key={`${row}-${x}`}
                x={x}
                y={row * 26}
                width={w}
                height="23"
                rx="5"
                fill={STONE_TINTS[(row * 3 + x) % 4]}
              />
            )),
          )}
        </g>
        <path fill="#0b1211" d="M110 216v-52q0-38 80-38t80 38v52z" />
        <path fill="url(#fireplace-glow)" d="M0 0h380v224H0z" />
        <g className="hearth-flame">
          <path
            fill={flame}
            d="M190 138q34 34 24 58-10 16-24 16t-24-16q-10-24 24-58z"
          />
          <path
            fill="#ffe4a0"
            d="M190 166q17 18 11 32-5 10-11 10t-11-10q-6-14 11-32z"
          />
        </g>
        <g stroke={INK} strokeWidth="1.8">
          <path fill="#5a3d27" d="M150 206l76 6-1 8-76-6z" />
          <path fill="#6b4a2e" d="M230 206l-76 6 1 8 76-6z" />
          <path fill="#7a5636" d="M18 92h344v16H18z" />
          <path fill="#a67c50" d="M12 84h356v9H12z" />
        </g>
        {spots.map((x, i) =>
          shelf[i] ? (
            <Thing key={i} id={shelf[i]} x={x - 8} y={22} size={68} />
          ) : (
            <ellipse
              key={i}
              cx={x + 25}
              cy="83"
              rx="24"
              ry="3"
              fill="none"
              stroke="#c9b27a"
              strokeDasharray="4 4"
            />
          ),
        )}
      </g>
    </svg>
  );
}
