const { filterOutput } = require("./contentFilter");

const FIGURE_MATCH_SYSTEM_APPEND = `【知音匹配·输出协议】
本篇须一次性完成两部分，且严格分阶段：
1）先撰写完整传记正文 biography：只依据用户素材与文风要求，不得参考、不得提及即将匹配的历史人物或武侠角色。
2）传记写完后，再撰写 figureMatch：仅根据 user prompt 末尾「原始素材/素材」中的事实选择一位呼应人物。

figureMatch 与 biography 的隔离（硬性）：
- 匹配依据只能是用户提供的原始素材（时间轴节点、访谈、表单等），不得依据 biography 的文风、修辞、标题、意象或「像哪位作家」来选人。
- 即使 biography 写成家传、史传、小品或哲思体，也不得因此选用对应文体代表作家；不得因正文语气像某古人就选该古人。
- reasons 每条须能在原始素材中找到对应事实；禁止引用 biography 中的文学化描写作为匹配理由。

输出必须是合法 JSON，且仅包含两个顶层键：biography、figureMatch。
biography 为纯文本传记正文（格式与常规要求一致，禁止在 biography 内出现 figureMatch 或 JSON）。
figureMatch 须含：kind、name、alias（可空字符串）、era、tagline、reasons（3条字符串数组）、story、bridge、matchScore、disclaimer。

figureMatch 硬性规则：
- reasons 必须 3 条，每条须指向原始素材中的具体事实（职业、经历、时代处境、性格作为等），禁止空泛「都很努力」。
- story 150–250 字，原创概括，禁止大段抄录史书或金庸原文。
- bridge 80–120 字，写主人公与该人物的气质呼应，禁止写「您就是某某转世」。
- 禁止匹配汉奸、奸臣、以暴虐著称者；禁止戏谑用户人生悲剧。
- **禁止**匹配文风模板代表作家（归有光、司马迁、袁宏道、张岱、韩愈、柳宗元等），即使 biography 写成其文体；须从素材事实另选他人。
- 语气尊重、温厚、有趣味，非学术鉴定、非心理测试。`;

const HISTORICAL_STYLE_AUTHOR_BLOCKLIST = [
  "归有光",
  "司马迁",
  "袁宏道",
  "张岱",
  "韩愈",
  "柳宗元",
];

const HISTORICAL_USER_APPEND_BASE = `【本篇须附带·史海知音】
传记写完后，从真实历史人物中选 1 位与主人公人生事实最相近者（全朝代自选）。
figureMatch.kind 固定为 "historical"。
disclaimer 固定为：「此为 AI 基于您提供素材生成的趣味文化呼应，不代表历史评价或人格测试。」

匹配依据（仅原始素材，硬性）：
- 优先看：职业/技艺、谋生方式、时代处境（务工、从军、务农、行商、匠作、读书入仕等）、人生转折与性格作为。
- **绝对禁止**匹配：归有光、司马迁、袁宏道、张岱、韩愈、柳宗元（文风模板作者，非用户人生事实）；不得因 biography 文体像某作家就选该作家。
- 普通人务工、进厂、手艺、回乡谋生：优先匹配有相近处境的工匠、布衣、小吏、务实人物，而非散文家、史学家。
- 素材仅平淡提及父母/家庭、无专门追忆线：不得仅因「有父母、有孩子」就选文学家型人物。`;

function getHistoricalStyleAuthorBlockHint(classicalPick) {
  const names = HISTORICAL_STYLE_AUTHOR_BLOCKLIST.join("、");
  let extra = "";
  if (classicalPick?.main === "zhenchuan") {
    extra = "\n- 本篇 biography 为震川家史体，但 figureMatch 禁止选归有光；须从素材事实另选他人。";
  } else if (classicalPick?.main === "taishigong") {
    extra = "\n- 本篇 biography 为太史公史传体，但 figureMatch 禁止选司马迁；须从素材事实另选他人。";
  } else if (classicalPick?.main === "wanming") {
    extra = "\n- 本篇 biography 为晚明小品体，但 figureMatch 禁止选袁宏道、张岱；须从素材事实另选他人。";
  } else if (classicalPick?.main === "tangsong") {
    extra = "\n- 本篇 biography 为唐宋哲思体，但 figureMatch 禁止选韩愈、柳宗元；须从素材事实另选他人。";
  }
  return `【史海知音·文风作者禁选】
禁止匹配以下人物（本篇文风模板代表，非用户人生事实）：${names}。${extra}`;
}

