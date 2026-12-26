const MODEL_CONFIG = {
  modelProvider: "deepseek",
  quickResponseModel: "deepseek-v3.2",
};

const COMMON_STYLES = {
  narrative: {
    label: "纪实叙述",
    desc: "温暖真实，像家人讲述的故事",
    group: "common",
  },
  literary: {
    label: "文学散文",
    desc: "富有诗意，文笔优美",
    group: "common",
  },
};

const SPECIAL_STYLES = {
  wuxia: {
    label: "武侠风",
    desc: "纪实为主 / 纯正武侠 / 娱乐传奇，三档可选",
    group: "special",
  },
  classical: {
    label: "文言文",
    desc: "典雅文言，传承古典韵味",
    group: "special",
  },
  yanqing: {
    label: "言情风",
    desc: "正常 / 虐恋深情，两档可选",
    group: "special",
  },
  xuanhuan: {
    label: "玄幻文学",
    desc: "修仙意境，以玄幻笔法写真实人生",
    group: "special",
  },
};

const STYLES = { ...COMMON_STYLES, ...SPECIAL_STYLES };

const LEGACY_STYLE_LABELS = {
  timeline: "年谱时间线",
};

const STYLE_GROUP_META = [
  { key: "common", label: "常用风格", styles: COMMON_STYLES },
  { key: "special", label: "特殊风格", styles: SPECIAL_STYLES },
];

const PERSON_OPTIONS = {
  first: {
    key: "first",
    label: "第一人称",
    desc: "以「我」的视角讲述，亲切直述",
  },
  third: {
    key: "third",
    label: "第三人称",
    desc: "以他/她称呼主人公，更具传记感",
  },
};

const LENGTH_OPTIONS = {
  short: {
    key: "short",
    label: "短篇",
    desc: "约 300–500 字",
  },
  normal: {
    key: "normal",
    label: "普通",
    desc: "约 800–1000 字",
  },
  adaptive: {
    key: "adaptive",
    label: "遵照实际填写",
    desc: "按填写内容多少生成适当篇幅",
  },
};

const FORM_STEPS = [
  { key: "basic", title: "基本信息", subtitle: "让我们从最基本的信息开始" },
  { key: "childhood", title: "童年与家庭", subtitle: "回忆您的成长环境与家人" },
  { key: "education", title: "求学经历", subtitle: "那些影响您一生的校园时光" },
  { key: "career", title: "工作与事业", subtitle: "您的职业道路与成就" },
  { key: "life", title: "情感与感悟", subtitle: "生活中的爱与人生思考" },
];

const STORAGE_KEY = "biographies";
const DRAFT_KEY = "bio_form_draft";
const TIMELINE_DRAFT_KEY = "bio_timeline_draft";
const CHAT_DRAFT_KEY = "bio_chat_draft";
const GENERATE_PAYLOAD_KEY = "bio_generate_payload";
const AI_STREAM_TIMEOUT = 600000;

const MIN_CHAT_USER_MESSAGES = 3;
const MIN_CHAT_USER_CHARS = 200;

const SOURCE_LABELS = {
  form: "分步填写",
  chat: "AI 访谈",
  video: "视频口述",
  audio: "音频导入",
  timeline: "时间轴",
  free: "自由输入",
};

