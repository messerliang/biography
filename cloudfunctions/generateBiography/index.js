const cloud = require("wx-server-sdk");
const { chatCompletion } = require("./common/deepseek");
const { filterInput, filterOutput } = require("./common/contentFilter");
const { checkRateLimit } = require("./common/rateLimit");
const { validatePayload, prepareMaterial } = require("./common/material");
const {
  buildBiographyUserPrompt,
  getBiographySystemPrompt,
  normalizeWuxiaTone,
  normalizeYanqingTone,
  isYanqingMelodrama,
  isFeaturedBiographyStyle,
  isFigureMatchEnabled,
  getFigureMatchKind,
} = require("./common/prompts");
const { parseBiographyWithFigureMatch } = require("./common/figureMatch");
const { loadFigureDiversity, recordFigureMatch } = require("./common/figureDiversity");
const { writeAuditLog, sha256 } = require("./common/audit");
const { consumeGenerateSlot, checkGenerateAccess, grantAdCredit } = require("./common/generateQuota");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const VALID_STYLES = ["narrative", "literary", "wuxia", "classical", "yanqing", "qiongyao", "xuanhuan"];

function resolveStyle(raw) {
  if (raw === "qiongyao") return "yanqing";
  return VALID_STYLES.includes(raw) ? raw : "narrative";
}
const VALID_LENGTHS = ["short", "normal", "adaptive"];
const VALID_PERSONS = ["first", "third"];

function extraTokensForFigureMatch() {
  return 600;
}

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const action = event?.action;

  if (action === "checkGenerateAccess") {
    return checkGenerateAccess(openid);
  }
  if (action === "grantAdCredit") {
    return grantAdCredit(openid);
  }

  if (!openid) {
    return { success: false, code: "UNAUTHORIZED", message: "用户未授权" };
  }

  const rate = await checkRateLimit(openid, "biography");
  if (!rate.allowed) {
    return { success: false, code: "RATE_LIMIT", message: rate.message };
  }

  const quota = await consumeGenerateSlot(openid);
  if (!quota.allowed) {
    return {
      success: false,
      code: quota.code || "NEED_AD",
      message: quota.message || "请先观看短视频后再生成",
      needAd: !!quota.needAd,
      adUnitId: quota.adUnitId || "",
    };
  }

  const source = event?.source;
  const data = event?.data;
  const style = resolveStyle(event?.style);
  const length = VALID_LENGTHS.includes(event?.length) ? event.length : "normal";
  const person = VALID_PERSONS.includes(event?.person) ? event.person : "third";
  const wuxiaTone = style === "wuxia" ? normalizeWuxiaTone(event?.wuxiaTone) : undefined;
  const yanqingTone = style === "yanqing" ? normalizeYanqingTone(event?.yanqingTone) : undefined;

  const validation = validatePayload(source, data);
  if (!validation.ok) {
    return { success: false, code: "INVALID_INPUT", message: validation.message };
  }

  const inputCheck = filterInput(validation.material);
  if (!inputCheck.allowed) {
    return { success: false, code: inputCheck.code, message: inputCheck.message };
  }

  const prepared = prepareMaterial(inputCheck.text, length);
  const withFigureMatch = isFigureMatchEnabled(style, wuxiaTone);
  const figureKind = getFigureMatchKind(style, wuxiaTone);
  const figureDiversity = figureKind ? await loadFigureDiversity(openid, figureKind) : null;

  try {
    const isFeaturedMode = isFeaturedBiographyStyle(style, wuxiaTone, yanqingTone);
    const isXuanhuan = style === "xuanhuan";
    const isClassical = style === "classical";
    const isYanqingMelodramaMode = style === "yanqing" && isYanqingMelodrama(yanqingTone);

    let baseMaxTokens = isFeaturedMode
      ? length === "short"
        ? 1000
        : 2200
      : length === "short"
        ? 900
        : 2200;
    if (withFigureMatch) {
      baseMaxTokens += extraTokensForFigureMatch();
    }

    const completionOptions = {
      temperature: isXuanhuan
        ? 0.86
        : isClassical
          ? 0.75
          : isYanqingMelodramaMode
            ? 0.88
            : isFeaturedMode
              ? 0.82
              : 0.68,
      max_tokens: baseMaxTokens,
    };
    if (withFigureMatch) {
      completionOptions.response_format = { type: "json_object" };
    }

    const biographyRaw = await chatCompletion(
      [
        { role: "system", content: getBiographySystemPrompt(style, wuxiaTone, yanqingTone) },
        {
          role: "user",
          content: buildBiographyUserPrompt({
            source,
            material: prepared.text,
            style,
            length,
            person,
            truncated: prepared.truncated,
            wuxiaTone,
            yanqingTone,
            figureDiversity,
          }),
        },
      ],
      completionOptions
    );

    let content = "";
    let figureMatch = null;

    if (withFigureMatch && figureKind) {
      const parsed = parseBiographyWithFigureMatch(biographyRaw, figureKind);
      content = parsed.biography;
      figureMatch = parsed.figureMatch;
      if (!content && !parsed.parseFailed) {
        content = String(biographyRaw || "").trim();
      }
      if (!content && parsed.parseFailed) {
        content = String(biographyRaw || "").trim();
      }
    } else {
      content = String(biographyRaw || "").trim();
    }

    const outputCheck = filterOutput(content);
    if (!outputCheck.allowed) {
      return { success: false, code: outputCheck.code, message: outputCheck.message };
    }

    if (figureMatch?.name && figureKind) {
      await recordFigureMatch(openid, figureKind, figureMatch.name);
    }

    await writeAuditLog({
      openid,
      action: "biography",
      source,
      materialHash: sha256(validation.material),
      summarized: prepared.truncated,
    });

    return {
      success: true,
      content: outputCheck.text,
      figureMatch: figureMatch || undefined,
      meta: {
        source,
        style,
        length,
        person,
        truncated: prepared.truncated,
        wuxiaTone: style === "wuxia" ? wuxiaTone : undefined,
        yanqingTone: style === "yanqing" ? yanqingTone : undefined,
        figureMatchKind: figureKind || undefined,
        charCount: outputCheck.text.length,
      },
    };
  } catch (err) {
    console.error("generateBiography failed", err);
    return {
      success: false,
      code: "GENERATION_FAILED",
      message: err.message || "传记生成失败，请稍后重试",
    };
  }
};
