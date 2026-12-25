// The people (and one crow) who call at dawn, each in a 72 by 72 window.
const INK = "#1b2320",
  SKIN = "#d9a679",
  DEEP = "#9c6b48",
  GREY = "#c9cbc0";

const eyes = (x, y, gap = 10) => (
  <path
    stroke={INK}
    strokeWidth="3"
    d={`M${x - gap / 2} ${y}v1M${x + gap / 2} ${y}v1`}
  />
);

const CALLERS = {
  mason: (
    <>
      <path fill="#8b9490" d="M46 50h22v10H46zM50 40h18v10H50z" />
      <path fill="#7a4a35" d="M8 72q0-24 24-24t24 24z" />
      <path fill="#c9b27a" d="M22 50h20l3 22H19z" />
      <path fill={DEEP} d="M20 24q0-10 12-10t12 10v8q0 12-12 12T20 32z" />
      <path fill="#b7584b" d="M17 26q0-17 15-17t15 17q-15-7-30 0z" />
      <path fill="#b7584b" d="M45 22l9 3-5 6z" />
      {eyes(32, 30)}
      <path fill="none" d="M27 37q5 4 10 0" />
    </>
  ),
  travellers: (
    <>
      <path fill="#4b5f58" d="M34 72q-2-40 17-44 17 4 18 44z" />
      <path fill={DEEP} d="M42 42q9-10 18 0v6q-9 11-18 0z" />
      {eyes(51, 44, 8)}
      <path fill="#6d5876" d="M4 72Q4 24 24 18q20 6 20 54z" />
      <path fill={SKIN} d="M14 36q10-12 20 0v8q-10 13-20 0z" />
      {eyes(24, 39)}
      <path fill="none" d="M20 47q4-2 8 0" />
      <path fill="#a87a4b" d="M29 58q12-3 13 6 1 8-10 8-9-5-3-14z" />
      <circle cx="35" cy="62" r="5" fill={SKIN} />
    </>
  ),
  chandler: (
    <>
      <path fill="#5b6d4b" d="M10 72q0-24 25-24t25 24z" />
      <path fill={SKIN} d="M22 26q0-12 13-12t13 12v7q0 12-13 12T22 33z" />
      <path fill={GREY} d="M20 28Q18 8 35 8t15 20q-4-10-15-10T20 28z" />
      <circle cx="35" cy="8" r="6" fill={GREY} />
      <g fill="none" stroke="#d2a24a" strokeWidth="2">
        <circle cx="29" cy="30" r="5" />
        <circle cx="41" cy="30" r="5" />
      </g>
      {eyes(35, 30, 12)}
      <path fill="none" d="M30 39q5 3 10 0" />
      <path fill="#efe2bf" d="M52 48h7v18h-7zM61 53h7v13h-7z" />
      <path
        fill="#f3a84c"
        d="M55.500 34q6 7 3 11-3 3-6 0-3-4 3-11zM64.500 39q6 7 3 11-3 3-6 0-3-4 3-11z"
      />
    </>
  ),
  fletcher: (
    <>
      <path
        fill="none"
        stroke="#a67c50"
        strokeWidth="3"
        d="M52 46l7-34M58 47l8-31"
      />
      <path fill="#b7584b" d="M55 8l9 3-5 9-5-2zM63 12l8 4-6 8-4-2z" />
      <path fill="#6b4a2e" d="M46 44h17l-4 28H46z" />
      <path fill="#56763f" d="M8 72q0-23 23-23t23 23z" />
      <path fill={SKIN} d="M19 27q0-11 12-11t12 11v7q0 11-12 11T19 34z" />
      <path
        fill="#a4552f"
        d="M17 32Q14 12 31 11q16 0 15 19-6-3-9-11-6 8-20 13z"
      />
      {eyes(31, 32)}
      <path fill="none" d="M26 38q5 4 10 0" />
      <path
        fill="none"
        stroke="#b57a54"
        strokeWidth="2"
        d="M23 36h.1M27 37h.1M39 36h.1"
      />
    </>
  ),
  crow: (
    <>
      <path fill="#6b4a2e" d="M0 58h72v14H0z" />
      <path fill="#8a6440" d="M0 58h72v5H0z" />
      <path fill="none" stroke="#4a4038" strokeWidth="3" d="M33 51v8M42 51v8" />
      <path
        fill="#2f3a4c"
        d="M4 50q14-6 20-22 4-13 17-13 15 1 15 17-1 21-22 22-12 0-14-3z"
      />
      <path fill="#43506a" d="M12 47q16-4 21-15 12 4 8 13-9 9-29 2z" />
      <path fill="#d2a24a" d="M54 24l16 7-15 4z" />
      <circle cx="47" cy="26" r="3.600" fill="#fff3c2" />
      <circle cx="48" cy="26" r="1.200" />
      <circle cx="61" cy="54" r="6" fill="#e8c05a" />
    </>
  ),
  drummer: (
    <>
      <path fill="#4b4f78" d="M8 72q0-24 26-24t26 24z" />
      <path fill="none" stroke="#e8c987" strokeWidth="4" d="M18 51l28 21" />
      <path fill={DEEP} d="M21 26q0-11 13-11t13 11v7q0 11-13 11T21 33z" />
      <path fill={GREY} d="M22 33q6 3 12-1 6 4 12 1 0 17-12 17T22 33z" />
      <path fill="#7a3b3b" d="M17 21l4-12h26l4 12q-17-6-34 0z" />
      <path fill="#e8c987" d="M31 9h6l-3-8z" />
      {eyes(34, 27)}
      <path fill="#a8453f" d="M44 54h26v18H44z" />
      <ellipse cx="57" cy="54" rx="13" ry="4.500" fill="#efe2bf" />
      <path fill="none" stroke="#e8c987" d="M45 59l6 12 6-12 6 12 6-12" />
    </>
  ),
  beekeeper: (
    <>
      <path fill="#e9dfc0" d="M9 72q0-23 25-23t25 23z" />
      <path fill={SKIN} d="M24 28h20v10q-3 9-10 9t-10-9z" />
      {eyes(34, 33)}
      <path fill="none" d="M29 39q5 4 10 0" />
      <path fill="#f3ead055" d="M15 24h38l-4 27q-15 8-30 0z" />
      <path fill="#d9b765" d="M8 24q26-9 52 0-26 8-52 0z" />
      <path fill="#e8c87c" d="M21 22q0-14 13-14t13 14q-13 4-26 0z" />
      <g strokeWidth="1.500">
        <path fill="#fff9" d="M57 14q-3-6 1-6t2 6zM63 38q-3-6 1-6t2 6z" />
        <ellipse cx="60" cy="16" rx="5" ry="3.500" fill="#f0b93a" />
        <ellipse cx="65" cy="41" rx="5" ry="3.500" fill="#f0b93a" />
        <path d="M60 13v6M65 38v6" />
      </g>
    </>
  ),
  lamplighter: (
    <>
      <path fill="none" stroke="#6b4a2e" strokeWidth="4" d="M59 72V20" />
      <path fill="#4b5a52" d="M51 9h16v4H51zM50 30h18v4H50z" />
      <path fill="#ffe08e" d="M52 13h14v17H52z" />
      <path fill="#36506b" d="M5 72q0-24 24-24t24 24z" />
      <path fill="#a8453f" d="M17 48q12 8 24 0v7q-12 7-24 0z" />
      <path fill={SKIN} d="M17 26q0-11 12-11t12 11v7q0 12-12 12T17 33z" />
      <path fill="#7a5636" d="M23 38q6-4 12 0-6 4-12 0z" />
      <path fill="#2b3a45" d="M12 24h34v-4H12zM18 20V4h22v16z" />
      {eyes(29, 31)}
    </>
  ),
  twins: (
    <>
      <path
        fill="none"
        stroke="#8a6440"
        strokeWidth="4"
        d="M6 72V14M66 72V14"
      />
      <circle cx="6" cy="12" r="4.500" fill="#ffe08e" />
      <circle cx="66" cy="12" r="4.500" fill="#ffe08e" />
      <path fill="#39777d" d="M34 72q-2-40 17-46 16 6 16 46z" />
      <path fill={DEEP} d="M42 40q8-9 17 0v7q-8 10-17 0z" />
      <path fill={GREY} d="M42 47q8 4 17 0-1 14-9 16-7-2-8-16z" />
      {eyes(50, 42, 8)}
      <path fill="#2f6268" d="M5 72q0-40 17-46 18 6 17 46z" />
      <path fill={SKIN} d="M13 40q9-10 18 0v7q-9 10-18 0z" />
      <path fill={GREY} d="M12 40q9-14 20 0-10-5-20 0z" />
      {eyes(22, 43, 8)}
      <path fill="none" d="M18 49q4 3 8 0" />
    </>
  ),
  child: (
    <>
      <path fill="none" stroke="#8a6440" strokeWidth="3" d="M44 58L58 22" />
      <path fill="#f0a24e" d="M48 24q0-9 10-9t10 9v10q0 9-10 9t-10-9z" />
      <path fill="none" strokeWidth="1.300" d="M49 24h18M48 30h20M50 37h16" />
      <path fill="#b7584b" d="M9 72q1-22 18-22t20 22z" />
      <path fill={SKIN} d="M14 36q0-13 14-13t14 13v3q0 13-14 13T14 39z" />
      <path fill="#d9a05b" d="M11 36Q9 14 28 14t17 22q-6-3-8-9-8 7-26 9z" />
      <path fill="#d9a05b" d="M28 14l-6-7 6 2 6-2z" />
      {eyes(28, 39, 12)}
      <path fill="none" d="M25 46q3 2 6 0" />
      <path fill="#e8c987" d="M16 53q11 7 23 0v5q-12 6-23 0z" />
    </>
  ),
  smith: (
    <>
      <path fill="#4a4f55" d="M44 56h24l-4 7h-3v9H51v-9h-3z" />
      <path fill="#6b4f42" d="M6 72q0-24 23-24t23 24z" />
      <path fill="#a7744d" d="M19 50h20l4 22H15z" />
      <path fill={DEEP} d="M17 25q0-12 12-12t12 12v8q0 12-12 12T17 33z" />
      <path fill="#2f2622" d="M16 26q-2-16 13-16t13 16q-6-8-13-8t-13 8z" />
      <circle cx="29" cy="9" r="6" fill="#2f2622" />
      {eyes(29, 30)}
      <path fill="none" d="M24 38q5 3 10-1" />
      <path stroke="#6b4a2e" strokeWidth="5" d="M50 53L60 28" />
      <path fill="#9aa3a6" d="M51 20l18 7-3 9-18-7z" />
    </>
  ),
  mapmaker: (
    <>
      <path fill="#46616b" d="M10 72q0-25 24-25t24 25z" />
      <path fill="#b7584b" d="M18 46q16 10 32 0v8q-16 8-32 0z" />
      <path fill={SKIN} d="M22 26q0-12 12-12t12 12v7q0 12-12 12T22 33z" />
      <path fill="#5a7580" d="M19 24q1-18 15-18t15 18q-15-6-30 0z" />
      <circle cx="34" cy="6" r="4" fill={GREY} />
      {eyes(34, 30)}
      <path fill="none" d="M31 39h6" />
      <path fill="#efe2bf" d="M20 54q14-5 28 0v16q-14-5-28 0z" />
      <path
        fill="none"
        stroke="#a05a3c"
        strokeDasharray="3 4"
        d="M24 64q6-9 11-3t9-3"
      />
    </>
  ),
  stranger: (
    <>
      <path fill="#2f3440" d="M6 72q2-30 26-32 24 2 26 32z" />
      <path fill="#242833" d="M14 40Q12 8 32 6q20 2 18 34-8 8-18 8t-18-8z" />
      <path fill="#0f1218" d="M20 36q0-20 12-20t12 20q-4 9-12 9t-12-9z" />
      <circle cx="27" cy="31" r="2.2" fill="#ffd98a" stroke="none" />
      <circle cx="37" cy="31" r="2.2" fill="#ffd98a" stroke="none" />
      <path fill="#efe2bf" d="M24 50h22l-3 19H21z" />
      <path
        fill="none"
        stroke="#7a6a4c"
        strokeWidth="1.8"
        d="M27 55h14M26 60h11"
      />
      <circle cx="38" cy="64" r="3.600" fill="#b7584b" />
      <path fill={SKIN} d="M43 56q8-3 9 3t-8 5z" />
    </>
  ),
  goat: (
    <>
      <path fill="#d9d4c4" d="M12 72q-2-26 20-28 24 0 28 28z" />
      <path
        fill="none"
        stroke="#c9b27a"
        strokeWidth="4"
        d="M44 46q14 2 20 20"
      />
      <path
        fill="#8d7a56"
        d="M24 18Q16 4 6 10q12 0 12 14zM44 18Q52 4 62 10q-12 0-12 14z"
      />
      <path fill="#e8e3d3" d="M22 22q12-10 24 0l-3 22q-9 14-18 0z" />
      <path fill="#cfc8b4" d="M22 24l-12 5 11 5zM46 24l12 5-11 5z" />
      <path stroke={INK} strokeWidth="3" d="M27 30h4M37 30h4" />
      <path fill="#caa58c" d="M29 43q5-3 10 0-1 6-5 6t-5-6z" />
      <path fill="#e8e3d3" d="M31 51h6l-3 11z" />
    </>
  ),
  pedlar: (
    <>
      <path fill="#7b6a8c" d="M8 72q0-25 24-25t24 25z" />
      <path fill={SKIN} d="M20 26q0-12 12-12t12 12v7q0 12-12 12T20 33z" />
      <path
        fill="#4d3f5c"
        d="M10 20q22-10 44 0-6 5-22 5t-22-5zM20 17q0-13 12-13t12 13q-12-4-24 0z"
      />
      {eyes(32, 30)}
      <path fill="#4a3a30" d="M24 36q8-4 16 0-3 5-8 3-5 2-8-3z" />
      <path fill="#9c6a3c" d="M36 48h28v20H36z" />
      <path fill="#b98350" d="M34 44h32v7H34z" />
      <path fill="#d9b36a" d="M47 44h6v24h-6z" />
      <circle cx="50" cy="54" r="3.500" fill="#b7584b" />
    </>
  ),
  tinker: (
    <>
      <path fill="#8a6440" d="M2 40q0-12 12-12h38q14 0 14 12v32H2z" />
      <path fill="#c98a4e" d="M4 24h13v13H4zM17 28l5-3v6z" />
      <circle cx="60" cy="31" r="8" fill="#9aa7a0" />
      <path fill="#a9d3d6" d="M50 50h12v18H50zM53 44h6v6h-6z" />
      <circle cx="56" cy="59" r="3" fill="#fff3c2" stroke="none" />
      <path fill="#6d5876" d="M10 72q0-22 23-22t23 22z" />
      <path fill={SKIN} d="M21 28q0-11 12-11t12 11v8q0 11-12 11T21 36z" />
      <path fill="#6b4a2e" d="M22 37q5 2 11-1 6 3 11 1-1 13-11 13T22 37z" />
      <path fill="#56763f" d="M14 24q19-7 38 0l-8-15-16-3-7 6z" />
      {eyes(33, 31)}
      <path fill="#d9c08a" d="M42 10l8-8-2 11z" />
    </>
  ),
};

export function Visitor({ id }) {
  return (
    <svg className="caller" viewBox="0 0 72 72" aria-hidden="true">
      <defs>
        <radialGradient id="caller-dawn" cx="50%" cy="100%" r="100%">
          <stop offset="0" stopColor="#e7a45d" />
          <stop offset=".55" stopColor="#6e6455" />
          <stop offset="1" stopColor="#2c433f" />
        </radialGradient>
      </defs>
      <path fill="url(#caller-dawn)" d="M0 0h72v72H0z" />
      <g
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {CALLERS[id]}
      </g>
    </svg>
  );
}
