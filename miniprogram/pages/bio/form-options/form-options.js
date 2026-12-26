const {
  getStyleGroupsForUI,
  getStyleLabel,
  getLengthOptionsForUI,
  getLengthLabel,
  getPersonOptionsForUI,
  getPersonLabel,
  normalizeLength,
  normalizePerson,
  normalizeWuxiaTone,
  DEFAULT_WUXIA_TONE,
  normalizeYanqingTone,
  DEFAULT_YANQING_TONE,
  getFormDraft,
  saveFormDraft,
  clearFormDraft,
  navigateToGenerateWithAccess,
} = require("../../../utils/bio");

const FORM_SECTION_FIELDS = [
  "name",
  "birthYear",
  "hometown",
  "childhood",
  "education",
  "career",
  "emotion",
  "insight",
];

function countFilledFormSections(form) {
  if (!form) return 0;
  return FORM_SECTION_FIELDS.filter((key) => {
    const value = form[key];
    return value && String(value).trim();
  }).length;
}

function hasFormContent(form) {
  return countFilledFormSections(form) > 0;
}

Page({
  data: {
    form: {},
    subjectName: "",
    filledCount: 0,
    selectedPerson: "third",
    personLabel: getPersonLabel("third"),
    personOptions: getPersonOptionsForUI(),
    selectedStyle: "narrative",
    styleLabel: getStyleLabel("narrative"),
    selectedLength: "normal",
    lengthLabel: getLengthLabel("normal"),
    styleGroups: getStyleGroupsForUI(),
    lengthOptions: getLengthOptionsForUI(),
    showStylePicker: false,
    showLengthPicker: false,
    wuxiaTone: DEFAULT_WUXIA_TONE,
    yanqingTone: DEFAULT_YANQING_TONE,
  },

  onShow() {
    const draft = getFormDraft();
    if (!draft?.form || !hasFormContent(draft.form)) {
      wx.showToast({ title: "请先填写内容", icon: "none" });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    const person = normalizePerson(draft.selectedPerson);
    const style = draft.selectedStyle || "narrative";
    const length = normalizeLength(draft.selectedLength);
    const form = draft.form;

    this.setData({
      form,
      subjectName: (form.name || "").trim(),
      filledCount: countFilledFormSections(form),
      selectedPerson: person,
      personLabel: getPersonLabel(person),
      selectedStyle: style,
      styleLabel: getStyleLabel(style, { wuxiaTone: draft.wuxiaTone, yanqingTone: draft.yanqingTone }),
      selectedLength: length,
      lengthLabel: getLengthLabel(length),
      wuxiaTone: normalizeWuxiaTone(draft.wuxiaTone),
      yanqingTone: normalizeYanqingTone(draft.yanqingTone),
    });
  },

  persistDraft() {
    const stored = getFormDraft() || {};
    saveFormDraft({
      form: this.data.form,
      currentStep: stored.currentStep,
      selectedPerson: this.data.selectedPerson,
      selectedStyle: this.data.selectedStyle,
      selectedLength: this.data.selectedLength,
      wuxiaTone: this.data.wuxiaTone,
      yanqingTone: this.data.yanqingTone,
    });
  },

  selectPerson(e) {
    const person = normalizePerson(e.currentTarget.dataset.person);
    this.setData({
      selectedPerson: person,
      personLabel: getPersonLabel(person),
    });
    this.persistDraft();
  },

  toggleLengthPicker() {
    this.setData({ showLengthPicker: !this.data.showLengthPicker });
  },

  toggleStylePicker() {
    this.setData({ showStylePicker: !this.data.showStylePicker });
  },

  selectLength(e) {
    const length = normalizeLength(e.currentTarget.dataset.length);
    this.setData({
      selectedLength: length,
      lengthLabel: getLengthLabel(length),
    });
    this.persistDraft();
  },

  selectStyle(e) {
    const style = e.currentTarget.dataset.style;
    this.setData({
      selectedStyle: style,
      styleLabel: getStyleLabel(style, { wuxiaTone: this.data.wuxiaTone, yanqingTone: this.data.yanqingTone }),
      showStylePicker: style === "wuxia" || style === "yanqing" ? true : this.data.showStylePicker,
    });
    this.persistDraft();
  },

  onWuxiaToneChange(e) {
    const wuxiaTone = normalizeWuxiaTone(e.detail.value);
    this.setData({
      wuxiaTone,
      styleLabel: getStyleLabel(this.data.selectedStyle, { wuxiaTone, yanqingTone: this.data.yanqingTone }),
    });
    this.persistDraft();
  },

  onYanqingToneChange(e) {
    const yanqingTone = normalizeYanqingTone(e.detail.value);
    this.setData({
      yanqingTone,
      styleLabel: getStyleLabel(this.data.selectedStyle, { wuxiaTone: this.data.wuxiaTone, yanqingTone }),
    });
    this.persistDraft();
  },

  goBack() {
    wx.navigateBack();
  },

  generate() {
    clearFormDraft();
    const payload = {
      source: "form",
      style: this.data.selectedStyle,
      length: this.data.selectedLength,
      person: this.data.selectedPerson,
      data: this.data.form,
    };
    if (this.data.selectedStyle === "wuxia") {
      payload.wuxiaTone = this.data.wuxiaTone;
    }
    if (this.data.selectedStyle === "yanqing") {
      payload.yanqingTone = this.data.yanqingTone;
    }
    navigateToGenerateWithAccess(payload);
  },
});