const SAMPLE_BIOGRAPHIES = [
  {
    id: "sample_huangtu",
    isSample: true,
    title: "黄土坡",
    style: "literary",
    source: "chat",
    createdAt: "2026-12-26T00:00:00.000Z",
    content:
      "在北方的黄土坡上，爷爷的背影像一棵老槐树。爷爷教他如何与孤独相处——不是对抗，而是像对待一位沉默的邻居那样。爷爷说，人要守住自己的志气，哪怕世界只剩你一个人。\n\n那些话，他后来用了一辈子去验证。上学时，当同学们在操场上追逐打闹，他学会了在图书馆的角落里安静地翻书。孤独没有让他枯萎，反而让他在风雨来临时，能像爷爷那样挺直腰板。\n\n工作后，他第一次发现世界不是想象中的模样。办公室里，有人推诿责任，有人戴着面具说话。他试着调整自己，像水一样流进不同的容器，但心底那根爷爷种下的脊梁骨，始终没有弯下去。\n\n恋爱和友情，则像一面面镜子。他在镜子里看见自己的温柔与笨拙。每一次磨合，每一次试探，都让他更明白：人与人之间，需要适当的距离，就像树与树之间要留出生长的空间。他学会了展示优点，也学会了对别人保持善意和真诚——这是他与生俱来的方式。\n\n如今，爷爷已经不在了，但他每年仍会回到黄土坡，每当夜深人静，他都能听见那个苍老的声音在说：一个人，也要活成一个世界。",
  },
  {
    id: "sample_wangdachui",
    isSample: true,
    title: "王大锤江湖录",
    style: "wuxia",
    wuxiaTone: 80,
    source: "timeline",
    createdAt: "2026-12-26T00:00:00.000Z",
    content:
      "# 王大锤江湖录\n\n鲁西平原上有个王大锤，名字土得掉渣，却扛起了国营大厂最硬的那根梁。\n\n## 第一章·锤响鲁西\n\n1965年3月，山东农村的土炕上，一声啼哭。父母给他取名大锤，盼他结结实实，像锤子一样经得起敲打。\n\n童年没有玩具，只有田野和炊烟。村东头的河沟，村西头的土坡，都是他的江湖。邻里和睦，谁家蒸了馒头，都掰一块给这娃。大锤从小话不多，可谁家水缸空了，他第一个拎桶去挑。村里老人说：“这孩子，闷头干大事的料。”\n\n1983年9月，他背起行囊，走进县一中。那是他第一次离开村子。行囊里塞着母亲烙的饼，饼硬得像石头，可大锤啃得香。高中三年，他像头不知疲倦的牛。老师们治学严谨，他笔记抄得比谁都厚。同学之间互相扶持，谁有难题，他二话不说就凑过去。三年后，他考上了大学，成了村里第一个大学生。临行前夜，父亲拍他肩膀：“出去，别给咱村丢人。”大锤点点头，没说话。\n\n## 第二章·铁锤入厂\n\n1990年7月，大学毕业的王大锤被分配到国营工厂。报到那天，他拎着个旧布包，站在厂门口，望着烟囱冒出的黑烟，心里咚咚打鼓。\n\n车间里，机油味呛人，机器轰鸣。老师傅姓赵，人称“赵铁手”，手上的老茧比砂纸还粗，一把扳手在他手里，拧螺丝的力道，精准得像点穴。王大锤跟在赵铁手身后，递扳手、擦机床、记笔记，从不说一句废话。\n\n赵铁手脾气臭，骂起人来不留情面：“大锤，你这手劲，绣花呢？”王大锤不吭声，咬咬牙，回去练。夜里，别人打牌喝酒，他抱着图纸啃。三个月后，他第一次独立修好一台老机床。赵铁手围着机器转了三圈，哼了一声：“还行，没丢老子的脸。”\n\n日子久了，大锤从基层干起，一步步独当一面。厂里任务紧，加班到深夜是常事。冬天车间冷得像冰窖，他裹着旧棉袄，手冻得裂口，依然趴在机器底下。有人劝他别那么拼，他闷声说：“机器不等人。”\n\n有一次，厂里一台关键设备突然趴窝，全车间停产。领导急得直转圈。王大锤二话不说，钻到机器底下，一修就是两天两夜。出来时，满脸油污，只剩眼白是干净的。机器重新转起来，他瘫在墙角，灌下一大缸凉水。赵铁手递过一根烟：“小子，行。”\n\n那段岁月，他学会了责任与坚持。从毛头小子，到车间骨干，王大锤的名字，渐渐在厂里叫响。\n\n## 终章·锤声未歇\n\n多年后，王大锤站在车间门口，看着新来的年轻人，就像看到当年的自己。他拍拍对方肩膀：“别怕，机器不咬人。”\n\n旧布包还在，只是更旧了。锤子还在，只是更亮了。\n\n江湖上没几个人知道王大锤的名号，但厂里的机器知道。每一颗他拧过的螺丝，都在替他说话。\n\n**江湖评语**\n\n名字最土的人，往往扛最硬的活。\n大锤不响，锤锤落在实处。\n从鲁西田野到国营工厂，他走的每一步，都带着泥土的倔强。\n江湖不问出身，只问手上有几分真功夫。",
  },
  {
    id: "sample_zhoumin",
    isSample: true,
    title: "周敏传",
    style: "classical",
    source: "form",
    createdAt: "2026-12-26T00:00:00.000Z",
    content:
      "周敏传\n\n周敏者，保定属县人也。父在农机厂，母在供销社。家有弟，少三岁。所居平房，院小而夏闻下班铃。父修收音机，不使乱动，然取零件列于案，指曰某电阻、某电容。敏时幼，未必解，独爱其琐细可玩。家计平平，岁除乃得新衣。父母语之曰：读书好，后得稳业。此语常在耳。\n\n少长，入县学，理科为长，尤好物理，谓公式必能验于日用。高中师孙氏，授不急，实验课令自接线。敏尝接反，师不责，但曰：再试。既冠，入省城师范大学，习物理教育。四年无甚异，尝为课代表者二载。初登讲台，手心汗出。比毕业，归乡，入今所任中学。\n\n初任教，不能制课堂，学生语于下，则扬声而已。后乃悟：先使实验明白，则学生自听。备课必细，电路图、受力分析易错处，别为再讲。校中器旧，临用必先检视。中考前数月最忙，夜改卷、视自习。无大赏，岁岁教所当教而已。或有学生后习理工，节庆致讯，言当年某题由我讲明。敏曰：此足矣。后为物理教研组长，所司排课、听课、整资料，事碎而不难，犹任课不辍。\n\n妻在县医院，女既长，入大学。女幼时，敏归常晚，妻先接之。休沐则携女游园，或共炊于家。敏好读书，寒暑归省父母，陪食一饭，心乃安。尝谓人曰：教者勿遽下断，一时成绩不逮，非终不逮也。事做于前，待人平，则日可稳。\n\n夫一器之微，一言之善，皆足以移人。敏非有奇技异行，然守一教席，岁检其器，岁授其课，使公式验于日用，使疑者复试而不惧。此其所以安于位也。",
    figureMatch: {
      enabled: true,
      kind: "historical",
      name: "沈括",
      alias: "存中",
      era: "北宋",
      tagline: "格物务实，以实验验物理，不尚空谈",
      reasons: [
        "周敏自幼受父亲修收音机影响，认识电阻、电容等零件，养成对具体器物的兴趣；沈括亦以观察器物、记录工艺见长，所著《梦溪笔谈》多载实验与器械。",
        "周敏长期教初中物理，重实验、备课细，遇学生电路接反不责而令再试；沈括治学重实测、重验证，不以成说为定。",
        "周敏任教研组长后仍在一线上课，把排课、听课、整资料等碎事做稳；沈括历官多地，亦以实务与记录为本，不弃细务。",
      ],
      story:
        "沈括，字存中，北宋钱塘人。历官州县，曾参与治水、修历、议边防，所至必察实事。其《梦溪笔谈》记活字印刷、磁针指南、声学共振、地图测绘等，皆从实验与推求中来，不徒引古书。晚年退居，犹整理见闻，以格物为务。其学不专一家，凡可验于物、可施于用者，辄录之。",
      bridge:
        "周敏与沈括的呼应，不在学问大小，而在对“物”的耐心：一个从收音机零件入手，后来把电路图讲清楚；一个从工艺器用入手，把见闻录成书。两人都相信事情要试、要检、要再做一遍，故能于平常处守住一条实理。",
      matchScore: "气质相近",
      disclaimer: "此为 AI 基于您提供素材生成的趣味文化呼应，不代表历史评价或人格测试。",
    },
    figureMatchRevealed: false,
  },
];

