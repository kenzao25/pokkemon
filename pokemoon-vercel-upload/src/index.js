/**
 * Pokemoon NFT Metadata Server
 * ─────────────────────────────
 * Compatible: Vercel Serverless | Railway | Docker | Local
 *
 * GET /metadata/:id        → ERC-1155 metadata JSON
 * GET /metadata/:id.json   → same (alias)
 * GET /images/:id.svg      → card SVG image
 * GET /cards/:id           → HTML card detail page
 * GET /collection          → full collection JSON
 * GET /health              → health check
 */
const express   = require("express");
const cors      = require("cors");
const helmet    = require("helmet");
const rateLimit = require("express-rate-limit");
const path      = require("path");
const fs        = require("fs");

const { buildMetadata, CARDS } = require("./cards.js");
const { generateCardSVG }      = require("./svg-generator.js");

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Security & middleware ─────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: "*" }));
app.use(express.json());

app.use(rateLimit({
  windowMs: 60_000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests." },
}));

// Static files — pre-generated SVGs
const PUBLIC_DIR = path.join(__dirname, "../public");
app.use(express.static(PUBLIC_DIR));

// ── Helpers ───────────────────────────────────────────────────────
const BASE_URL = () => process.env.BASE_URL || `http://localhost:${PORT}`;

