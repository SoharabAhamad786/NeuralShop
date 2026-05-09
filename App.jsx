import React, { useState, useEffect, useCallback } from "react";
import {
  USERS, PRODUCTS, INTERACTION_MATRIX,
  collaborativeFilteringRecommend,
  matrixFactorizationRecommend,
  nlpContentRecommend,
  hybridRecommend,
} from "./recommender";
import "./App.css";

// ── tiny helpers ──────────────────────────────────────────────────────────────

const CATEGORY_ICON = {
  Electronics: "⚡", Furniture: "🪑", Wearables: "⌚",
  Storage: "💾", Lighting: "💡", Wellness: "🌿", Accessories: "🎒",
};

const METHOD_META = {
  "Collaborative Filtering": { short: "CF",  color: "#6ee7b7", desc: "Based on users with similar taste" },
  "Matrix Factorization":    { short: "MF",  color: "#93c5fd", desc: "Latent factors via SVD-style decomposition" },
  "NLP Content":             { short: "NLP", color: "#fcd34d", desc: "Tag-similarity from product descriptions" },
  "Hybrid Model":            { short: "HYB", color: "#f9a8d4", desc: "Weighted ensemble of CF + MF + NLP" },
};

const MODES = [
  { key: "hybrid",  label: "Hybrid",                icon: "🔮" },
  { key: "cf",      label: "Collaborative",          icon: "👥" },
  { key: "mf",      label: "Matrix Factorization",   icon: "🧮" },
  { key: "nlp",     label: "Content / NLP",          icon: "📝" },
];

function stars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(5 - full - half);
}

// ── sub-components ────────────────────────────────────────────────────────────

function UserCard({ user, selected, onClick, ratingCount }) {
  return (
    <button className={`user-card ${selected ? "active" : ""}`} onClick={onClick}>
      <div className="avatar">{user.avatar}</div>
      <div className="user-info">
        <span className="user-name">{user.name}</span>
        <span className="user-meta">{ratingCount} ratings · {user.tier}</span>
      </div>
      {selected && <div className="active-dot" />}
    </button>
  );
}

function ScoreBar({ score, color }) {
  const pct = Math.min(100, Math.round(score * 100));
  return (
    <div className="score-bar-wrap">
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="score-pct">{pct}%</span>
    </div>
  );
}