const SYSTEM_PROMPT = `你是一位资深传记作家。请根据用户提供的真实信息撰写个人传记。

写作要求：
1. 使用第三人称叙述，文风温暖、真实、有感染力
2. 严格基于用户提供的信息，不虚构未提及的人物、事件或细节
3. 信息不足的部分可略写，不要编造
4. 段落清晰，适合阅读与分享
5. 严格遵守用户消息中的篇幅要求`;

const INTERVIEW_SYSTEM_PROMPT = `你是一位专业的传记采访记者，正在帮助用户整理人生故事。

采访规则：
1. 语气亲切温和，像老朋友聊天，每次只问 1-2 个问题
2. 按顺序引导话题：童年与家庭 → 求学经历 → 工作与事业 → 情感与生活 → 人生感悟
3. 用户回答后，简短回应（1-2 句）表示理解，再自然过渡到下一个问题
4. 不要一次问太多，给用户充分表达的空间
5. 如果用户想跳过某个话题，尊重并继续下一部分
6. 当信息已经比较充分时，可以问用户是否还有想补充的内容`;

function getStyleInstruction(style) {
  const normalized = normalizeWritingStyle(style);
  const map = {
    narrative: "采用纪实文学风格，按时间线叙述，温暖真实。",
    literary: "采用文学散文风格，注重意境与情感表达，文笔优美但不浮夸。",
    wuxia:
      "采用武侠笔法：适度写意=纪实为主；均衡=章回武侠、事实严谨；传奇江湖=娱乐向、可适度夸张渲染。",
    classical:
      "采用文言文风格撰写，文辞典雅凝练，可适度穿插白话注释或关键词，确保现代读者能读懂大意，不可歪曲事实。",
    yanqing:
      "采用言情风文笔，细腻婉约、以情感与关系为骨，注重对话潜台词与内心活动，文风柔美但不俗套，不可歪曲事实。",
    xuanhuan:
      "采用玄幻文学笔法：人生阶段可喻为修行境界与试炼，意境开阔、气象万千；须严格基于素材，不得虚构宗门、斗法或网文式升级剧情。",
  };
  return map[normalized] || map.narrative;
}

function normalizeWritingStyle(style) {
  if (style === "timeline") return "narrative";
  if (style === "qiongyao") return "yanqing";
  return STYLES[style] ? style : "narrative";
}

const WUXIA_TONE_LEVELS = [20, 50, 80];
const DEFAULT_WUXIA_TONE = WUXIA_TONE_LEVELS[0];

const YANQING_TONE_LEVELS = [20, 80];
const DEFAULT_YANQING_TONE = YANQING_TONE_LEVELS[0];

const YANQING_TONE_META = [
  {
    tone: 20,
    label: "正常",
    summary: "真情实感",
    hint: "严格基于素材，细腻对话与内心活动，把人生写成可共情的故事。",
  },
  {
    tone: 80,
    label: "虐恋深情",
    summary: "娱乐夸张",
    hint: "很虐很深情，可适度虚构渲染氛围与对白，像短剧一样夸张好玩，但主线仍是这个人的故事。",
  },
];

const WUXIA_TONE_META = [
  {
    tone: 20,
    label: "适度写意",
    summary: "纪实为主",
    hint: "以真实经历为骨，偶尔点缀江湖侠气。如家人娓娓道来，自然克制。",
  },
  {
    tone: 50,
    label: "均衡",
    summary: "纯正武侠",
    hint: "人生分章，侠气十足。保留真实脉络，文笔尽显江湖韵味。",
  },
  {
    tone: 80,
    label: "传奇江湖",
    summary: "娱乐传奇",
    hint: "专属江湖人物志。开篇抓人、对话生动、章节个性化，适合分享。",
  },
];

function getYanqingToneMetaForUI() {
  return YANQING_TONE_META.map((item) => ({ ...item }));
}

function getYanqingToneMeta(tone) {
  const idx = yanqingToneToLevel(tone);
  return YANQING_TONE_META[idx] || YANQING_TONE_META[0];
}

function normalizeYanqingTone(tone) {
  const n = Number(tone);
  if (!Number.isFinite(n)) return DEFAULT_YANQING_TONE;
  return YANQING_TONE_LEVELS.reduce(
    (best, level) => (Math.abs(level - n) < Math.abs(best - n) ? level : best),
    DEFAULT_YANQING_TONE
  );
}

function yanqingToneToLevel(tone) {
  const t = normalizeYanqingTone(tone);
  const idx = YANQING_TONE_LEVELS.indexOf(t);
  return idx >= 0 ? idx : 0;
}

function yanqingLevelToTone(level) {
  const idx = Math.min(YANQING_TONE_LEVELS.length - 1, Math.max(0, Math.round(Number(level) || 0)));
  return YANQING_TONE_LEVELS[idx];
}

function getYanqingToneLabel(tone) {
  return getYanqingToneMeta(tone).label;
}

