import TelegramBot from 'node-telegram-bot-api';

/**
 * Telegram Forwarder Class
 * Forwards messages to specified Telegram chats
 */
export class TelegramForwarder {
  constructor(token, chatIds) {
    this.bot = new TelegramBot(token, { polling: false });
    this.chatIds = Array.isArray(chatIds) ? chatIds : [chatIds];
  }

  /**
   * Format and send tweet to Telegram
   */
  async sendTweet(tweetData, translatedText) {
    const message = this.formatMessage(tweetData, translatedText);

    const results = [];
    for (const chatId of this.chatIds) {
      try {
        const result = await this.bot.sendMessage(chatId, message, {
          parse_mode: 'HTML',
          disable_web_page_preview: false
        });
        results.push({ chatId, success: true, messageId: result.message_id });
        console.log(`✓ Sent to Telegram chat: ${chatId}`);
      } catch (error) {
        console.error(`✗ Failed to send to Telegram chat ${chatId}:`, error.message);
        results.push({ chatId, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Format message for Telegram
   */
  formatMessage(tweetData, translatedText) {
    const { author, text, url, createdAt } = tweetData;

    // Create formatted message with both languages
    let message = `🐦 <b>${author.name}</b> (@${author.username})\n\n`;

    // Original tweet (English)
    message += `📝 <b>Original:</b>\n${this.escapeHtml(text)}\n\n`;

    // Translated tweet (Chinese)
    message += `🇨🇳 <b>翻译:</b>\n${this.escapeHtml(translatedText)}\n\n`;

    // Tweet link and timestamp
    message += `🔗 <a href="${url}">View on Twitter</a>\n`;
    message += `⏰ ${new Date(createdAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`;

    return message;
  }

  /**
   * Escape HTML special characters
   */
  escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Test connection by sending a test message
   */
  async testConnection() {
    const testMessage = '✅ Twitter to Telegram Translator is connected!';

    for (const chatId of this.chatIds) {
      try {
        await this.bot.sendMessage(chatId, testMessage);
        console.log(`✓ Test message sent to chat: ${chatId}`);
      } catch (error) {
        console.error(`✗ Failed to send test message to ${chatId}:`, error.message);
        throw error;
      }
    }
  }

  /**
   * Get bot information
   */
  async getBotInfo() {
    try {
      const info = await this.bot.getMe();
      return info;
    } catch (error) {
      console.error('Error getting bot info:', error.message);
      throw error;
    }
  }

  /**
   * Send a custom message
   */
  async sendMessage(text, options = {}) {
    const results = [];

    for (const chatId of this.chatIds) {
      try {
        const result = await this.bot.sendMessage(chatId, text, options);
        results.push({ chatId, success: true, messageId: result.message_id });
      } catch (error) {
        console.error(`Failed to send message to ${chatId}:`, error.message);
        results.push({ chatId, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Add a new chat ID to forward messages to
   */
  addChatId(chatId) {
    if (!this.chatIds.includes(chatId)) {
      this.chatIds.push(chatId);
      console.log(`Added chat ID: ${chatId}`);
    }
  }

  /**
   * Remove a chat ID
   */
  removeChatId(chatId) {
    const index = this.chatIds.indexOf(chatId);
    if (index > -1) {
      this.chatIds.splice(index, 1);
      console.log(`Removed chat ID: ${chatId}`);
    }
  }
}