const HISTORICAL_POOL = [
  { name: "鲁班", era: "春秋", note: "以巧艺立身", tags: ["craft"] },
  { name: "马钧", era: "三国", note: "工巧发明", tags: ["craft"] },
  { name: "李春", era: "隋代", note: "营造桥梁", tags: ["craft"] },
  { name: "宇文恺", era: "隋代", note: "规划营造", tags: ["craft"] },
  { name: "毕昇", era: "宋代", note: "活字工艺", tags: ["craft"] },
  { name: "蔡伦", era: "东汉", note: "改进造纸", tags: ["craft"] },
  { name: "黄道婆", era: "元代", note: "纺织革新", tags: ["craft", "textile"] },
  { name: "宋应星", era: "明代", note: "记录百工", tags: ["craft"] },
  { name: "张衡", era: "东汉", note: "器械与观测", tags: ["craft", "study"] },
  { name: "沈括", era: "宋代", note: "格物实务", tags: ["craft", "study"] },
  { name: "张骞", era: "汉代", note: "远行求索", tags: ["travel"] },
  { name: "班超", era: "东汉", note: "远行任事", tags: ["travel"] },
  { name: "玄奘", era: "唐代", note: "西行求法", tags: ["travel", "study"] },
  { name: "郑和", era: "明代", note: "远航任事", tags: ["travel"] },
  { name: "徐霞客", era: "明代", note: "行旅考察", tags: ["travel"] },
  { name: "鉴真", era: "唐代", note: "东渡传艺", tags: ["travel"] },
  { name: "孔子", era: "春秋", note: "教化传道", tags: ["teach"] },
  { name: "朱熹", era: "宋代", note: "讲学育人", tags: ["teach", "study"] },
  { name: "王守仁", era: "明代", note: "讲学与事功", tags: ["teach"] },
  { name: "郑板桥", era: "清代", note: "亲民务实", tags: ["farm", "local"] },
  { name: "贾思勰", era: "北魏", note: "整理农事", tags: ["farm"] },
  { name: "徐光启", era: "明代", note: "农政实务", tags: ["farm", "study"] },
  { name: "陶渊明", era: "东晋", note: "归田自守", tags: ["farm"] },
  { name: "华佗", era: "东汉", note: "行医济世", tags: ["medic"] },
  { name: "张仲景", era: "东汉", note: "临证著书", tags: ["medic"] },
  { name: "孙思邈", era: "唐代", note: "医者仁心", tags: ["medic"] },
  { name: "李时珍", era: "明代", note: "本草实践", tags: ["medic"] },
  { name: "扁鹊", era: "战国", note: "周游行医", tags: ["medic"] },
  { name: "颜真卿", era: "唐代", note: "担当实干", tags: ["duty"] },
  { name: "王冕", era: "元代", note: "布衣自守", tags: ["plain"] },
  { name: "包拯", era: "宋代", note: "公正任事", tags: ["duty"] },
  { name: "海瑞", era: "明代", note: "清廉任事", tags: ["duty"] },
  { name: "于谦", era: "明代", note: "担当守责", tags: ["duty"] },
  { name: "戚继光", era: "明代", note: "练兵任事", tags: ["duty"] },
  { name: "祖冲之", era: "南朝", note: "精密推算", tags: ["study", "craft"] },
  { name: "郦道元", era: "北魏", note: "实地考察", tags: ["travel", "study"] },
  { name: "班固", era: "东汉", note: "修史记事", tags: ["study"] },
  { name: "司马光", era: "宋代", note: "勤勉修史", tags: ["study", "duty"] },
  { name: "顾炎武", era: "明末", note: "经世求实", tags: ["study"] },
  { name: "林则徐", era: "清代", note: "任事担当", tags: ["duty"] },
];