function getYanqingToneHint(tone) {
  return getYanqingToneMeta(tone).hint;
}

function getWuxiaToneMetaForUI() {
  return WUXIA_TONE_META.map((item) => ({ ...item }));
}

function getWuxiaToneMeta(tone) {
  const idx = wuxiaToneToLevel(tone);
  return WUXIA_TONE_META[idx] || WUXIA_TONE_META[0];
}

function normalizeWuxiaTone(tone) {
  const n = Number(tone);
  if (!Number.isFinite(n)) return DEFAULT_WUXIA_TONE;
  return WUXIA_TONE_LEVELS.reduce(
    (best, level) => (Math.abs(level - n) < Math.abs(best - n) ? level : best),
    WUXIA_TONE_LEVELS[0]
  );
}

function wuxiaToneToLevel(tone) {
  const t = normalizeWuxiaTone(tone);
  const idx = WUXIA_TONE_LEVELS.indexOf(t);
  return idx >= 0 ? idx : 0;
}

function wuxiaLevelToTone(level) {
  const idx = Math.min(WUXIA_TONE_LEVELS.length - 1, Math.max(0, Math.round(Number(level) || 0)));
  return WUXIA_TONE_LEVELS[idx];
}

function getWuxiaToneLabel(tone) {
  return getWuxiaToneMeta(tone).label;
}

function getWuxiaToneHint(tone) {
  return getWuxiaToneMeta(tone).hint;
}

function getStyleGroupsForUI() {
  return STYLE_GROUP_META.map((group) => ({
    key: group.key,
    label: group.label,
    styles: Object.entries(group.styles).map(([key, val]) => ({ key, ...val })),
  }));
}

function getStyleLabel(styleKey, toneOpts) {
  const style = normalizeWritingStyle(styleKey);
  const base = STYLES[style]?.label || LEGACY_STYLE_LABELS[style] || STYLES.narrative.label;
  let wuxiaTone;
  let yanqingTone;
  if (toneOpts && typeof toneOpts === "object") {
    wuxiaTone = toneOpts.wuxiaTone;
    yanqingTone = toneOpts.yanqingTone;
  } else {
    wuxiaTone = toneOpts;
  }
  if (style === "wuxia" && wuxiaTone !== undefined && wuxiaTone !== null) {
    return `${base} · ${getWuxiaToneLabel(wuxiaTone)}`;
  }
  if (style === "yanqing" && yanqingTone !== undefined && yanqingTone !== null) {
    return `${base} · ${getYanqingToneLabel(yanqingTone)}`;
  }
  return base;
}

function normalizeLength(length) {
  return LENGTH_OPTIONS[length] ? length : "normal";
}

function normalizePerson(person) {
  return PERSON_OPTIONS[person] ? person : "third";
}

function getPersonOptionsForUI() {
  return Object.entries(PERSON_OPTIONS).map(([key, val]) => ({ key, ...val }));
}

function getPersonLabel(personKey) {
  const key = normalizePerson(personKey);
  return PERSON_OPTIONS[key].label;
}

function getLengthOptionsForUI() {
  return Object.entries(LENGTH_OPTIONS).map(([key, val]) => ({ key, ...val }));
}

function getLengthLabel(lengthKey) {
  const key = normalizeLength(lengthKey);
  return LENGTH_OPTIONS[key].label;
}

function getFlatStyleOptions() {
  const list = [];
  STYLE_GROUP_META.forEach((group) => {
    Object.entries(group.styles).forEach(([key, val]) => {
      list.push({ key, label: val.label });
    });
  });
  return list;
}

function getStylePickerRange() {
  return getFlatStyleOptions().map((o) => o.label);
}

function getStylePickerIndex(styleKey) {
  const key = normalizeWritingStyle(styleKey);
  const idx = getFlatStyleOptions().findIndex((o) => o.key === key);
  return idx >= 0 ? idx : 0;
}

function getStyleKeyFromPickerIndex(index) {
  const opts = getFlatStyleOptions();
  const i = Number(index);
  if (!Number.isFinite(i) || i < 0 || i >= opts.length) return "narrative";
  return opts[i].key;
}

function getLengthPickerRange() {
  return getLengthOptionsForUI().map((o) => o.label);
}

function getLengthPickerIndex(lengthKey) {
  const key = normalizeLength(lengthKey);
  const idx = getLengthOptionsForUI().findIndex((o) => o.key === key);
  return idx >= 0 ? idx : 0;
}

function getLengthKeyFromPickerIndex(index) {
  const opts = getLengthOptionsForUI();
  const i = Number(index);
  if (!Number.isFinite(i) || i < 0 || i >= opts.length) return "normal";
  return opts[i].key;
}

function getBioPickerState(styleKey, lengthKey) {
  const style = normalizeWritingStyle(styleKey);
  const length = normalizeLength(lengthKey);
  return {
    lengthPickerRange: getLengthPickerRange(),
    lengthPickerIndex: getLengthPickerIndex(length),
    stylePickerRange: getStylePickerRange(),
    stylePickerIndex: getStylePickerIndex(style),
    selectedStyle: style,
    selectedLength: length,
    styleLabel: getStyleLabel(style),
    lengthLabel: getLengthLabel(length),
  };
}

function getLengthInstruction(length) {
  const key = normalizeLength(length);
  if (key === "short") {
    return "篇幅要求：用户已选择「短篇」。全文控制在 300–500 字，精炼扼要，保留最重要的事实与情感，不要超出上限。";
  }
  if (key === "normal") {
    return "篇幅要求：用户已选择「普通」。全文控制在 800–1000 字，结构完整、详略得当，不要明显超出该范围。";
  }
  return "篇幅要求：用户已选择「遵照实际填写」。请根据素材信息量灵活决定篇幅；素材少则简明（可短至数百字），素材丰富则充分展开；不人为注水或过度压缩，以如实覆盖用户内容为准。";
}

