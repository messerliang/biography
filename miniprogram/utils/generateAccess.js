/**
 * 三个生成入口共用的额度 / 激励视频门闩
 * 规则：新用户累计免费 3 次；用完后若广告开关开启则需看完约 30s 激励视频
 */

const SOFT_PASS_TOAST_KEY = "bio_soft_pass_toast_shown";

let rewardedAd = null;
let rewardedAdUnitId = "";
let pendingAdResolve = null;

function ensureCloudReady() {
  if (!wx.cloud) {
    return Promise.reject(new Error("请使用 2.2.3 或以上的基础库以使用云能力"));
  }
  return Promise.resolve();
}

async function callQuotaAction(data) {
  await ensureCloudReady();
  const res = await wx.cloud.callFunction({
    name: "generateBiography",
    data,
    timeout: 15000,
  });
  return res?.result || {};
}

function confirmWatchAd(message) {
  return new Promise((resolve) => {
    wx.showModal({
      title: "继续生成",
      content: message || "观看约 30 秒短视频，即可继续免费生成传记",
      confirmText: "观看视频",
      cancelText: "取消",
      confirmColor: "#8b6914",
      success: (res) => resolve(!!res.confirm),
      fail: () => resolve(false),
    });
  });
}

function getRewardedAd(adUnitId) {
  if (rewardedAd && rewardedAdUnitId === adUnitId) {
    return rewardedAd;
  }

  rewardedAd = wx.createRewardedVideoAd({ adUnitId });
  rewardedAdUnitId = adUnitId;

  rewardedAd.onError((err) => {
    console.warn("rewarded ad error", err);
    if (pendingAdResolve) {
      const resolve = pendingAdResolve;
      pendingAdResolve = null;
      wx.showToast({ title: "广告暂时无法播放，请稍后再试", icon: "none" });
      resolve(false);
    }
  });

  rewardedAd.onClose((res) => {
    if (pendingAdResolve) {
      const resolve = pendingAdResolve;
      pendingAdResolve = null;
      resolve(!!(res && res.isEnded));
    }
  });

  return rewardedAd;
}

function playRewardedVideo(adUnitId) {
  return new Promise((resolve) => {
    if (!adUnitId || typeof wx.createRewardedVideoAd !== "function") {
      wx.showToast({ title: "当前环境暂不支持广告", icon: "none" });
      resolve(false);
      return;
    }

    if (pendingAdResolve) {
      resolve(false);
      return;
    }

    pendingAdResolve = resolve;
    const ad = getRewardedAd(adUnitId);

    ad.show().catch(() =>
      ad
        .load()
        .then(() => ad.show())
        .catch((err) => {
          console.warn("rewarded ad show failed", err);
          if (pendingAdResolve === resolve) {
            pendingAdResolve = null;
            wx.showToast({ title: "广告暂时无法播放，请稍后再试", icon: "none" });
            resolve(false);
          }
        })
    );
  });
}

function maybeSoftPassToast(access) {
  if (!access?.softPass) return;
  try {
    if (wx.getStorageSync(SOFT_PASS_TOAST_KEY)) return;
    wx.setStorageSync(SOFT_PASS_TOAST_KEY, 1);
  } catch (e) {
    /* ignore */
  }
  wx.showToast({
    title: access.message || "免费次数已用完，更多权益即将开放",
    icon: "none",
    duration: 2500,
  });
}

/**
 * @returns {Promise<{ ok: boolean, access?: object }>}
 */
async function requestGenerateAccess() {
  let access;
  try {
    access = await callQuotaAction({ action: "checkGenerateAccess" });
  } catch (err) {
    console.warn("checkGenerateAccess failed", err);
    return { ok: true, access: { softPass: true, freeRemaining: 3 } };
  }

  // 云函数未部署新额度接口时（未知操作 / 当生成请求失败），先放行
  if (!access || access.success === false) {
    const code = String(access?.code || "");
    const msg = String(access?.message || "");
    const looksLikeLegacyCloud =
      code === "INVALID_ACTION" ||
      code === "INVALID_INPUT" ||
      code === "GENERATION_FAILED" ||
      msg.includes("未知操作");
    if (looksLikeLegacyCloud) {
      console.warn("checkGenerateAccess unsupported, skip gate", access);
      return { ok: true, access: { softPass: true, freeRemaining: 3 } };
    }
    wx.showToast({
      title: access?.message || "暂时无法生成，请稍后重试",
      icon: "none",
    });
    return { ok: false, access };
  }

  if (access.allowed && !access.needAd) {
    maybeSoftPassToast(access);
    return { ok: true, access };
  }

  if (!access.needAd) {
    wx.showToast({ title: access.message || "暂时无法生成", icon: "none" });
    return { ok: false, access };
  }

  const confirmed = await confirmWatchAd(access.message);
  if (!confirmed) {
    return { ok: false, access };
  }

  const watched = await playRewardedVideo(access.adUnitId);
  if (!watched) {
    return { ok: false, access };
  }

  try {
    const grant = await callQuotaAction({ action: "grantAdCredit" });
    if (!grant.success) {
      wx.showToast({
        title: grant.message || "额度发放失败，请重试",
        icon: "none",
      });
      return { ok: false, access };
    }
  } catch (err) {
    console.warn("grantAdCredit failed", err);
    wx.showToast({ title: "额度发放失败，请重试", icon: "none" });
    return { ok: false, access };
  }

  return { ok: true, access: { ...access, allowed: true, needAd: false } };
}

module.exports = {
  requestGenerateAccess,
};