const JINYONG_POOL = [
  { name: "郭靖", note: "守拙重诺", tags: ["duty", "plain"] },
  { name: "黄蓉", note: "机变护人", tags: ["wit"] },
  { name: "乔峰", note: "担当直行", tags: ["duty"] },
  { name: "令狐冲", note: "洒脱守义", tags: ["free"] },
  { name: "杨过", note: "孤直重情", tags: ["travel", "feeling"] },
  { name: "小龙女", note: "清静自守", tags: ["plain"] },
  { name: "张无忌", note: "宽厚能忍", tags: ["endure"] },
  { name: "赵敏", note: "果决有谋", tags: ["wit"] },
  { name: "周芷若", note: "外柔内坚", tags: ["endure"] },
  { name: "郭襄", note: "明朗任侠", tags: ["free"] },
  { name: "黄药师", note: "孤高有艺", tags: ["craft"] },
  { name: "洪七公", note: "侠义护弱", tags: ["duty"] },
  { name: "一灯大师", note: "放下与担当", tags: ["endure"] },
  { name: "周伯通", note: "天真守拙", tags: ["plain"] },
  { name: "段誉", note: "仁厚不争", tags: ["feeling"] },
  { name: "虚竹", note: "淳厚守诺", tags: ["plain", "duty"] },
  { name: "阿朱", note: "细心护人", tags: ["feeling"] },
  { name: "程灵素", note: "隐忍有术", tags: ["medic", "endure"] },
  { name: "胡斐", note: "侠烈重诺", tags: ["duty"] },
  { name: "袁承志", note: "稳重任事", tags: ["duty"] },
  { name: "狄云", note: "朴拙能忍", tags: ["plain", "endure"] },
  { name: "石破天", note: "质朴不争", tags: ["plain"] },
  { name: "陈家洛", note: "理想与担当", tags: ["duty"] },
  { name: "李文秀", note: "坚忍寻路", tags: ["travel", "endure"] },
  { name: "沐剑屏", note: "柔中有守", tags: ["feeling"] },
  { name: "双儿", note: "忠诚勤谨", tags: ["plain"] },
];