function ProductCard({ rec, rank }) {
  const { product, score, method } = rec;
  const meta = METHOD_META[method] || METHOD_META["Hybrid Model"];
  return (
    <div className="product-card" style={{ "--rank-delay": `${rank * 60}ms` }}>
      <div className="card-rank">#{rank + 1}</div>
      <div className="card-header">
        <span className="cat-icon">{CATEGORY_ICON[product.category] || "📦"}</span>
        <span className="method-badge" style={{ background: meta.color + "22", color: meta.color, border: `1px solid ${meta.color}44` }}>
          {meta.short}
        </span>
      </div>
      <h3 className="card-title">{product.name}</h3>
      <p className="card-desc">{product.desc}</p>
      <div className="card-tags">
        {product.tags.map(t => <span key={t} className="tag">#{t}</span>)}
      </div>
      <div className="card-footer">
        <div className="price-rating">
          <span className="price">${product.price}</span>
          <span className="rating" title={`${product.rating}/5`}>{stars(product.rating)}</span>
        </div>
        <ScoreBar score={score} color={meta.color} />
        <span className="match-label">Match score</span>
      </div>
    </div>
  );
}

function InteractionHeatmap({ userId }) {
  const ratings = INTERACTION_MATRIX[userId] || {};
  return (
    <div className="heatmap">
      <h4 className="section-label">Interaction History</h4>
      <div className="heatmap-grid">
        {PRODUCTS.map(p => {
          const r = ratings[p.id] || 0;
          return (
            <div
              key={p.id}
              className="heatmap-cell"
              title={`${p.name}: ${r ? `${r}★` : "not rated"}`}
              style={{ opacity: r ? 0.2 + r * 0.16 : 0.08, background: r ? "#6ee7b7" : "#334155" }}
            >
              <span className="cell-label">{p.id.replace("p", "")}</span>
            </div>
          );
        })}
      </div>
      <div className="heatmap-legend">
        <span>Not rated</span>
        <div className="legend-bar" />
        <span>Loved (5★)</span>
      </div>
    </div>
  );
}

// ── main app ──────────────────────────────────────────────────────────────────

export default function App() {
  const [selectedUser, setSelectedUser] = useState(USERS[0]);
  const [mode, setMode]                 = useState("hybrid");
  const [recs, setRecs]                 = useState([]);
  const [loading, setLoading]           = useState(false);
  const [weights, setWeights]           = useState({ cf: 0.40, mf: 0.35, nlp: 0.25 });
  const [showWeights, setShowWeights]   = useState(false);

  const run = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      let result;
      if (mode === "cf")     result = collaborativeFilteringRecommend(selectedUser.id);
      else if (mode === "mf") result = matrixFactorizationRecommend(selectedUser.id);
      else if (mode === "nlp") result = nlpContentRecommend(selectedUser.id);
      else result = hybridRecommend(selectedUser.id, weights);
      setRecs(result);
      setLoading(false);
    }, 400);
  }, [selectedUser, mode, weights]);

  useEffect(() => { run(); }, [run]);

  const updateWeight = (key, val) => {
    const v = parseFloat(val);
    setWeights(prev => {
      const rest = 1 - v;
      const other = Object.keys(prev).filter(k => k !== key);
      const total = other.reduce((s, k) => s + prev[k], 0);
      const next = { ...prev, [key]: v };
      if (total > 0) {
        for (const k of other) next[k] = parseFloat(((prev[k] / total) * rest).toFixed(2));
      }
      return next;
    });
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">NeuralShop</span>
          <span className="logo-sub">AI Recommender Engine</span>
        </div>
        <div className="header-pills">
          <span className="pill green">● Live</span>
          <span className="pill">v2.4.1</span>
          <span className="pill">{USERS.length} users · {PRODUCTS.length} items</span>
        </div>
      </header>

      <main className="main">
        {/* ── Left Panel ── */}
        <aside className="sidebar">
          <h3 className="section-label">Select User</h3>
          <div className="user-list">
            {USERS.map(u => (
              <UserCard
                key={u.id}
                user={u}
                selected={u.id === selectedUser.id}
                ratingCount={Object.keys(INTERACTION_MATRIX[u.id] || {}).length}
                onClick={() => setSelectedUser(u)}
              />
            ))}
          </div>

          <InteractionHeatmap userId={selectedUser.id} />

          {/* Algorithm modes */}
          <h3 className="section-label" style={{ marginTop: 24 }}>Algorithm</h3>
          <div className="mode-list">
            {MODES.map(m => (
              <button key={m.key} className={`mode-btn ${mode === m.key ? "active" : ""}`} onClick={() => setMode(m.key)}>
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {/* Hybrid weights */}
          {mode === "hybrid" && (
            <div className="weights-section">
              <button className="weights-toggle" onClick={() => setShowWeights(v => !v)}>
                {showWeights ? "▲" : "▼"} Tune Weights
              </button>
              {showWeights && (
                <div className="weights-sliders">
                  {Object.entries(weights).map(([k, v]) => (
                    <label key={k} className="slider-label">
                      <span className="slider-key">{k.toUpperCase()}</span>
                      <input type="range" min="0.05" max="0.9" step="0.05" value={v}
                        onChange={e => updateWeight(k, e.target.value)} />
                      <span className="slider-val">{Math.round(v * 100)}%</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>

        {/* ── Right Panel ── */}
        <section className="results">
          <div className="results-header">
            <div>
              <h2 className="results-title">
                Recommendations for <span className="highlight">{selectedUser.name}</span>
              </h2>
              <p className="results-sub">
                {MODE_DESC[mode]}
              </p>
            </div>
            <button className="refresh-btn" onClick={run}>↻ Refresh</button>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner" />
              <span>Running model…</span>
            </div>
          ) : recs.length === 0 ? (
            <div className="empty">
              <span>🤷</span>
              <p>Not enough interaction data for this algorithm + user combination.<br />Try Hybrid or switch user.</p>
            </div>
          ) : (
            <div className="product-grid">
              {recs.map((rec, i) => <ProductCard key={rec.product.id} rec={rec} rank={i} />)}
            </div>
          )}

          {/* Method legend */}
          <div className="legend">
            {Object.entries(METHOD_META).map(([m, meta]) => (
              <div key={m} className="legend-item">
                <span className="legend-dot" style={{ background: meta.color }} />
                <span className="legend-name">{meta.short}</span>
                <span className="legend-desc">{meta.desc}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

const MODE_DESC = {
  hybrid:  "Weighted ensemble of Collaborative Filtering, Matrix Factorization, and NLP content similarity",
  cf:      "Collaborative Filtering — finds users with similar rating patterns and recommends what they liked",
  mf:      "Matrix Factorization — discovers latent preference factors via SGD-trained embeddings",
  nlp:     "Content-Based NLP — matches product tags to your taste profile using Jaccard similarity",
};