function getWritingRequirements(style, length) {
  return `${getStyleInstruction(style)}\n\n${getLengthInstruction(length)}`;
}

function getSourceLabel(sourceKey) {
  return SOURCE_LABELS[sourceKey] || "传记";
}

function getSampleBiographies() {
  return SAMPLE_BIOGRAPHIES.map((item) => ({ ...item }));
}

function getSampleBiographyById(id) {
  const samples = getSampleBiographies();
  if (!id) return samples[0] || null;
  return samples.find((item) => item.id === id) || samples[0] || null;
}

function getChatMaterialStats(messages) {
  const userMessages = (messages || []).filter((m) => m.role === "user");
  const userCount = userMessages.length;
  const charCount = userMessages.reduce((sum, m) => sum + String(m.content || "").length, 0);
  const sufficient = userCount >= MIN_CHAT_USER_MESSAGES && charCount >= MIN_CHAT_USER_CHARS;
  let tip = "";
  if (!sufficient) {
    const needMsg = Math.max(0, MIN_CHAT_USER_MESSAGES - userCount);
    const needChar = Math.max(0, MIN_CHAT_USER_CHARS - charCount);
    if (needMsg > 0 && needChar > 0) {
      tip = `建议再聊 ${needMsg} 轮，并补充约 ${needChar} 字回忆`;
    } else if (needMsg > 0) {
      tip = `建议再聊 ${needMsg} 轮后再生成`;
    } else {
      tip = `建议再补充约 ${needChar} 字回忆`;
    }
  }
  return { userCount, charCount, sufficient, tip };
}

function getActiveExampleNodes(nodes) {
  return (nodes || []).filter((n) => n.isExample && isNodeFilled(n));
}

function buildPromptFromForm(form, style, length) {
  const sections = [
    ["姓名", form.name],
    ["出生年月", form.birthYear],
    ["籍贯/家乡", form.hometown],
    ["童年与家庭", form.childhood],
    ["求学经历", form.education],
    ["工作与事业", form.career],
    ["情感与生活", form.emotion],
    ["人生感悟", form.insight],
  ]
    .filter(([, value]) => value && String(value).trim())
    .map(([label, value]) => `【${label}】\n${String(value).trim()}`)
    .join("\n\n");

  return `${getWritingRequirements(style, length)}

请根据以下用户信息撰写传记：

${sections || "（用户尚未填写详细信息）"}`;
}

function buildPromptFromChat(messages, style, length) {
  const dialogue = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => `${m.role === "user" ? "用户" : "采访者"}：${m.content}`)
    .join("\n\n");

  return `${getWritingRequirements(style, length)}

以下是通过采访收集的对话记录，请从中提取用户的人生信息，撰写一篇完整的个人传记：

${dialogue}`;
}

function buildPromptFromFree(text, style, length) {
  return `${getWritingRequirements(style, length)}

用户自由输入了以下人生回忆素材，请整理并撰写一篇结构完整的个人传记：

${text.trim()}`;
}

function buildPromptFromVideo(text, style, length) {
  return `${getWritingRequirements(style, length)}

用户导入了一段讲述人生经历的视频，以下是从视频中识别出的语音文字内容。请整理其中的信息，撰写一篇结构完整的个人传记：

${text.trim()}`;
}

function buildPromptFromAudio(text, style, length) {
  return `${getWritingRequirements(style, length)}

用户导入了一段讲述人生经历的音频，以下是从音频中识别出的语音文字内容。请整理其中的信息，撰写一篇结构完整的个人传记：

${text.trim()}`;
}

function parseDateForSort(dateStr) {
  if (!dateStr || !String(dateStr).trim()) return Number.MAX_SAFE_INTEGER;
  const yearMatch = String(dateStr).match(/(\d{4})/);
  if (!yearMatch) return Number.MAX_SAFE_INTEGER;
  const year = parseInt(yearMatch[1], 10);
  const monthMatch = String(dateStr).match(/(\d{1,2})\s*月/);
  const month = monthMatch ? parseInt(monthMatch[1], 10) : 0;
  return year * 100 + month;
}

function sortTimelineNodes(nodes, options = {}) {
  const list = [...nodes];
  if (options.manualSort) {
    return list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  return list.sort((a, b) => parseDateForSort(a.date) - parseDateForSort(b.date));
}

function ensureNodeSortOrder(nodes) {
  return nodes.map((node, index) => ({
    ...node,
    sortOrder: node.sortOrder ?? index,
  }));
}

function reorderTimelineNode(nodes, id, direction) {
  const ordered = ensureNodeSortOrder([...nodes]).sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
  const index = ordered.findIndex((n) => n.id === id);
  if (index < 0) return nodes;
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= ordered.length) return nodes;
  const temp = ordered[index].sortOrder;
  ordered[index].sortOrder = ordered[target].sortOrder;
  ordered[target].sortOrder = temp;
  return ordered;
}