function hashSeed(text) {
  let hash = 2166136261;
  const source = String(text || "");
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function detectMaterialTags(material) {
  const t = String(material || "");
  const tags = [];
  if (/(机械|五金|机床|技术员|技工|售后|维修|工匠|手艺|操作|木工|电工)/.test(t)) tags.push("craft");
  if (/(纺织|织布|缝纫)/.test(t)) tags.push("textile");
  if (/(南下|打工|务工|谋生|寄钱|离省|回乡|回县|外出|远行)/.test(t)) tags.push("travel");
  if (/(教师|教书|讲台|学生|师范|培训)/.test(t)) tags.push("teach");
  if (/(农|种地|田|村|庄稼)/.test(t)) tags.push("farm");
  if (/(医|护士|药|医院)/.test(t)) tags.push("medic");
  if (/(读书|考试|大学|研究|会计|文员)/.test(t)) tags.push("study");
  if (/(班组|值班|责任|担当|干部)/.test(t)) tags.push("duty");
  if (!tags.length) tags.push("plain", "duty");
  return tags;
}

function scoreCandidate(candidate, tags) {
  return (candidate.tags || []).reduce((sum, tag) => sum + (tags.includes(tag) ? 2 : 0), 0);
}

function excludeNames(list, names) {
  const blocked = new Set((names || []).map((name) => String(name || "").trim()).filter(Boolean));
  if (!blocked.size) return list;
  return list.filter((item) => !blocked.has(item.name));
}

function selectDiverseHints(pool, material, diversity, limit) {
  const tags = detectMaterialTags(material);
  const seed = hashSeed(`${diversity?.openid || ""}|${material || ""}`);
  const ranked = pool
    .filter((item) => !isBlockedStyleAuthor(item.name))
    .map((item) => ({ ...item, score: scoreCandidate(item, tags) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        hashSeed(`${seed}|${a.name}`) - hashSeed(`${seed}|${b.name}`)
    );

  const matched = ranked.filter((item) => item.score > 0);
  const base = matched.length >= 4 ? matched : ranked;

  const recentNames = diversity?.recentNames || [];
  const lastName = diversity?.lastName || recentNames[0] || "";
  const hotNames = diversity?.hotNames || [];

  let selected = excludeNames(base, [...recentNames, ...hotNames]);
  if (selected.length < 3) selected = excludeNames(base, [lastName, ...hotNames]);
  if (selected.length < 3) selected = excludeNames(base, [lastName]);
  if (selected.length < 3) selected = base;

  return selected.slice(0, limit).map(({ name, era, note }) => ({ name, era, note }));
}

function pickHistoricalFigureHints(material, diversity) {
  return selectDiverseHints(HISTORICAL_POOL, material, diversity, 6);
}

function pickJinyongFigureHints(material, diversity) {
  return selectDiverseHints(JINYONG_POOL, material, diversity, 6);
}

function formatFigureHints(title, hints, extra) {
  if (!hints?.length) return "";
  const lines = hints.map((h) => `- ${h.name}${h.era ? `（${h.era}·${h.note}）` : `（${h.note}）`}`).join("\n");
  return `${title}\n${lines}${extra ? `\n${extra}` : ""}`;
}

function formatAvoidHint(kind, diversity) {
  const recentNames = diversity?.recentNames || [];
  const lastName = diversity?.lastName || "";
  const hotNames = diversity?.hotNames || [];
  if (!lastName && !recentNames.length && !hotNames.length) return "";

  const label = kind === "jinyong" ? "江湖知音" : "史海知音";
  const lines = [`【${label}·避免重复】`];
  if (lastName) lines.push(`- 该用户最近一次已匹配「${lastName}」，本次不要再选此人。`);
  if (recentNames.length) lines.push(`- 该用户近几次已出现：${recentNames.join("、")}。在仍然贴切的人选中，优先换一位。`);
  if (hotNames.length) lines.push(`- 近期较多用户匹配到：${hotNames.join("、")}。若有同样贴切的其他人选，不要再选这些热门人物。`);
  lines.push("- 不得为了避重而选择与原始素材明显不符的人物。");
  return lines.join("\n");
}

function formatHistoricalFigureHints(hints) {
  return formatFigureHints(
    "【史海知音·素材导向候选】请优先从下列与原始素材事实相近的人物中选 1 位（可不在列表中，但不得选文风作者禁选名单）：",
    hints
  );
}

const JINYONG_USER_APPEND = `【本篇须附带·江湖知音】
传记写完后，从金庸长篇武侠小说中选 1 位角色（figureMatch.kind 固定为 "jinyong"）。
仅依据 user prompt 末尾原始素材中的人生事实与处境匹配，不得依据 biography 的武侠修辞或叙事风格选人。
匹配侠义气质与人生处境，非武功高低；禁止欧阳锋等纯反派；story 原创短述不抄书。
era 固定为「金庸武侠世界」。
disclaimer 固定为：「此为 AI 基于您提供素材生成的趣味文化呼应，不代表对原著人物的官方解读或人格测试。」`;

const WUXIA_TONE_LEGEND = 67;

function normalizeWuxiaToneLocal(tone) {
  const levels = [20, 50, 80];
  const n = Number(tone);
  if (!Number.isFinite(n)) return levels[0];
  return levels.reduce(
    (best, level) => (Math.abs(level - n) < Math.abs(best - n) ? level : best),
    levels[0]
  );
}

function isFigureMatchEnabled(style, wuxiaTone) {
  if (style === "classical") return true;
  if (style === "wuxia" && normalizeWuxiaToneLocal(wuxiaTone) >= WUXIA_TONE_LEGEND) return true;
  return false;
}

function getFigureMatchKind(style, wuxiaTone) {
  if (style === "classical") return "historical";
  if (style === "wuxia" && normalizeWuxiaToneLocal(wuxiaTone) >= WUXIA_TONE_LEGEND) return "jinyong";
  return null;
}

function getFigureMatchUserAppend(kind, options = {}) {
  const diversity = options.diversity || null;
  if (kind === "historical") {
    const hints = pickHistoricalFigureHints(options.material || "", diversity);
    const blockHint = getHistoricalStyleAuthorBlockHint(options.classicalPick);
    const hintBlock = formatHistoricalFigureHints(hints);
    const avoidHint = formatAvoidHint(kind, diversity);
    return [HISTORICAL_USER_APPEND_BASE, hintBlock, avoidHint, blockHint].filter(Boolean).join("\n\n");
  }
  if (kind === "jinyong") {
    const hints = pickJinyongFigureHints(options.material || "", diversity);
    const hintBlock = formatFigureHints(
      "【江湖知音·素材导向候选】请优先从下列与原始素材处境相近的角色中选 1 位（可不在列表中，但不得选纯反派）：",
      hints
    );
    const avoidHint = formatAvoidHint(kind, diversity);
    return [JINYONG_USER_APPEND, hintBlock, avoidHint].filter(Boolean).join("\n\n");
  }
  return "";
}

function isBlockedStyleAuthor(name) {
  const n = String(name || "").trim();
  if (!n) return false;
  return HISTORICAL_STYLE_AUTHOR_BLOCKLIST.some(
    (blocked) => n === blocked || n.includes(blocked) || blocked.includes(n)
  );
}

function parseJsonResponse(raw) {
  let text = String(raw || "").trim();
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "");
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch (e2) {
        return null;
      }
    }
    return null;
  }
}

