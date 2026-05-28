/**
 * Pre-generate all 5 card SVG files to /public/images/
 * Run: node src/generate-svgs.js
 */
const fs   = require("fs");
const path = require("path");
const { generateCardSVG } = require("./svg-generator.js");

const OUT_DIR = path.join(__dirname, "../public/images");
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

console.log("🎴 Generating Pokemoon card SVGs...\n");

for (let id = 1; id <= 5; id++) {
  try {
    const svg  = generateCardSVG(id);
    const file = path.join(OUT_DIR, `${id}.svg`);
    fs.writeFileSync(file, svg, "utf8");
    const kb = (svg.length / 1024).toFixed(1);
    console.log(`  ✅ Card #${id} → images/${id}.svg  (${kb} KB)`);
  } catch (err) {
    console.error(`  ❌ Card #${id} failed:`, err.message);
  }
}

console.log("\n✅ All card SVGs generated in /public/images/");
