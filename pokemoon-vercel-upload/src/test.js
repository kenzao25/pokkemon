/**
 * Quick test — validates metadata + SVG generation for all 5 cards
 * Run: node src/test.js
 */
const { buildMetadata, CARDS } = require("./cards.js");
const { generateCardSVG }      = require("./svg-generator.js");

console.log("🧪 Running Pokemoon Metadata Tests...\n");

let pass = 0, fail = 0;

function check(label, condition, detail = "") {
  if (condition) {
    console.log(`  ✅ ${label}`);
    pass++;
  } else {
    console.log(`  ❌ ${label}${detail ? " — " + detail : ""}`);
    fail++;
  }
}

for (let id = 1; id <= 5; id++) {
  console.log(`── Card #${id} (${CARDS[id].rarity}) ──`);

  // Metadata
  const meta = buildMetadata(id);
  check("Has name",        !!meta?.name);
  check("Has description", !!meta?.description);
  check("Has image URL",   meta?.image?.startsWith("http"));
  check("Has attributes",  Array.isArray(meta?.attributes) && meta.attributes.length >= 5);
  check("Has properties",  !!meta?.properties?.rarity);
  check("background_color is 6-char hex", /^[0-9a-f]{6}$/i.test(meta?.background_color || ""));
  check("Attributes has Boost trait",
    meta?.attributes?.some(a => a.trait_type === "Boost"));

  // SVG
  try {
    const svg = generateCardSVG(id);
    check("SVG generated",      typeof svg === "string" && svg.length > 500);
    check("SVG has <svg> tag",  svg.includes("<svg"));
    check("SVG has card name",  svg.includes(CARDS[id].name));
    check("SVG has boost value",svg.includes(CARDS[id].boost));
    check("SVG size OK",        svg.length < 50_000,
      `actual: ${(svg.length/1024).toFixed(1)} KB`);
  } catch (e) {
    check("SVG generated", false, e.message);
  }

  console.log();
}

// Invalid ID
const bad = buildMetadata(99);
check("Invalid ID returns null", bad === null);
console.log();

console.log(`─────────────────────────────`);
console.log(`✅ Passed: ${pass}   ❌ Failed: ${fail}`);
if (fail === 0) console.log("🎉 All tests passed!\n");
else process.exit(1);