function sanitizeFigureMatch(raw, kind) {
  if (!raw || typeof raw !== "object") return null;

  const name = String(raw.name || "").trim().slice(0, 24);
  if (!name) return null;

  let reasons = raw.reasons;
  if (!Array.isArray(reasons)) reasons = [];
  reasons = reasons
    .map((r) => String(r || "").trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 3);
  while (reasons.length < 3) {
    reasons.push("人生经历与担当精神有相通之处");
  }

  const story = String(raw.story || "").trim().slice(0, 400);
  const bridge = String(raw.bridge || "").trim().slice(0, 200);
  if (story.length < 40 || bridge.length < 20) return null;

  const disclaimer =
    kind === "jinyong"
      ? "此为 AI 基于您提供素材生成的趣味文化呼应，不代表对原著人物的官方解读或人格测试。"
      : "此为 AI 基于您提供素材生成的趣味文化呼应，不代表历史评价或人格测试。";

  return {
    enabled: true,
    kind,
    name,
    alias: String(raw.alias || "").trim().slice(0, 24),
    era: String(raw.era || (kind === "jinyong" ? "金庸武侠世界" : "")).trim().slice(0, 24),
    tagline: String(raw.tagline || "").trim().slice(0, 30),
    reasons,
    story,
    bridge,
    matchScore: String(raw.matchScore || "气质相近").trim().slice(0, 12),
    disclaimer,
  };
}

function filterFigureMatch(match) {
  if (!match) return null;
  const blob = [match.name, match.alias, match.tagline, match.story, match.bridge, ...(match.reasons || [])].join(
    "\n"
  );
  const check = filterOutput(blob);
  if (!check.allowed) return null;
  return match;
}

function parseBiographyWithFigureMatch(raw, kind) {
  const parsed = parseJsonResponse(raw);
  if (!parsed) {
    return { biography: String(raw || "").trim(), figureMatch: null, parseFailed: true };
  }

  const biography = String(parsed.biography || parsed.content || "").trim();
  if (!biography) {
    return { biography: "", figureMatch: null, parseFailed: true };
  }

  let figureMatch = sanitizeFigureMatch(parsed.figureMatch, kind);
  figureMatch = filterFigureMatch(figureMatch);

  return { biography, figureMatch, parseFailed: false };
}

module.exports = {
  FIGURE_MATCH_SYSTEM_APPEND,
  isFigureMatchEnabled,
  getFigureMatchKind,
  getFigureMatchUserAppend,
  pickHistoricalFigureHints,
  pickJinyongFigureHints,
  parseBiographyWithFigureMatch,
  WUXIA_TONE_LEGEND,
};
