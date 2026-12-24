// Server settings, all from environment variables. See .env.example.

function num(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return process.env[name] && Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const config = {
  get mongoUri() { return process.env.MONGODB_URI ?? ''; },
  get mongoDb() { return process.env.MONGODB_DB || 'truequotehomes'; },

  get openaiKey() { return process.env.OPENAI_API_KEY ?? ''; },
  get openaiBase() { return process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'; },
  get gptModel() { return process.env.GPT_MODEL || 'gpt-6.1-terra'; },
  /** none | minimal | low | medium | high. Empty leaves the model's own default. */
  get gptEffort() { return process.env.GPT_REASONING_EFFORT ?? 'low'; },
  get gptDailyUsd() { return num('GPT_DAILY_LIMIT_USD', 5); },
  /** Model price in USD per million tokens. Change these with GPT_MODEL. */
  get gptPriceIn() { return num('GPT_PRICE_INPUT', 1); },
  get gptPriceOut() { return num('GPT_PRICE_OUTPUT', 5); },

  get resendKey() { return process.env.RESEND_API_KEY ?? ''; },
  get resendBase() { return process.env.RESEND_BASE_URL || 'https://api.resend.com'; },
  get resendWebhookSecret() { return process.env.RESEND_WEBHOOK_SECRET ?? ''; },
  get emailFrom() { return process.env.EMAIL_FROM || 'TrueQuote Homes <reports@truequotehomes.com>'; },
  /** Legal name and postal address for the email footer. */
  get businessLine() { return process.env.BUSINESS_LINE ?? ''; },

  get cronSecret() { return process.env.CRON_SECRET ?? ''; },
  get dailyReports() { return num('FINDER_DAILY_REPORTS', 500); },

  /**
   * Preview sites are click-through only: nothing is saved, sent or billed, whatever keys they inherit.
   * Set FINDER_PREVIEW_LIVE=1 on a preview that has its own test database to try the full journey.
   */
  get demo() { return process.env.VERCEL_ENV === 'preview' && process.env.FINDER_PREVIEW_LIVE !== '1'; },
};
