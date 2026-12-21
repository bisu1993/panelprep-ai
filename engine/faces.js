/**
 * Expressive SVG AI Interviewer Face Generator.
 * Supports real-time emotion states: neutral, speaking, listening, skeptical, impressed, stern.
 */

export function renderInterviewerFaceSvg(profile, emotion = "neutral") {
  const {
    skin = "#d9a077",
    skinShadow = "#be8259",
    hair = "#1e293b",
    suit = "#1e293b",
    shirt = "#e2e8f0",
    tie = "#4f46e5",
    glasses = false,
    gender = "male",
    beard = false,
    bindi = false,
    silverHair = false
  } = profile || {};

  const hairColor = silverHair ? "#94a3b8" : hair;

  // Emotion-driven facial geometry
  let leftBrow = "M 36 43 Q 42 40 48 42";
  let rightBrow = "M 62 42 Q 68 40 74 43";
  let mouthPath = "M 46 72 Q 55 74 64 72";
  let eyeScaleY = "1";
  let headClass = `ai-face emotion-${emotion}`;

  if (emotion === "impressed") {
    leftBrow = "M 36 40 Q 42 36 48 40";
    rightBrow = "M 62 40 Q 68 36 74 40";
    mouthPath = "M 43 70 Q 55 80 67 70";
  } else if (emotion === "stern") {
    leftBrow = "M 36 40 L 49 45";
    rightBrow = "M 74 40 L 61 45";
    mouthPath = "M 45 75 Q 55 70 65 75";
    eyeScaleY = "0.82";
  } else if (emotion === "skeptical") {
    leftBrow = "M 36 43 Q 42 41 48 43";
    rightBrow = "M 62 39 Q 68 35 74 39";
    mouthPath = "M 46 73 Q 55 71 63 74";
    eyeScaleY = "0.88";
  } else if (emotion === "listening") {
    leftBrow = "M 36 41 Q 42 38 48 41";
    rightBrow = "M 62 41 Q 68 38 74 41";
    mouthPath = "M 47 72 Q 55 73 63 72";
  } else if (emotion === "speaking") {
    leftBrow = "M 36 41 Q 42 38 48 41";
    rightBrow = "M 62 41 Q 68 38 74 41";
    mouthPath = "M 46 71 Q 55 78 64 71 Q 55 68 46 71";
  }

  const femaleBackHair =
    gender === "female"
      ? `<path d="M 24 48 C 22 76, 26 92, 34 94 L 76 94 C 84 92, 88 76, 86 48 Z" fill="${hairColor}" />`
      : "";

  const topHair =
    gender === "female"
      ? `<path d="M 25 48 C 25 22, 85 22, 85 48 C 77 33, 62 30, 55 31 C 44 30, 32 34, 25 48 Z" fill="${hairColor}" />`
      : `<path d="M 26 46 C 25 22, 85 22, 84 46 C 78 33, 66 29, 55 30 C 42 29, 31 34, 26 46 Z" fill="${hairColor}" />`;

  const beardSvg = beard
    ? `<path d="M 32 62 C 33 82, 44 90, 55 90 C 66 90, 77 82, 78 62 C 74 72, 66 78, 55 78 C 44 78, 36 72, 32 62 Z" fill="${hairColor}" opacity="0.48" />`
    : "";

  const glassesSvg = glasses
    ? `<g stroke="#cbd5e1" stroke-width="1.8" fill="rgba(148,163,184,0.12)">
         <rect x="34" y="45" width="16" height="11" rx="3" />
         <rect x="60" y="45" width="16" height="11" rx="3" />
         <line x1="50" y1="50" x2="60" y2="50" />
       </g>`
    : "";

  const bindiSvg = bindi ? `<circle cx="55" cy="40" r="1.7" fill="#dc2626" />` : "";

  return `
    <svg class="${headClass}" viewBox="0 0 110 110" aria-hidden="true">
      <defs>
        <radialGradient id="faceGlow_${emotion}" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="rgba(129,140,248,0.22)" />
          <stop offset="100%" stop-color="rgba(15,23,42,0)" />
        </radialGradient>
      </defs>
      <circle cx="55" cy="55" r="53" fill="url(#faceGlow_${emotion})" />
      ${femaleBackHair}
      <!-- Shoulders / Suit -->
      <path d="M 16 110 C 18 88, 34 83, 55 83 C 76 83, 92 88, 94 110 Z" fill="${suit}" />
      <polygon points="46,84 55,103 64,84" fill="${shirt}" />
      <polygon points="53,86 57,86 58,104 55,107 52,104" fill="${tie}" />
      <!-- Neck -->
      <rect x="47" y="75" width="16" height="14" rx="5" fill="${skinShadow}" />
      <!-- Ears -->
      <circle cx="28" cy="55" r="5" fill="${skinShadow}" />
      <circle cx="82" cy="55" r="5" fill="${skinShadow}" />
      <!-- Head -->
      <rect x="29" y="27" width="52" height="58" rx="25" fill="${skin}" />
      ${beardSvg}
      ${topHair}
      ${bindiSvg}
      <!-- Eyes -->
      <g class="ai-eyes" style="transform-origin: 55px 51px; transform: scaleY(${eyeScaleY});">
        <ellipse cx="42" cy="51" rx="4.2" ry="3.4" fill="#ffffff" />
        <ellipse cx="68" cy="51" rx="4.2" ry="3.4" fill="#ffffff" />
        <circle cx="42.5" cy="51" r="2.1" fill="#0f172a" />
        <circle cx="68.5" cy="51" r="2.1" fill="#0f172a" />
        <circle cx="43.2" cy="50.2" r="0.7" fill="#ffffff" />
        <circle cx="69.2" cy="50.2" r="0.7" fill="#ffffff" />
      </g>
      <!-- Eyebrows -->
      <path d="${leftBrow}" stroke="${hairColor}" stroke-width="2.3" stroke-linecap="round" fill="none" />
      <path d="${rightBrow}" stroke="${hairColor}" stroke-width="2.3" stroke-linecap="round" fill="none" />
      ${glassesSvg}
      <!-- Nose -->
      <path d="M 55 52 L 53 62 L 57 63" stroke="${skinShadow}" stroke-width="1.8" stroke-linecap="round" fill="none" />
      <!-- Mouth -->
      <path class="ai-mouth" d="${mouthPath}" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round" fill="${emotion === "speaking" ? "#991b1b" : "none"}" />
    </svg>
  `;
}
