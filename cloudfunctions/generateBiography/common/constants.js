const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEEPSEEK_MODEL = "deepseek-flash";

const TRUNCATE_LIMITS = {
  short: 3500,
  normal: 5500,
  adaptive: 7000,
};

const RATE_LIMITS = {
  biography: { perHour: 15, perDay: 60 },
  chat: { perHour: 80, perDay: 300 },
};

const AUDIT_COLLECTION = "bio_audit_log";
const RATE_LIMIT_COLLECTION = "bio_rate_limit";
const GENERATE_QUOTA_COLLECTION = "bio_generate_quota";
const FIGURE_RECENT_COLLECTION = "bio_figure_recent";
const FIGURE_HEAT_COLLECTION = "bio_figure_heat";

/** 新用户累计免费生成次数（按 openid，非每日重置） */
const FREE_GENERATE_LIMIT = 3;

module.exports = {
  DEEPSEEK_API_URL,
  DEEPSEEK_MODEL,
  TRUNCATE_LIMITS,
  RATE_LIMITS,
  AUDIT_COLLECTION,
  RATE_LIMIT_COLLECTION,
  GENERATE_QUOTA_COLLECTION,
  FREE_GENERATE_LIMIT,
  FIGURE_RECENT_COLLECTION,
  FIGURE_HEAT_COLLECTION,
};
