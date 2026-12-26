const { getSampleBiographies, getSampleBiographyById, getStyleLabel, getSourceLabel } = require("../../../utils/bio");
const { getResonanceMeta } = require("../../../utils/resonance");

const FONT_SIZE_MAP = {
  small: 26,
  medium: 30,
  large: 36,
};

function buildPreview(content) {
  const text = String(content || "")
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, 120) + (text.length > 120 ? "……" : "");
}

function decorateSample(item) {
  return {
    ...item,
    styleLabel: getStyleLabel(item.style, { wuxiaTone: item.wuxiaTone, yanqingTone: item.yanqingTone }),
    sourceLabel: item.source ? getSourceLabel(item.source) : "",
    preview: buildPreview(item.content),
  };
}

Page({
  data: {
    list: [],
    showDetail: false,
    detail: {},
    fontSizeKey: "medium",
    fontSize: FONT_SIZE_MAP.medium,
  },

  onLoad(options) {
    const list = getSampleBiographies().map(decorateSample);
    this.setData({ list });
    if (options?.id) {
      this.openSample(options.id);
    }
  },

  viewDetail(e) {
    this.openSample(e.currentTarget.dataset.id);
  },

  openSample(id) {
    const sample = getSampleBiographyById(id);
    if (!sample) {
      wx.showToast({ title: "示例暂不可用", icon: "none" });
      return;
    }
    const detail = decorateSample(sample);
    const figureMatch = sample.figureMatch?.enabled ? sample.figureMatch : null;
    this.setData({
      showDetail: true,
      detail: {
        ...detail,
        subjectName: "",
        sourceLabel: detail.sourceLabel || "示例",
        figureMatch,
        figureMatchRevealed: false,
        resonanceMeta: figureMatch ? getResonanceMeta(figureMatch.kind) : null,
      },
    });
  },

  revealFigureMatch() {
    if (!this.data.detail?.figureMatch) return;
    this.setData({
      detail: { ...this.data.detail, figureMatchRevealed: true },
    });
  },

  closeDetail() {
    this.setData({ showDetail: false });
  },

  switchFontSize(e) {
    const key = e.currentTarget.dataset.size;
    this.setData({
      fontSizeKey: key,
      fontSize: FONT_SIZE_MAP[key],
    });
  },

  copyDetail() {
    if (!this.data.detail.content) return;
    wx.setClipboardData({
      data: this.data.detail.content,
      success: () => wx.showToast({ title: "已复制", icon: "success" }),
    });
  },

  stopProp() {},
});
