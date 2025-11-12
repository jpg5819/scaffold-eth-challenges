import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';

/**
 * Discord Forwarder Class
 * Forwards messages to specified Discord channels
 */
export class DiscordForwarder {
  constructor(token, channelIds) {
    this.token = token;
    this.channelIds = Array.isArray(channelIds) ? channelIds : [channelIds];
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
      ]
    });
    this.isReady = false;
  }

  /**
   * Initialize Discord bot
   */
  async connect() {
    return new Promise((resolve, reject) => {
      this.client.once('ready', () => {
        this.isReady = true;
        console.log(`✓ Discord bot logged in as ${this.client.user.tag}`);
        resolve();
      });

      this.client.on('error', (error) => {
        console.error('Discord client error:', error);
      });

      this.client.login(this.token).catch(reject);
    });
  }

  /**
   * Format and send tweet to Discord
   */
  async sendTweet(tweetData, translatedText) {
    if (!this.isReady) {
      throw new Error('Discord bot is not ready. Call connect() first.');
    }

    const embed = this.createEmbed(tweetData, translatedText);

    const results = [];
    for (const channelId of this.channelIds) {
      try {
        const channel = await this.client.channels.fetch(channelId);

        if (!channel || !channel.isTextBased()) {
          throw new Error(`Channel ${channelId} is not a text channel`);
        }

        const message = await channel.send({ embeds: [embed] });
        results.push({ channelId, success: true, messageId: message.id });
        console.log(`✓ Sent to Discord channel: ${channelId}`);
      } catch (error) {
        console.error(`✗ Failed to send to Discord channel ${channelId}:`, error.message);
        results.push({ channelId, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Create Discord embed for tweet
   */
  createEmbed(tweetData, translatedText) {
    const { author, text, url, createdAt } = tweetData;

    const embed = new EmbedBuilder()
      .setColor(0x1DA1F2) // Twitter blue
      .setAuthor({
        name: `${author.name} (@${author.username})`,
        iconURL: `https://unavatar.io/twitter/${author.username}`,
        url: `https://twitter.com/${author.username}`
      })
      .setTitle('🐦 New Tweet')
      .addFields(
        {
          name: '📝 Original (English)',
          value: text.length > 1024 ? text.substring(0, 1021) + '...' : text
        },
        {
          name: '🇨🇳 翻译 (Chinese)',
          value: translatedText.length > 1024 ? translatedText.substring(0, 1021) + '...' : translatedText
        }
      )
      .setURL(url)
      .setTimestamp(new Date(createdAt))
      .setFooter({ text: 'Twitter to Discord Translator' });

    return embed;
  }

  /**
   * Test connection by sending a test message
   */
  async testConnection() {
    if (!this.isReady) {
      throw new Error('Discord bot is not ready. Call connect() first.');
    }

    const testEmbed = new EmbedBuilder()
      .setColor(0x00FF00)
      .setTitle('✅ Connection Test')
      .setDescription('Twitter to Discord Translator is connected and working!')
      .setTimestamp();

    for (const channelId of this.channelIds) {
      try {
        const channel = await this.client.channels.fetch(channelId);
        await channel.send({ embeds: [testEmbed] });
        console.log(`✓ Test message sent to channel: ${channelId}`);
      } catch (error) {
        console.error(`✗ Failed to send test message to ${channelId}:`, error.message);
        throw error;
      }
    }
  }

  /**
   * Send a custom message
   */
  async sendMessage(content, options = {}) {
    if (!this.isReady) {
      throw new Error('Discord bot is not ready. Call connect() first.');
    }

    const results = [];

    for (const channelId of this.channelIds) {
      try {
        const channel = await this.client.channels.fetch(channelId);
        const message = await channel.send({ content, ...options });
        results.push({ channelId, success: true, messageId: message.id });
      } catch (error) {
        console.error(`Failed to send message to ${channelId}:`, error.message);
        results.push({ channelId, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Add a new channel ID to forward messages to
   */
  addChannelId(channelId) {
    if (!this.channelIds.includes(channelId)) {
      this.channelIds.push(channelId);
      console.log(`Added channel ID: ${channelId}`);
    }
  }

  /**
   * Remove a channel ID
   */
  removeChannelId(channelId) {
    const index = this.channelIds.indexOf(channelId);
    if (index > -1) {
      this.channelIds.splice(index, 1);
      console.log(`Removed channel ID: ${channelId}`);
    }
  }

  /**
   * Disconnect the bot
   */
  async disconnect() {
    if (this.client) {
      await this.client.destroy();
      this.isReady = false;
      console.log('Discord bot disconnected');
    }
  }
}
