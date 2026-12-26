const cloud = require("wx-server-sdk");
const { FIGURE_RECENT_COLLECTION, FIGURE_HEAT_COLLECTION } = require("./constants");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const RECENT_LIMIT = 5;
const HEAT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const HEAT_MIN_TOTAL = 20;
const HEAT_MIN_COUNT = 5;
const HEAT_MIN_SHARE = 0.12;

function normalizeFigureName(name) {
  return String(name || "").replace(/\s+/g, "").trim().slice(0, 24);
}

function recentDocId(openid, kind) {
  return `${openid}_${kind}`;
}

function emptyDiversity(openid, kind) {
  return {
    openid: openid || "",
    kind: kind || "",
    recentNames: [],
    lastName: "",
    hotNames: [],
  };
}

function hotNamesFromHeat(heat) {
  const total = Math.max(0, Number(heat?.total) || 0);
  const counts = heat?.counts && typeof heat.counts === "object" ? heat.counts : {};
  if (total < HEAT_MIN_TOTAL) return [];

  return Object.keys(counts)
    .map((name) => ({ name: normalizeFigureName(name), count: Math.max(0, Number(counts[name]) || 0) }))
    .filter((item) => item.name && item.count >= HEAT_MIN_COUNT && item.count / total >= HEAT_MIN_SHARE)
    .sort((a, b) => b.count - a.count)
    .map((item) => item.name);
}

async function loadFigureDiversity(openid, kind) {
  if (!openid || !kind) return emptyDiversity(openid, kind);

  const db = cloud.database();
  const diversity = emptyDiversity(openid, kind);

  try {
    const recentRes = await db.collection(FIGURE_RECENT_COLLECTION).doc(recentDocId(openid, kind)).get();
    const names = Array.isArray(recentRes.data?.names) ? recentRes.data.names : [];
    diversity.recentNames = names.map(normalizeFigureName).filter(Boolean).slice(0, RECENT_LIMIT);
    diversity.lastName = diversity.recentNames[0] || "";
  } catch (err) {
    // 集合或文档尚不存在时，不影响生成
  }

  try {
    const heatRes = await db.collection(FIGURE_HEAT_COLLECTION).doc(kind).get();
    const heat = heatRes.data || {};
    const windowStart = heat.windowStart ? new Date(heat.windowStart).getTime() : 0;
    if (windowStart && Date.now() - windowStart <= HEAT_WINDOW_MS) {
      diversity.hotNames = hotNamesFromHeat(heat);
    }
  } catch (err) {
    // 热度集合尚不存在时，不影响生成
  }

  return diversity;
}

async function recordFigureMatch(openid, kind, name) {
  const figureName = normalizeFigureName(name);
  if (!openid || !kind || !figureName) return;

  const db = cloud.database();

  try {
    const docId = recentDocId(openid, kind);
    let prev = [];
    try {
      const recentRes = await db.collection(FIGURE_RECENT_COLLECTION).doc(docId).get();
      prev = Array.isArray(recentRes.data?.names) ? recentRes.data.names : [];
    } catch (err) {
      prev = [];
    }
    const names = [figureName, ...prev.map(normalizeFigureName).filter((item) => item && item !== figureName)].slice(
      0,
      RECENT_LIMIT
    );
    await db.collection(FIGURE_RECENT_COLLECTION).doc(docId).set({
      data: {
        openid,
        kind,
        names,
        updatedAt: db.serverDate(),
      },
    });
  } catch (err) {
    console.error("recordFigureMatch recent failed", err);
  }

  try {
    let heat = { counts: {}, total: 0, windowStart: Date.now() };
    try {
      const heatRes = await db.collection(FIGURE_HEAT_COLLECTION).doc(kind).get();
      heat = heatRes.data || heat;
    } catch (err) {
      heat = { counts: {}, total: 0, windowStart: Date.now() };
    }

    const windowStart = heat.windowStart ? new Date(heat.windowStart).getTime() : 0;
    const expired = !windowStart || Date.now() - windowStart > HEAT_WINDOW_MS;
    const counts = expired || !heat.counts || typeof heat.counts !== "object" ? {} : { ...heat.counts };
    const total = expired ? 0 : Math.max(0, Number(heat.total) || 0);

    counts[figureName] = Math.max(0, Number(counts[figureName]) || 0) + 1;

    await db.collection(FIGURE_HEAT_COLLECTION).doc(kind).set({
      data: {
        kind,
        counts,
        total: total + 1,
        windowStart: expired ? db.serverDate() : heat.windowStart,
        updatedAt: db.serverDate(),
      },
    });
  } catch (err) {
    console.error("recordFigureMatch heat failed", err);
  }
}

module.exports = {
  loadFigureDiversity,
  recordFigureMatch,
  normalizeFigureName,
};
