const cloud = require("wx-server-sdk");
const { GENERATE_QUOTA_COLLECTION, FREE_GENERATE_LIMIT } = require("./constants");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

function isAdEnabled() {
  return String(process.env.BIO_AD_ENABLED || "").toLowerCase() === "true";
}

function getRewardedAdUnitId() {
  return String(process.env.BIO_REWARDED_AD_UNIT_ID || "").trim();
}

function emptyQuota(openid) {
  return {
    openid,
    freeUsed: 0,
    adCredits: 0,
    totalGenerated: 0,
  };
}

async function loadQuota(db, openid) {
  try {
    const res = await db.collection(GENERATE_QUOTA_COLLECTION).doc(openid).get();
    const data = res.data || {};
    return {
      openid,
      freeUsed: Math.max(0, Number(data.freeUsed) || 0),
      adCredits: Math.max(0, Number(data.adCredits) || 0),
      totalGenerated: Math.max(0, Number(data.totalGenerated) || 0),
    };
  } catch (err) {
    // doc missing or collection not created yet
    return emptyQuota(openid);
  }
}

async function saveQuota(db, quota) {
  await db
    .collection(GENERATE_QUOTA_COLLECTION)
    .doc(quota.openid)
    .set({
      data: {
        openid: quota.openid,
        freeUsed: quota.freeUsed,
        adCredits: quota.adCredits,
        totalGenerated: quota.totalGenerated,
        updatedAt: db.serverDate(),
      },
    });
}

/**
 * 查询是否可生成 / 是否需要看激励视频（不扣次）
 */
async function checkGenerateAccess(openid) {
  if (!openid) {
    return { success: false, code: "UNAUTHORIZED", message: "用户未授权" };
  }

  const adEnabled = isAdEnabled();
  const adUnitId = getRewardedAdUnitId();
  const adsReady = adEnabled && !!adUnitId;

  try {
    const db = cloud.database();
    const quota = await loadQuota(db, openid);
    const freeRemaining = Math.max(0, FREE_GENERATE_LIMIT - quota.freeUsed);

    if (freeRemaining > 0) {
      return {
        success: true,
        allowed: true,
        needAd: false,
        softPass: false,
        freeRemaining,
        freeLimit: FREE_GENERATE_LIMIT,
        adEnabled: adsReady,
        adUnitId: adsReady ? adUnitId : "",
        adCredits: quota.adCredits,
      };
    }

    if (quota.adCredits > 0) {
      return {
        success: true,
        allowed: true,
        needAd: false,
        softPass: false,
        freeRemaining: 0,
        freeLimit: FREE_GENERATE_LIMIT,
        adEnabled: adsReady,
        adUnitId: adsReady ? adUnitId : "",
        adCredits: quota.adCredits,
      };
    }

    if (!adsReady) {
      return {
        success: true,
        allowed: true,
        needAd: false,
        softPass: true,
        freeRemaining: 0,
        freeLimit: FREE_GENERATE_LIMIT,
        adEnabled: false,
        adUnitId: "",
        adCredits: 0,
        message: "免费次数已用完，更多权益即将开放",
      };
    }

    return {
      success: true,
      allowed: false,
      needAd: true,
      softPass: false,
      freeRemaining: 0,
      freeLimit: FREE_GENERATE_LIMIT,
      adEnabled: true,
      adUnitId,
      adCredits: 0,
      message: "观看约 30 秒短视频，即可继续免费生成",
    };
  } catch (err) {
    console.error("checkGenerateAccess error", err);
    // 集合未建等异常时放行，避免阻断上线
    return {
      success: true,
      allowed: true,
      needAd: false,
      softPass: true,
      freeRemaining: FREE_GENERATE_LIMIT,
      freeLimit: FREE_GENERATE_LIMIT,
      adEnabled: false,
      adUnitId: "",
      adCredits: 0,
    };
  }
}

/**
 * 观看激励视频完成后发放 1 次生成额度
 */
async function grantAdCredit(openid) {
  if (!openid) {
    return { success: false, code: "UNAUTHORIZED", message: "用户未授权" };
  }
  if (!isAdEnabled() || !getRewardedAdUnitId()) {
    return { success: false, code: "AD_DISABLED", message: "广告功能未开启" };
  }

  try {
    const db = cloud.database();
    const quota = await loadQuota(db, openid);
    quota.adCredits += 1;
    await saveQuota(db, quota);
    return {
      success: true,
      adCredits: quota.adCredits,
      freeRemaining: Math.max(0, FREE_GENERATE_LIMIT - quota.freeUsed),
    };
  } catch (err) {
    console.error("grantAdCredit error", err);
    return { success: false, code: "QUOTA_FAILED", message: "额度发放失败，请重试" };
  }
}

/**
 * 生成开始时扣减额度：优先免费 → 广告额度 → 广告关闭时 soft pass
 */
async function consumeGenerateSlot(openid) {
  if (!openid) {
    return { allowed: false, code: "UNAUTHORIZED", message: "用户未授权" };
  }

  const adEnabled = isAdEnabled();
  const adUnitId = getRewardedAdUnitId();
  const adsReady = adEnabled && !!adUnitId;

  try {
    const db = cloud.database();
    const quota = await loadQuota(db, openid);
    const freeRemaining = Math.max(0, FREE_GENERATE_LIMIT - quota.freeUsed);

    if (freeRemaining > 0) {
      quota.freeUsed += 1;
      quota.totalGenerated += 1;
      await saveQuota(db, quota);
      return {
        allowed: true,
        via: "free",
        freeRemaining: Math.max(0, FREE_GENERATE_LIMIT - quota.freeUsed),
      };
    }

    if (quota.adCredits > 0) {
      quota.adCredits -= 1;
      quota.totalGenerated += 1;
      await saveQuota(db, quota);
      return {
        allowed: true,
        via: "ad",
        freeRemaining: 0,
        adCredits: quota.adCredits,
      };
    }

    if (!adsReady) {
      quota.totalGenerated += 1;
      await saveQuota(db, quota);
      return {
        allowed: true,
        via: "soft",
        freeRemaining: 0,
        softPass: true,
      };
    }

    return {
      allowed: false,
      code: "NEED_AD",
      message: "请先观看短视频后再生成",
      needAd: true,
      adUnitId,
    };
  } catch (err) {
    console.error("consumeGenerateSlot error", err);
    return { allowed: true, via: "soft", softPass: true };
  }
}

module.exports = {
  checkGenerateAccess,
  grantAdCredit,
  consumeGenerateSlot,
  isAdEnabled,
  getRewardedAdUnitId,
  FREE_GENERATE_LIMIT,
};
