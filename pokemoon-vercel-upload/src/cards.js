/**
 * Master card definitions for Pokemoon NFT Cards
 * Token IDs 1-5 (ERC-1155)
 */

const BASE_URL = process.env.BASE_URL || "https://api.pokemoon.game";

const CARDS = {
  1: {
    id: 1,
    name: "Common Moon Card",
    rarity: "Common",
    boost: "1.0x",
    boostValue: 1.0,
    apr: "100%",
    price: "100 PMN",
    maxSupply: "Unlimited",
    description:
      "The most basic card in the Pokemoon universe. Every great trainer starts here. Stake PMN tokens to earn passive rewards with a base 1x farming boost.",
    flavor: "\"Even the humblest card holds the seed of greatness.\"",
    symbol: "☽",
    // Visual theme
    theme: {
      bg1: "#1f2937",
      bg2: "#111827",
      accent: "#6b7280",
      glow: "#9ca3af",
      star: "#d1d5db",
      rarity_color: "#9ca3af",
    },
    attributes: [
      { trait_type: "Rarity",     value: "Common" },
      { trait_type: "Boost",      value: "1.0x" },
      { trait_type: "Base APR",   value: "100%" },
      { trait_type: "Price",      value: "100 PMN" },
      { trait_type: "Max Supply", value: "Unlimited" },
      { trait_type: "Tier",       value: 1 },
      { trait_type: "Chain",      value: "Base" },
    ],
  },

  2: {
    id: 2,
    name: "Rare Moon Card",
    rarity: "Rare",
    boost: "1.5x",
    boostValue: 1.5,
    apr: "150%",
    price: "300 PMN",
    maxSupply: "50,000",
    description:
      "A rare card that shimmers with celestial energy. Boosted farming rewards make this a must-have for serious PMN farmers.",
    flavor: "\"Rarity breeds power — and power breeds wealth.\"",
    symbol: "🌙",
    theme: {
      bg1: "#1e3a5f",
      bg2: "#0f172a",
      accent: "#3b82f6",
      glow: "#60a5fa",
      star: "#93c5fd",
      rarity_color: "#3b82f6",
    },
    attributes: [
      { trait_type: "Rarity",     value: "Rare" },
      { trait_type: "Boost",      value: "1.5x" },
      { trait_type: "Base APR",   value: "150%" },
      { trait_type: "Price",      value: "300 PMN" },
      { trait_type: "Max Supply", value: "50000" },
      { trait_type: "Tier",       value: 2 },
      { trait_type: "Chain",      value: "Base" },
    ],
  },

  3: {
    id: 3,
    name: "Epic Moon Card",
    rarity: "Epic",
    boost: "2.5x",
    boostValue: 2.5,
    apr: "250%",
    price: "800 PMN",
    maxSupply: "10,000",
    description:
      "An epic card pulsing with violet moonfire. Coveted by veteran trainers for its powerful 2.5x farming multiplier.",
    flavor: "\"The moon does not apologize for its light.\"",
    symbol: "🔮",
    theme: {
      bg1: "#3b0764",
      bg2: "#1e0032",
      accent: "#a855f7",
      glow: "#c084fc",
      star: "#e9d5ff",
      rarity_color: "#a855f7",
    },
    attributes: [
      { trait_type: "Rarity",     value: "Epic" },
      { trait_type: "Boost",      value: "2.5x" },
      { trait_type: "Base APR",   value: "250%" },
      { trait_type: "Price",      value: "800 PMN" },
      { trait_type: "Max Supply", value: "10000" },
      { trait_type: "Tier",       value: 3 },
      { trait_type: "Chain",      value: "Base" },
    ],
  },

  4: {
    id: 4,
    name: "Legendary Moon Card",
    rarity: "Legendary",
    boost: "5.0x",
    boostValue: 5.0,
    apr: "500%",
    price: "2,000 PMN",
    maxSupply: "2,000",
    description:
      "A legendary golden card — only 2,000 will ever exist. Holders command a 5x farming multiplier and legendary status in the Pokemoon universe.",
    flavor: "\"Legends are not born. They are forged in moonlight.\"",
    symbol: "⭐",
    theme: {
      bg1: "#451a03",
      bg2: "#1c0900",
      accent: "#f59e0b",
      glow: "#fbbf24",
      star: "#fde68a",
      rarity_color: "#f59e0b",
    },
    attributes: [
      { trait_type: "Rarity",     value: "Legendary" },
      { trait_type: "Boost",      value: "5.0x" },
      { trait_type: "Base APR",   value: "500%" },
      { trait_type: "Price",      value: "2000 PMN" },
      { trait_type: "Max Supply", value: "2000" },
      { trait_type: "Tier",       value: 4 },
      { trait_type: "Chain",      value: "Base" },
    ],
  },

  5: {
    id: 5,
    name: "Mythic Moon Card",
    rarity: "Mythic",
    boost: "10.0x",
    boostValue: 10.0,
    apr: "1000%",
    price: "5,000 PMN",
    maxSupply: "200",
    description:
      "The rarest card in existence. Only 200 Mythic Moon Cards will ever be minted. Holders achieve a godlike 10x farming multiplier — the pinnacle of Pokemoon power.",
    flavor: "\"200 chosen. The rest can only dream.\"",
    symbol: "🌟",
    theme: {
      bg1: "#4c0519",
      bg2: "#1f0008",
      accent: "#ec4899",
      glow: "#f472b6",
      star: "#fbcfe8",
      rarity_color: "#ec4899",
    },
    attributes: [
      { trait_type: "Rarity",     value: "Mythic" },
      { trait_type: "Boost",      value: "10.0x" },
      { trait_type: "Base APR",   value: "1000%" },
      { trait_type: "Price",      value: "5000 PMN" },
      { trait_type: "Max Supply", value: "200" },
      { trait_type: "Tier",       value: 5 },
      { trait_type: "Chain",      value: "Base" },
    ],
  },
};

/**
 * Build full ERC-1155 metadata JSON for a given card ID
 */
function buildMetadata(cardId) {
  const card = CARDS[cardId];
  if (!card) return null;

  return {
    name:        card.name,
    description: `${card.description}\n\n${card.flavor}`,
    image:       `${BASE_URL}/images/${cardId}.svg`,
    external_url:`${BASE_URL}/cards/${cardId}`,
    background_color: card.theme.bg2.replace("#", ""),
    attributes:  card.attributes,
    // EIP-1155 extra fields
    decimals:    0,
    properties: {
      rarity:     card.rarity,
      boost:      card.boost,
      apr:        card.apr,
      price:      card.price,
      max_supply: card.maxSupply,
      chain:      "Base",
      contract_standard: "ERC-1155",
    },
  };
}

module.exports = { CARDS, buildMetadata };
