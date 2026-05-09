// ─────────────────────────────────────────────
// DATA LAYER
// ─────────────────────────────────────────────

export const USERS = [
  { id: "u1", name: "Alex Chen", avatar: "AC", tier: "Premium" },
  { id: "u2", name: "Priya Nair", avatar: "PN", tier: "Standard" },
  { id: "u3", name: "Marcus Webb", avatar: "MW", tier: "Premium" },
  { id: "u4", name: "Yuki Tanaka", avatar: "YT", tier: "Gold" },
  { id: "u5", name: "Sara Osman", avatar: "SO", tier: "Standard" },
];

export const PRODUCTS = [
  { id: "p1",  name: "Noise Cancelling Headphones", category: "Electronics",  price: 299,  rating: 4.8, tags: ["audio", "wireless", "premium", "travel"], desc: "Studio-grade ANC with 40hr battery and foldable design" },
  { id: "p2",  name: "Mechanical Keyboard",         category: "Electronics",  price: 149,  rating: 4.6, tags: ["typing", "gaming", "rgb", "peripheral"], desc: "Hot-swappable switches with per-key RGB and aluminum frame" },
  { id: "p3",  name: "Ergonomic Office Chair",      category: "Furniture",    price: 489,  rating: 4.7, tags: ["comfort", "lumbar", "office", "sitting"], desc: "Mesh back with adjustable lumbar support and armrests" },
  { id: "p4",  name: "Ultrawide Monitor",           category: "Electronics",  price: 799,  rating: 4.9, tags: ["display", "gaming", "productivity", "wide"], desc: "34-inch curved IPS panel with 144Hz and USB-C hub" },
  { id: "p5",  name: "Standing Desk",               category: "Furniture",    price: 599,  rating: 4.5, tags: ["health", "office", "electric", "sitting"], desc: "Electric height-adjustable with memory presets and cable management" },
  { id: "p6",  name: "Wireless Mouse",              category: "Electronics",  price: 89,   rating: 4.4, tags: ["wireless", "peripheral", "ergonomic", "gaming"], desc: "Lightweight 60g design with 70hr battery and silent clicks" },
  { id: "p7",  name: "Smart Watch Series X",        category: "Wearables",    price: 399,  rating: 4.7, tags: ["health", "fitness", "wireless", "premium"], desc: "Always-on AMOLED with ECG, SpO2 and 7-day battery" },
  { id: "p8",  name: "Portable SSD 2TB",            category: "Storage",      price: 179,  rating: 4.8, tags: ["storage", "portable", "fast", "backup"], desc: "USB-C SSD with 2000MB/s read and ruggedized shell" },
  { id: "p9",  name: "Webcam 4K Pro",               category: "Electronics",  price: 199,  rating: 4.5, tags: ["streaming", "video", "productivity", "rgb"], desc: "Sony sensor with auto-framing and studio lighting correction" },
  { id: "p10", name: "Desk Lamp LED Smart",         category: "Lighting",     price: 79,   rating: 4.3, tags: ["lighting", "office", "smart", "health"], desc: "Circadian rhythm modes with wireless charging base" },
  { id: "p11", name: "USB-C Hub 12-in-1",           category: "Electronics",  price: 69,   rating: 4.6, tags: ["connectivity", "peripheral", "travel", "portable"], desc: "Triple display output with 100W PD and SD card slots" },
  { id: "p12", name: "Laptop Backpack",             category: "Accessories",  price: 119,  rating: 4.4, tags: ["travel", "portable", "storage", "daily"], desc: "Water-resistant with hidden anti-theft pocket and USB-A port" },
  { id: "p13", name: "Noise Machine Sleep",         category: "Wellness",     price: 49,   rating: 4.2, tags: ["sleep", "health", "audio", "relaxation"], desc: "30 scientifically-proven soundscapes with auto-off timer" },
  { id: "p14", name: "Air Purifier HEPA",           category: "Wellness",     price: 249,  rating: 4.6, tags: ["health", "air", "smart", "home"], desc: "True HEPA with activated carbon and real-time AQI display" },
  { id: "p15", name: "Wireless Charger Pad 3-in-1", category: "Electronics",  price: 59,   rating: 4.3, tags: ["wireless", "charging", "premium", "desk"], desc: "Simultaneous phone, watch, and earbud charging" },
];

// ─────────────────────────────────────────────
// USER–ITEM INTERACTION MATRIX  (1–5 ratings)
// ─────────────────────────────────────────────

export const INTERACTION_MATRIX = {
  u1: { p1: 5, p2: 4, p4: 5, p6: 3, p8: 4, p11: 4, p15: 2 },
  u2: { p3: 5, p5: 4, p7: 5, p10: 4, p13: 3, p14: 5 },
  u3: { p1: 4, p2: 5, p4: 4, p6: 5, p9: 5, p11: 3, p15: 4 },
  u4: { p7: 4, p8: 3, p12: 5, p13: 4, p14: 3, p15: 5 },
  u5: { p3: 4, p5: 5, p10: 5, p13: 5, p14: 4 },
};

// ─────────────────────────────────────────────
// COLLABORATIVE FILTERING (Cosine Similarity)
// ─────────────────────────────────────────────

