/**
 * Telegram integration interface.
 * Configure via env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
 * If not configured, functions are no-ops and the app keeps working.
 * No fake "sent" notifications are shown to users.
 */
export interface TelegramConfig { token?: string; chatId?: string }
export function telegramConfig(): TelegramConfig {
  return { token: process.env.TELEGRAM_BOT_TOKEN, chatId: process.env.TELEGRAM_CHAT_ID };
}
export function isTelegramConfigured(): boolean {
  const c = telegramConfig(); return Boolean(c.token && c.chatId);
}
export async function sendTelegram(message: string): Promise<{ sent: boolean; reason?: string }> {
  const c = telegramConfig();
  if (!c.token || !c.chatId) return { sent: false, reason: "Telegram не настроен (нет TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)" };
  try {
    const res = await fetch(`https://api.telegram.org/bot${c.token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: c.chatId, text: message }),
    });
    return { sent: res.ok };
  } catch (e) { return { sent: false, reason: String(e) }; }
}
export const telegramEvents = {
  newLead: (n: string, name: string, total: number) => `Новая заявка ${n} от ${name} на ${total} ₽`,
  lowStock: (sku: string, qty: number) => `Низкий остаток: ${sku} — ${qty} шт.`,
  newPayment: (name: string, amount: number) => `Новая оплата: ${name} — ${amount} ₽`,
};
