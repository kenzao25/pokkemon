/**
 * SVG Card Image Generator for Pokemoon NFT Cards
 * Generates beautiful on-chain compatible SVG images per card tier
 */
const { CARDS } = require("./cards.js");

/** Generate a crisp SVG card image for the given card ID */
function generateCardSVG(cardId) {
  const card = CARDS[cardId];
  if (!card) throw new Error(`Unknown card ID: ${cardId}`);

  const { theme } = card;

  // Stars positions (deterministic based on card ID)
  const stars = generateStars(cardId, card.id * 3 + 5);

  // Glow intensity scales with rarity
  const glowBlur   = [0, 8, 12, 18, 28, 40][cardId];
  const glowOpacity= [0, 0.3, 0.45, 0.6, 0.75, 0.9][cardId];
  const orbs       = cardId >= 3 ? generateOrbs(cardId) : "";
  const sparkles   = cardId >= 4 ? generateSparkles(cardId) : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="400" height="560" viewBox="0 0 400 560" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <!-- Card background gradient -->
    <linearGradient id="cardBg${cardId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%"   stop-color="${theme.bg1}" />
      <stop offset="100%" stop-color="${theme.bg2}" />
    </linearGradient>

    <!-- Accent glow gradient -->
    <radialGradient id="centerGlow${cardId}" cx="50%" cy="45%" r="45%">
      <stop offset="0%"   stop-color="${theme.glow}" stop-opacity="${glowOpacity}" />
      <stop offset="100%" stop-color="${theme.bg2}"  stop-opacity="0" />
    </radialGradient>

    <!-- Card border gradient -->
    <linearGradient id="borderGrad${cardId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%"   stop-color="${theme.accent}" stop-opacity="0.9" />
      <stop offset="50%"  stop-color="${theme.glow}"   stop-opacity="1.0" />
      <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0.9" />
    </linearGradient>

    <!-- Inner shine -->
    <linearGradient id="shine${cardId}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.08" />
      <stop offset="50%"  stop-color="#ffffff" stop-opacity="0.02" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.1" />
    </linearGradient>

    <!-- Symbol glow filter -->
    <filter id="symbolGlow${cardId}" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${glowBlur}" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Text glow -->
    <filter id="textGlow${cardId}">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Card clip -->
    <clipPath id="cardClip${cardId}">
      <rect width="400" height="560" rx="24" ry="24" />
    </clipPath>
  </defs>

  <!-- ── CARD BODY ── -->
  <g clip-path="url(#cardClip${cardId})">

    <!-- Background -->
    <rect width="400" height="560" fill="url(#cardBg${cardId})" />

    <!-- Center glow -->
    <rect width="400" height="560" fill="url(#centerGlow${cardId})" />

    <!-- Inner shine -->
    <rect width="400" height="560" fill="url(#shine${cardId})" />

    <!-- Stars background -->
    ${stars}

    <!-- Floating orbs (Epic+) -->
    ${orbs}

    <!-- ── TOP HEADER ── -->
    <!-- Header bar -->
    <rect x="0" y="0" width="400" height="64" fill="${theme.bg2}" opacity="0.6" />
    <!-- Header bottom line -->
    <rect x="0" y="63" width="400" height="1" fill="${theme.accent}" opacity="0.4" />

    <!-- Card name -->
    <text
      x="24" y="40"
      font-family="Georgia, serif"
      font-size="18"
      font-weight="bold"
      fill="${theme.star}"
      filter="url(#textGlow${cardId})"
    >${card.name}</text>

    <!-- Chain badge -->
    <rect x="300" y="16" width="82" height="28" rx="14" fill="${theme.accent}" opacity="0.25" />
    <rect x="300" y="16" width="82" height="28" rx="14" fill="none" stroke="${theme.accent}" stroke-width="1" opacity="0.6" />
    <text x="341" y="34" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="${theme.glow}" text-anchor="middle">⬟ BASE</text>

    <!-- ── MAIN ILLUSTRATION AREA ── -->
    <rect x="20" y="80" width="360" height="260" rx="16" fill="${theme.bg2}" opacity="0.4" />
    <rect x="20" y="80" width="360" height="260" rx="16" fill="none" stroke="${theme.accent}" stroke-width="1" opacity="0.3" />

    <!-- Large central symbol -->
    <text
      x="200" y="240"
      font-family="Apple Color Emoji, Segoe UI Emoji, sans-serif"
      font-size="110"
      text-anchor="middle"
      dominant-baseline="middle"
      filter="url(#symbolGlow${cardId})"
    >${card.symbol}</text>

    <!-- Rarity ring around symbol -->
    <circle cx="200" cy="230" r="85" fill="none" stroke="${theme.accent}" stroke-width="1.5" stroke-dasharray="8 4" opacity="0.4" />
    <circle cx="200" cy="230" r="70" fill="none" stroke="${theme.glow}" stroke-width="0.5" opacity="0.3" />

    <!-- Sparkles (Legendary+) -->
    ${sparkles}

    <!-- ── RARITY BANNER ── -->
    <rect x="20" y="356" width="360" height="36" rx="8" fill="${theme.accent}" opacity="0.15" />
    <rect x="20" y="356" width="360" height="36" rx="8" fill="none" stroke="${theme.accent}" stroke-width="1" opacity="0.5" />

    ${buildRarityStars(cardId, theme)}

    <text
      x="200" y="379"
      font-family="Arial, sans-serif"
      font-size="13"
      font-weight="bold"
      fill="${theme.glow}"
      text-anchor="middle"
      letter-spacing="4"
      filter="url(#textGlow${cardId})"
    >${card.rarity.toUpperCase()}</text>

    <!-- ── STATS SECTION ── -->
    <!-- Stats background -->
    <rect x="20" y="406" width="360" height="110" rx="12" fill="${theme.bg2}" opacity="0.5" />
    <rect x="20" y="406" width="360" height="110" rx="12" fill="none" stroke="${theme.accent}" stroke-width="1" opacity="0.2" />

    <!-- Stat: Boost -->
    <rect x="32" y="418" width="106" height="40" rx="8" fill="${theme.accent}" opacity="0.12" />
    <text x="85" y="433" font-family="Arial, sans-serif" font-size="10" fill="${theme.glow}" text-anchor="middle" opacity="0.7">BOOST</text>
    <text x="85" y="450" font-family="Arial Black, sans-serif" font-size="15" font-weight="900" fill="${theme.star}" text-anchor="middle">${card.boost}</text>

    <!-- Stat: APR -->
    <rect x="147" y="418" width="106" height="40" rx="8" fill="${theme.accent}" opacity="0.12" />
    <text x="200" y="433" font-family="Arial, sans-serif" font-size="10" fill="${theme.glow}" text-anchor="middle" opacity="0.7">BASE APR</text>
    <text x="200" y="450" font-family="Arial Black, sans-serif" font-size="15" font-weight="900" fill="${theme.star}" text-anchor="middle">${card.apr}</text>

    <!-- Stat: Price -->
    <rect x="262" y="418" width="106" height="40" rx="8" fill="${theme.accent}" opacity="0.12" />
    <text x="315" y="433" font-family="Arial, sans-serif" font-size="10" fill="${theme.glow}" text-anchor="middle" opacity="0.7">PRICE</text>
    <text x="315" y="450" font-family="Arial Black, sans-serif" font-size="13" font-weight="900" fill="${theme.star}" text-anchor="middle">${card.price}</text>

    <!-- Supply row -->
    <text x="200" y="487" font-family="Arial, sans-serif" font-size="11" fill="${theme.glow}" text-anchor="middle" opacity="0.6">MAX SUPPLY</text>
    <text x="200" y="505" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" fill="${theme.star}" text-anchor="middle">${card.maxSupply}</text>

    <!-- ── FOOTER ── -->
    <rect x="0" y="527" width="400" height="33" fill="${theme.bg2}" opacity="0.7" />
    <rect x="0" y="527" width="400" height="1" fill="${theme.accent}" opacity="0.3" />
    <text x="200" y="548" font-family="Arial, sans-serif" font-size="11" fill="${theme.accent}" text-anchor="middle" letter-spacing="2" opacity="0.8">POKEMOON • BASE CHAIN • #${cardId}</text>

  </g>

  <!-- ── OUTER BORDER ── -->
  <rect x="2" y="2" width="396" height="556" rx="23" ry="23"
    fill="none"
    stroke="url(#borderGrad${cardId})"
    stroke-width="2.5"
    opacity="${0.5 + cardId * 0.1}"
  />

  <!-- Corner accents -->
  ${buildCornerAccents(theme)}

</svg>`;
}

/** Generate randomish but deterministic star field */
function generateStars(seed, count) {
  let out = "";
  let x = seed * 7919;
  for (let i = 0; i < count; i++) {
    x = (x * 1664525 + 1013904223) & 0xffffffff;
    const px = Math.abs(x % 400);
    x = (x * 1664525 + 1013904223) & 0xffffffff;
    const py = Math.abs(x % 560);
    x = (x * 1664525 + 1013904223) & 0xffffffff;
    const r  = (Math.abs(x % 15) + 5) / 10; // 0.5 – 2.0
    x = (x * 1664525 + 1013904223) & 0xffffffff;
    const op = (Math.abs(x % 40) + 10) / 100; // 0.1 – 0.5
    out += `<circle cx="${px}" cy="${py}" r="${r}" fill="#ffffff" opacity="${op.toFixed(2)}" />\n    `;
  }
  return out;
}

/** Floating glowing orbs for Epic+ */
function generateOrbs(cardId) {
  const positions = [
    [60, 170], [330, 130], [80, 430], [340, 400], [200, 90],
  ].slice(0, cardId - 1);
  const { theme } = CARDS[cardId];
  return positions.map(([cx, cy]) =>
    `<circle cx="${cx}" cy="${cy}" r="${8 + cardId * 2}" fill="${theme.glow}" opacity="${0.08 + cardId * 0.02}">
      <animate attributeName="opacity" values="${0.05};${0.15 + cardId * 0.02};${0.05}" dur="${2 + (cx % 3)}s" repeatCount="indefinite"/>
    </circle>`
  ).join("\n    ");
}

/** Sparkle stars for Legendary+ */
function generateSparkles(cardId) {
  const { theme } = CARDS[cardId];
  const positions = [
    [40, 110], [355, 95], [30, 480], [365, 470], [195, 75], [38, 295], [360, 290],
  ].slice(0, cardId + 1);
  return positions.map(([x, y], i) =>
    `<text x="${x}" y="${y}" font-size="14" text-anchor="middle" fill="${theme.star}" opacity="0.6">
      ✦
      <animate attributeName="opacity" values="0.2;0.8;0.2" dur="${1.5 + i * 0.4}s" repeatCount="indefinite"/>
    </text>`
  ).join("\n    ");
}

/** Rarity stars row */
function buildRarityStars(cardId, theme) {
  const count = cardId;
  const totalW = count * 16 - 2;
  const startX = 200 - totalW / 2;
  let out = "";
  for (let i = 0; i < count; i++) {
    out += `<text x="${startX + i * 16}" y="${378}" font-size="10" fill="${theme.star}" opacity="0.8">★</text>`;
  }
  return out;
}

/** Decorative corner marks */
function buildCornerAccents(theme) {
  const len = 16;
  const r = 24;
  const stroke = theme.accent;
  const op = 0.6;
  return `
  <!-- TL -->
  <path d="M ${r} 4 L 4 4 L 4 ${r}" fill="none" stroke="${stroke}" stroke-width="2" opacity="${op}" stroke-linecap="round"/>
  <!-- TR -->
  <path d="M ${400 - r} 4 L 396 4 L 396 ${r}" fill="none" stroke="${stroke}" stroke-width="2" opacity="${op}" stroke-linecap="round"/>
  <!-- BL -->
  <path d="M ${r} 556 L 4 556 L 4 ${560 - r}" fill="none" stroke="${stroke}" stroke-width="2" opacity="${op}" stroke-linecap="round"/>
  <!-- BR -->
  <path d="M ${400 - r} 556 L 396 556 L 396 ${560 - r}" fill="none" stroke="${stroke}" stroke-width="2" opacity="${op}" stroke-linecap="round"/>`;
}

module.exports = { generateCardSVG };