function cosineSimilarity(vecA, vecB, allItems) {
  let dot = 0, normA = 0, normB = 0;
  for (const item of allItems) {
    const a = vecA[item] || 0;
    const b = vecB[item] || 0;
    dot   += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function collaborativeFilteringRecommend(userId, topN = 5) {
  const allItems = PRODUCTS.map(p => p.id);
  const targetRatings = INTERACTION_MATRIX[userId] || {};

  // Compute similarity with every other user
  const similarities = USERS
    .filter(u => u.id !== userId)
    .map(u => ({
      userId: u.id,
      sim: cosineSimilarity(targetRatings, INTERACTION_MATRIX[u.id] || {}, allItems),
    }))
    .filter(s => s.sim > 0)
    .sort((a, b) => b.sim - a.sim);

  // Weighted sum of unseen items
  const scores = {};
  for (const { userId: nId, sim } of similarities) {
    for (const [item, rating] of Object.entries(INTERACTION_MATRIX[nId] || {})) {
      if (!targetRatings[item]) {
        scores[item] = (scores[item] || 0) + sim * rating;
      }
    }
  }

  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([id, score]) => ({ product: PRODUCTS.find(p => p.id === id), score, method: "Collaborative Filtering" }))
    .filter(r => r.product);
}

// ─────────────────────────────────────────────
// MATRIX FACTORIZATION  (simplified SVD-style)
// ─────────────────────────────────────────────

function initMatrix(rows, cols, scale = 0.1) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (Math.random() - 0.5) * scale)
  );
}

export function matrixFactorizationRecommend(userId, { factors = 5, iterations = 50, lr = 0.01, reg = 0.02 } = {}) {
  const userIds  = USERS.map(u => u.id);
  const itemIds  = PRODUCTS.map(p => p.id);
  const uIdx     = Object.fromEntries(userIds.map((id, i) => [id, i]));
  const iIdx     = Object.fromEntries(itemIds.map((id, i) => [id, i]));

  const P = initMatrix(userIds.length, factors);
  const Q = initMatrix(itemIds.length, factors);

  // SGD training
  for (let iter = 0; iter < iterations; iter++) {
    for (const [uid, ratings] of Object.entries(INTERACTION_MATRIX)) {
      for (const [iid, rating] of Object.entries(ratings)) {
        const u = uIdx[uid], i = iIdx[iid];
        if (u === undefined || i === undefined) continue;
        const pred  = P[u].reduce((s, v, k) => s + v * Q[i][k], 0);
        const err   = rating - pred;
        for (let k = 0; k < factors; k++) {
          const pu = P[u][k], qi = Q[i][k];
          P[u][k] += lr * (err * qi - reg * pu);
          Q[i][k] += lr * (err * pu - reg * qi);
        }
      }
    }
  }

  const ui = uIdx[userId];
  if (ui === undefined) return [];

  const targetRatings = INTERACTION_MATRIX[userId] || {};
  return itemIds
    .map((iid, i) => ({ iid, score: P[ui].reduce((s, v, k) => s + v * Q[i][k], 0) }))
    .filter(({ iid }) => !targetRatings[iid])
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ iid, score }) => ({
      product: PRODUCTS.find(p => p.id === iid),
      score: Math.max(0, score),
      method: "Matrix Factorization",
    }))
    .filter(r => r.product);
}

// ─────────────────────────────────────────────
// NLP TAG SIMILARITY  (TF-IDF-style Jaccard)
// ─────────────────────────────────────────────

function tagSimilarity(tagsA, tagsB) {
  const setA = new Set(tagsA), setB = new Set(tagsB);
  const intersection = [...setA].filter(t => setB.has(t)).length;
  const union = new Set([...tagsA, ...tagsB]).size;
  return union === 0 ? 0 : intersection / union;
}

export function nlpContentRecommend(userId, topN = 5) {
  const targetRatings = INTERACTION_MATRIX[userId] || {};
  const likedProducts = PRODUCTS.filter(p => (targetRatings[p.id] || 0) >= 4);
  if (likedProducts.length === 0) return [];

  const likedTags = likedProducts.flatMap(p => p.tags);
  const unseenProducts = PRODUCTS.filter(p => !targetRatings[p.id]);

  return unseenProducts
    .map(p => ({ product: p, score: tagSimilarity(likedTags, p.tags), method: "NLP Content" }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

// ─────────────────────────────────────────────
// HYBRID MODEL  (weighted ensemble)
// ─────────────────────────────────────────────

export function hybridRecommend(userId, weights = { cf: 0.4, mf: 0.35, nlp: 0.25 }) {
  const cf  = collaborativeFilteringRecommend(userId, 10);
  const mf  = matrixFactorizationRecommend(userId);
  const nlp = nlpContentRecommend(userId, 10);

  const scoreMap = {};

  const normalize = (arr) => {
    const max = Math.max(...arr.map(r => r.score), 1);
    return arr.map(r => ({ ...r, score: r.score / max }));
  };

  for (const r of normalize(cf))  scoreMap[r.product.id] = (scoreMap[r.product.id] || 0) + weights.cf  * r.score;
  for (const r of normalize(mf))  scoreMap[r.product.id] = (scoreMap[r.product.id] || 0) + weights.mf  * r.score;
  for (const r of normalize(nlp)) scoreMap[r.product.id] = (scoreMap[r.product.id] || 0) + weights.nlp * r.score;

  return Object.entries(scoreMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, score]) => ({
      product: PRODUCTS.find(p => p.id === id),
      score,
      method: "Hybrid Model",
    }))
    .filter(r => r.product);
}