function respondSVG(res, id) {
  const staticPath = path.join(PUBLIC_DIR, "images", `${id}.svg`);

  if (fs.existsSync(staticPath)) {
    res.setHeader("Content-Type",  "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return res.sendFile(staticPath);
  }

  // Fallback: generate on-the-fly
  try {
    const svg = generateCardSVG(id);
    res.setHeader("Content-Type",  "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(svg);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

// ── Routes ────────────────────────────────────────────────────────

/** GET / — API info */
app.get("/", (_req, res) => {
  const base = BASE_URL();
  res.json({
    name:    "Pokemoon NFT Metadata Server",
    version: "1.0.0",
    chain:   "Base (EVM)",
    endpoints: {
      health:     `${base}/health`,
      collection: `${base}/collection`,
      metadata:   `${base}/metadata/{1-5}`,
      image:      `${base}/images/{1-5}.svg`,
      card_page:  `${base}/cards/{1-5}`,
    },
    cards: Object.values(CARDS).map((c) => ({
      id: c.id, name: c.name, rarity: c.rarity, boost: c.boost,
    })),
  });
});

/** GET /health */
app.get("/health", (_req, res) => {
  res.json({
    status:    "ok",
    service:   "pokemoon-metadata-server",
    version:   "1.0.0",
    cards:     Object.keys(CARDS).length,
    uptime:    Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

/** GET /collection */
app.get("/collection", (_req, res) => {
  const base = BASE_URL();
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
  res.json({
    name: "Pokemoon Cards",
    description: "NFT Cards for the Pokemoon Card Farming Game on Base Chain. Each card provides a farming boost multiplier.",
    image: `${base}/images/5.svg`,
    external_link: "https://pokemoon.game",
    seller_fee_basis_points: 0,
    fee_recipient: "0x0000000000000000000000000000000000000000",
    cards: Object.values(CARDS).map((c) => ({
      id:        c.id,
      name:      c.name,
      rarity:    c.rarity,
      boost:     c.boost,
      price:     c.price,
      maxSupply: c.maxSupply,
      image:     `${base}/images/${c.id}.svg`,
      metadata:  `${base}/metadata/${c.id}`,
    })),
  });
});

/** GET /metadata/:id  or  /metadata/:id.json */
app.get("/metadata/:id(.+)", (req, res) => {
  const rawId = req.params.id.replace(/\.json$/i, "");
  const id    = parseInt(rawId, 10);

  if (isNaN(id) || id < 1 || id > 5) {
    return res.status(404).json({
      error:    "Card not found",
      validIds: [1, 2, 3, 4, 5],
      hint:     "Valid card IDs are 1 (Common) through 5 (Mythic)",
    });
  }

  const meta = buildMetadata(id);
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
  res.json(meta);
});

/** GET /images/:id.svg */
app.get("/images/:id.svg", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || id < 1 || id > 5) {
    return res.status(404).json({ error: "Card image not found" });
  }
  respondSVG(res, id);
});

/** GET /cards/:id — HTML page */
app.get("/cards/:id", (req, res) => {
  const id   = parseInt(req.params.id, 10);
  const card = CARDS[id];
  if (!card) return res.status(404).send("<h1>Card not found</h1>");

  const base = BASE_URL();
  res.setHeader("Content-Type",  "text/html");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${card.name} — Pokemoon Cards</title>
  <meta property="og:title"       content="${card.name}">
  <meta property="og:description" content="${card.description}">
  <meta property="og:image"       content="${base}/images/${id}.svg">
  <meta property="og:type"        content="website">
  <meta name="twitter:card"       content="summary_large_image">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #030712; color: #f9fafb; font-family: system-ui, sans-serif;
           min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
    .container { max-width: 840px; width: 100%; display: flex; gap: 40px; flex-wrap: wrap; align-items: flex-start; }
    .card-img  { width: 280px; flex-shrink: 0; border-radius: 16px; overflow: hidden;
                 box-shadow: 0 0 60px ${card.theme.glow}44; }
    .card-img img { width: 100%; display: block; }
    .info      { flex: 1; min-width: 260px; }
    .badge     { display: inline-block; background: ${card.theme.accent}33;
                 border: 1px solid ${card.theme.accent}99; color: ${card.theme.glow};
                 padding: 4px 14px; border-radius: 99px; font-size: 12px;
                 font-weight: 700; letter-spacing: 1px; margin-bottom: 12px; }
    h1         { font-size: 28px; font-weight: 900; color: ${card.theme.star}; margin-bottom: 8px; }
    .desc      { color: #9ca3af; line-height: 1.6; margin-bottom: 24px; font-size: 14px; }
    .stats     { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 24px; }
    .stat      { background: ${card.theme.bg1}; border: 1px solid ${card.theme.accent}33;
                 border-radius: 12px; padding: 12px 16px; }
    .stat-label{ font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 2px; }
    .stat-value{ font-size: 20px; font-weight: 900; color: ${card.theme.star}; }
    .attrs     { display: flex; flex-wrap: wrap; gap: 8px; }
    .attr      { background: #111827; border: 1px solid #1f2937; border-radius: 8px; padding: 6px 12px; font-size: 12px; }
    .attr-type { color: ${card.theme.glow}; font-size: 10px; text-transform: uppercase; }
    .attr-val  { color: #f9fafb; font-weight: 700; }
    .links     { margin-top: 24px; display: flex; gap: 12px; flex-wrap: wrap; }
    .btn       { padding: 10px 22px; border-radius: 10px; font-weight: 700; font-size: 14px;
                 text-decoration: none; background: ${card.theme.accent}; color: #fff; display: inline-block; }
    .btn-ghost { background: transparent; border: 1px solid ${card.theme.accent}99; color: ${card.theme.glow}; }
    .brand     { margin-top: 32px; padding-top: 20px; border-top: 1px solid #1f2937;
                 color: #374151; font-size: 13px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card-img">
      <img src="${base}/images/${id}.svg" alt="${card.name}" />
    </div>
    <div class="info">
      <div class="badge">🌙 POKEMOON • TIER ${id}</div>
      <h1>${card.name}</h1>
      <p class="desc">${card.description}<br><br><em style="color:#6b7280">${card.flavor}</em></p>
      <div class="stats">
        <div class="stat"><div class="stat-label">Boost</div>      <div class="stat-value">${card.boost}</div></div>
        <div class="stat"><div class="stat-label">Base APR</div>   <div class="stat-value">${card.apr}</div></div>
        <div class="stat"><div class="stat-label">Price</div>      <div class="stat-value">${card.price}</div></div>
        <div class="stat"><div class="stat-label">Max Supply</div> <div class="stat-value">${card.maxSupply}</div></div>
      </div>
      <div class="attrs">
        ${card.attributes.map(a => `
        <div class="attr">
          <div class="attr-type">${a.trait_type}</div>
          <div class="attr-val">${a.value}</div>
        </div>`).join("")}
      </div>
      <div class="links">
        <a href="${base}/metadata/${id}"  class="btn">📄 Metadata JSON</a>
        <a href="${base}/images/${id}.svg" class="btn btn-ghost">🖼️ SVG Image</a>
        <a href="${base}/collection"       class="btn btn-ghost">🎴 Collection</a>
      </div>
      <div class="brand">POKEMOON • Base Chain • ERC-1155 • #${id}</div>
    </div>
  </div>
</body>
</html>`);
});

// 404
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// ── Start (non-Vercel only) ───────────────────────────────────────
// Vercel manages its own HTTP server; skip listen() in that env.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n🌙 Pokemoon Metadata Server`);
    console.log(`   → http://localhost:${PORT}`);
    console.log(`   → /metadata/1   – Common card JSON`);
    console.log(`   → /images/1.svg – Card image\n`);
  });
}

// Export for Vercel serverless
module.exports = app;