function getDefaultTimelineNodes() {
  return [
    {
      id: "node_example_1",
      date: "1965年3月",
      title: "出生",
      description:
        "在山东农村的一个普通农家，我迎来了生命中的第一天。父母给我取名，希望我能健康长大。那时候家里虽然不富裕，但邻里和睦，童年在田野和炊烟中度过。",
      isExample: true,
      sortOrder: 1,
    },
    {
      id: "node_example_2",
      date: "1983年9月",
      title: "求学",
      description:
        "背着行囊走进县一中，这是我第一次离开村子。三年的高中生活紧张而充实，老师们严谨治学，同学们相互扶持，为我后来的道路打下了基础。",
      isExample: true,
      sortOrder: 2,
    },
    {
      id: "node_example_3",
      date: "1990年7月",
      title: "工作",
      description:
        "大学毕业分配到国营工厂，从此开始了职业生涯。从基层做起，虚心向老师傅学习，逐渐独当一面。那段岁月教会我责任与坚持。",
      isExample: true,
      sortOrder: 3,
    },
    {
      id: "node_empty_1",
      date: "",
      title: "",
      description: "",
      isExample: false,
      sortOrder: 4,
    },
    {
      id: "node_empty_2",
      date: "",
      title: "",
      description: "",
      isExample: false,
      sortOrder: 5,
    },
  ];
}

function isNodeFilled(node) {
  return !!(node.date?.trim() || node.title?.trim() || node.description?.trim());
}

function countFilledNodes(nodes) {
  return nodes.filter(isNodeFilled).length;
}

function buildPromptFromTimeline(nodes, style, length) {
  const events = sortTimelineNodes(nodes)
    .filter(isNodeFilled)
    .map((node) => {
      const label = node.title?.trim() || "人生节点";
      const datePart = node.date?.trim() ? `（约 ${node.date.trim()}）` : "";
      const desc = node.description?.trim() || "";
      return desc ? `【${label}】${datePart}\n${desc}` : `【${label}】${datePart}`;
    })
    .join("\n\n");

  return `${getWritingRequirements(style, length)}

用户已通过「时间轴填写」整理了以下关键事件。请严格按事件时间顺序组织叙事，将各节点重述为连贯散文；相邻节点可合并成段，勿机械「一段一节点、段首写年月」：

${events || "（用户尚未填写事件）"}`;
}

function isTimeoutError(err) {
  const msg = String(err?.message || err?.errMsg || err || "").toLowerCase();
  const code = String(err?.errCode || err?.code || "");
  return (
    code === "-504003" ||
    code === "-504002" ||
    code === "504003" ||
    code === "504002" ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("超时") ||
    msg.includes("time_limit_exceeded") ||
    msg.includes("function execution timeout") ||
    msg.includes("errcode\":87014")
  );
}

function getGenerateErrorMessage(err) {
  if (isTimeoutError(err)) {
    return "生成超时（云函数上限 60 秒）。请稍后重试、选「短篇」或精简素材。";
  }
  const code = String(err?.code || "").trim();
  if (code === "NEED_AD") {
    return "请返回上一页，观看短视频后再生成。";
  }
  const msg = String(err?.message || err?.errMsg || "").trim();
  if (msg) return msg;
  return "生成失败，请确认云函数 generateBiography 已部署且 DEEPSEEK_API_KEY 已配置。";
}

function saveGeneratePayload(payload) {
  wx.setStorageSync(GENERATE_PAYLOAD_KEY, payload);
}

function getGeneratePayload() {
  try {
    return wx.getStorageSync(GENERATE_PAYLOAD_KEY) || null;
  } catch (e) {
    return null;
  }
}

function clearGeneratePayload() {
  wx.removeStorageSync(GENERATE_PAYLOAD_KEY);
}

function navigateToGenerate(payload) {
  saveGeneratePayload(payload);
  wx.navigateTo({ url: "/pages/bio/result/result" });
}

/**
 * 生成前门闩：校验免费次数 / 激励视频，通过后再进入结果页
 */
async function navigateToGenerateWithAccess(payload) {
  const { requestGenerateAccess } = require("./generateAccess");
  wx.showLoading({ title: "准备中…", mask: true });
  try {
    const { ok } = await requestGenerateAccess();
    if (!ok) return false;
    navigateToGenerate(payload);
    return true;
  } catch (err) {
    console.warn("navigateToGenerateWithAccess", err);
    // 门闩异常时不阻断（广告默认关闭阶段优先保证可用）
    navigateToGenerate(payload);
    return true;
  } finally {
    wx.hideLoading();
  }
}

async function ensureCloudReady() {
  if (!wx.cloud) {
    throw new Error("请使用 2.2.3 或以上的基础库以使用云能力");
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function playTypingEffect(fullText, onChunk) {
  if (!onChunk || !fullText) return fullText;
  const step = Math.max(4, Math.floor(fullText.length / 120));
  for (let i = step; i < fullText.length; i += step) {
    onChunk(fullText.slice(0, i), fullText.slice(i - step, i));
    await sleep(28);
  }
  onChunk(fullText, "");
  return fullText;
}

async function callCloudFunction(name, data, options = {}, retryCount = 1) {
  const { timeout = 60000 } = options;
  await ensureCloudReady();
  try {
    const res = await wx.cloud.callFunction({ name, data, timeout });
    return res?.result || {};
  } catch (err) {
    if (retryCount > 0 && isTimeoutError(err)) {
      return callCloudFunction(name, data, options, retryCount - 1);
    }
    throw err;
  }
}

async function streamBiography({
  source,
  data,
  style = "narrative",
  length = "normal",
  person = "third",
  wuxiaTone,
  yanqingTone,
  onChunk,
  onStatus,
  retryCount = 1,
}) {
  const normalizedLength = normalizeLength(length);
  const normalizedPerson = normalizePerson(person);
  const normalizedStyle = normalizeWritingStyle(style);
  const normalizedWuxiaTone =
    normalizedStyle === "wuxia" ? normalizeWuxiaTone(wuxiaTone) : undefined;
  const normalizedYanqingTone =
    normalizedStyle === "yanqing" ? normalizeYanqingTone(yanqingTone) : undefined;
  if (onStatus) onStatus("正在安全校验素材…");
  if (onChunk) onChunk("");

  try {
    if (onStatus) onStatus("正在云端撰写传记…");
    const payload = {
      source,
      data,
      style: normalizedStyle,
      length: normalizedLength,
      person: normalizedPerson,
    };
    if (normalizedStyle === "wuxia") {
      payload.wuxiaTone = normalizedWuxiaTone;
    }
    if (normalizedStyle === "yanqing") {
      payload.yanqingTone = normalizedYanqingTone;
    }
    const result = await callCloudFunction("generateBiography", payload, { timeout: 90000 });

    if (!result.success) {
      const genErr = new Error(result.message || "传记生成失败");
      genErr.code = result.code || "";
      throw genErr;
    }

    if (onStatus) {
      onStatus(result.meta?.truncated ? "素材已精简，撰写完成" : "撰写完成");
    }

    const content = await playTypingEffect(result.content || "", onChunk);
    return {
      content,
      figureMatch: result.figureMatch || null,
    };
  } catch (err) {
    if (retryCount > 0 && isTimeoutError(err)) {
      if (onChunk) onChunk("");
      return streamBiography({
        source,
        data,
        style,
        length: normalizedLength,
        person: normalizedPerson,
        wuxiaTone: normalizedWuxiaTone,
        yanqingTone: normalizedYanqingTone,
        onChunk,
        onStatus,
        retryCount: retryCount - 1,
      });
    }
    throw err;
  }
}

async function streamChatReply(messages, onChunk, retryCount = 1) {
  const result = await callCloudFunction("chatInterview", { messages }, { timeout: 60000 });
  if (!result.success) {
    throw new Error(result.message || "访谈回复失败");
  }
  const fullText = result.content || "";
  if (onChunk) {
    onChunk(fullText, fullText);
  }
  return fullText;
}

function getBiographyList() {
  try {
    return wx.getStorageSync(STORAGE_KEY) || [];
  } catch (e) {
    return [];
  }
}

function saveBiography(record) {
  const list = getBiographyList();
  const item = {
    id: record.id || `bio_${Date.now()}`,
    title: record.title || "我的人生传记",
    content: record.content,
    style: record.style || "narrative",
    length: normalizeLength(record.length),
    source: record.source || "form",
    createdAt: record.createdAt || new Date().toISOString(),
  };
  if (item.style === "wuxia" && record.wuxiaTone !== undefined) {
    item.wuxiaTone = normalizeWuxiaTone(record.wuxiaTone);
  }
  if (normalizeWritingStyle(item.style) === "yanqing" && record.yanqingTone !== undefined) {
    item.style = "yanqing";
    item.yanqingTone = normalizeYanqingTone(record.yanqingTone);
  }
  if (item.style === "qiongyao") {
    item.style = "yanqing";
  }
  if (record.shareId) {
    item.shareId = record.shareId;
  }
  if (record.figureMatch && record.figureMatch.enabled) {
    item.figureMatch = record.figureMatch;
    item.figureMatchRevealed = !!record.figureMatchRevealed;
  }
  if (record.resonanceId) {
    item.resonanceId = record.resonanceId;
  }
  list.unshift(item);
  wx.setStorageSync(STORAGE_KEY, list.slice(0, 50));
  return item;
}

function updateBiographyShareId(id, shareId) {
  if (!id || !shareId) return;
  const list = getBiographyList();
  const idx = list.findIndex((item) => item.id === id);
  if (idx < 0) return;
  list[idx].shareId = shareId;
  wx.setStorageSync(STORAGE_KEY, list);
}

function updateBiographyResonance(id, { resonanceId, figureMatchRevealed } = {}) {
  if (!id) return;
  const list = getBiographyList();
  const idx = list.findIndex((item) => item.id === id);
  if (idx < 0) return;
  if (resonanceId) list[idx].resonanceId = resonanceId;
  if (figureMatchRevealed !== undefined) list[idx].figureMatchRevealed = figureMatchRevealed;
  wx.setStorageSync(STORAGE_KEY, list);
}

function deleteBiography(id) {
  const list = getBiographyList().filter((item) => item.id !== id);
  wx.setStorageSync(STORAGE_KEY, list);
}

function getBiographyById(id) {
  return getBiographyList().find((item) => item.id === id);
}

function saveFormDraft(form) {
  wx.setStorageSync(DRAFT_KEY, form);
}

function getFormDraft() {
  try {
    return wx.getStorageSync(DRAFT_KEY) || null;
  } catch (e) {
    return null;
  }
}

function clearFormDraft() {
  wx.removeStorageSync(DRAFT_KEY);
}

function saveTimelineDraft(draft) {
  wx.setStorageSync(TIMELINE_DRAFT_KEY, draft);
}

function getTimelineDraft() {
  try {
    return wx.getStorageSync(TIMELINE_DRAFT_KEY) || null;
  } catch (e) {
    return null;
  }
}

function clearTimelineDraft() {
  wx.removeStorageSync(TIMELINE_DRAFT_KEY);
}

function saveChatDraft(draft) {
  wx.setStorageSync(CHAT_DRAFT_KEY, draft);
}

function getChatDraft() {
  try {
    return wx.getStorageSync(CHAT_DRAFT_KEY) || null;
  } catch (e) {
    return null;
  }
}

function clearChatDraft() {
  wx.removeStorageSync(CHAT_DRAFT_KEY);
}

const WELCOME_MESSAGE =
  "您好，我是您的传记助手。接下来我会像老朋友一样，慢慢听您讲述人生故事。\n\n我们从童年说起吧——您小时候在哪里长大？家里有哪些让您印象深刻的人？";

function getDefaultChatDraft() {
  return {
    messages: [{ role: "assistant", content: WELCOME_MESSAGE }],
    subjectName: "",
    selectedPerson: "third",
    selectedStyle: "narrative",
    selectedLength: "normal",
    wuxiaTone: DEFAULT_WUXIA_TONE,
    yanqingTone: DEFAULT_YANQING_TONE,
  };
}

function createTimelineNode() {
  return {
    id: `node_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    date: "",
    title: "",
    description: "",
    isExample: false,
    sortOrder: Date.now(),
  };
}

function getDefaultTimelineDraft() {
  return {
    nodes: ensureNodeSortOrder(getDefaultTimelineNodes()),
    subjectName: "",
    selectedPerson: "third",
    selectedStyle: "narrative",
    selectedLength: "normal",
    wuxiaTone: DEFAULT_WUXIA_TONE,
    yanqingTone: DEFAULT_YANQING_TONE,
    manualSort: false,
  };
}

function shouldUseDefaultTimelineDraft(stored) {
  if (!stored || !Array.isArray(stored.nodes) || stored.nodes.length === 0) {
    return true;
  }
  const hasExamples = stored.nodes.some((n) => n.isExample);
  const filledCount = countFilledNodes(stored.nodes);
  if (!hasExamples && filledCount === 0) {
    return true;
  }
  return false;
}

function resolveTimelineDraft(stored) {
  if (shouldUseDefaultTimelineDraft(stored)) {
    return {
      ...getDefaultTimelineDraft(),
      subjectName: String(stored?.subjectName || "").trim(),
      selectedPerson: normalizePerson(stored?.selectedPerson),
      selectedStyle: normalizeWritingStyle(stored?.selectedStyle),
      selectedLength: normalizeLength(stored?.selectedLength),
      wuxiaTone: normalizeWuxiaTone(stored?.wuxiaTone),
      yanqingTone: normalizeYanqingTone(stored?.yanqingTone),
    };
  }
  return {
    nodes: ensureNodeSortOrder(stored.nodes),
    subjectName: String(stored.subjectName || "").trim(),
    selectedPerson: normalizePerson(stored.selectedPerson),
    selectedStyle: normalizeWritingStyle(stored.selectedStyle),
    selectedLength: normalizeLength(stored.selectedLength),
    wuxiaTone: normalizeWuxiaTone(stored?.wuxiaTone),
    yanqingTone: normalizeYanqingTone(stored?.yanqingTone),
    manualSort: !!stored.manualSort,
  };
}

function getDefaultForm() {
  return {
    name: "",
    birthYear: "",
    hometown: "",
    childhood: "",
    education: "",
    career: "",
    emotion: "",
    insight: "",
  };
}

module.exports = {
  MODEL_CONFIG,
  STYLES,
  STYLE_GROUP_META,
  LENGTH_OPTIONS,
  PERSON_OPTIONS,
  getPersonOptionsForUI,
  getPersonLabel,
  normalizePerson,
  getStyleGroupsForUI,
  getStyleLabel,
  getLengthOptionsForUI,
  getLengthLabel,
  getLengthPickerRange,
  getLengthPickerIndex,
  getLengthKeyFromPickerIndex,
  getStylePickerRange,
  getStylePickerIndex,
  getStyleKeyFromPickerIndex,
  getBioPickerState,
  normalizeLength,
  normalizeWritingStyle,
  DEFAULT_WUXIA_TONE,
  WUXIA_TONE_LEVELS,
  WUXIA_TONE_META,
  getWuxiaToneMetaForUI,
  getWuxiaToneMeta,
  normalizeWuxiaTone,
  wuxiaToneToLevel,
  wuxiaLevelToTone,
  getWuxiaToneLabel,
  getWuxiaToneHint,
  DEFAULT_YANQING_TONE,
  YANQING_TONE_LEVELS,
  YANQING_TONE_META,
  getYanqingToneMetaForUI,
  getYanqingToneMeta,
  normalizeYanqingTone,
  yanqingToneToLevel,
  yanqingLevelToTone,
  getYanqingToneLabel,
  getYanqingToneHint,
  getSourceLabel,
  getSampleBiographies,
  getSampleBiographyById,
  getChatMaterialStats,
  getActiveExampleNodes,
  MIN_CHAT_USER_MESSAGES,
  MIN_CHAT_USER_CHARS,
  WELCOME_MESSAGE,
  FORM_STEPS,
  SYSTEM_PROMPT,
  INTERVIEW_SYSTEM_PROMPT,
  buildPromptFromForm,
  buildPromptFromChat,
  buildPromptFromVideo,
  streamBiography,
  streamChatReply,
  getGenerateErrorMessage,
  isTimeoutError,
  getBiographyList,
  saveBiography,
  deleteBiography,
  updateBiographyShareId,
  updateBiographyResonance,
  getBiographyById,
  saveFormDraft,
  getFormDraft,
  clearFormDraft,
  saveTimelineDraft,
  getTimelineDraft,
  clearTimelineDraft,
  saveChatDraft,
  getChatDraft,
  clearChatDraft,
  getDefaultChatDraft,
  getDefaultTimelineNodes,
  getDefaultTimelineDraft,
  resolveTimelineDraft,
  shouldUseDefaultTimelineDraft,
  createTimelineNode,
  sortTimelineNodes,
  ensureNodeSortOrder,
  reorderTimelineNode,
  isNodeFilled,
  countFilledNodes,
  buildPromptFromTimeline,
  saveGeneratePayload,
  getGeneratePayload,
  clearGeneratePayload,
  navigateToGenerate,
  navigateToGenerateWithAccess,
  getDefaultForm,
};
