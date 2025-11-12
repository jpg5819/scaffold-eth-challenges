import dotenv from 'dotenv';
import { TwitterMonitor } from './twitterMonitor.js';
import { Translator } from './translator.js';
import { TelegramForwarder } from './telegramForwarder.js';
import { DiscordForwarder } from './discordForwarder.js';

// Load environment variables
dotenv.config();

/**
 * Main Application Class
 */
class TwitterToTelegramTranslator {
  constructor() {
    this.config = this.loadConfig();
    this.validateConfig();
  }

  /**
   * Load configuration from environment variables
   */
  loadConfig() {
    return {
      twitter: {
        apiKey: process.env.TWITTER_API_KEY,
        apiSecret: process.env.TWITTER_API_SECRET,
        accessToken: process.env.TWITTER_ACCESS_TOKEN,
        accessSecret: process.env.TWITTER_ACCESS_SECRET,
        usernames: process.env.TWITTER_USERNAMES?.split(',').map(u => u.trim()) || []
      },
      translator: {
        provider: process.env.TRANSLATOR_PROVIDER || 'google',
        apiKey: process.env.TRANSLATOR_API_KEY,
        apiUrl: process.env.TRANSLATOR_API_URL
      },
      telegram: {
        enabled: process.env.TELEGRAM_ENABLED === 'true',
        token: process.env.TELEGRAM_BOT_TOKEN,
        chatIds: process.env.TELEGRAM_CHAT_IDS?.split(',').map(id => id.trim()) || []
      },
      discord: {
        enabled: process.env.DISCORD_ENABLED === 'true',
        token: process.env.DISCORD_BOT_TOKEN,
        channelIds: process.env.DISCORD_CHANNEL_IDS?.split(',').map(id => id.trim()) || []
      },
      pollInterval: parseInt(process.env.POLL_INTERVAL) || 60000
    };
  }

  /**
   * Validate configuration
   */
  validateConfig() {
    const errors = [];

    // Twitter validation
    if (!this.config.twitter.apiKey) errors.push('TWITTER_API_KEY is required');
    if (!this.config.twitter.apiSecret) errors.push('TWITTER_API_SECRET is required');
    if (!this.config.twitter.accessToken) errors.push('TWITTER_ACCESS_TOKEN is required');
    if (!this.config.twitter.accessSecret) errors.push('TWITTER_ACCESS_SECRET is required');
    if (this.config.twitter.usernames.length === 0) {
      errors.push('TWITTER_USERNAMES is required (comma-separated list)');
    }

    // Platform validation (at least one must be enabled)
    if (!this.config.telegram.enabled && !this.config.discord.enabled) {
      errors.push('At least one platform (Telegram or Discord) must be enabled');
    }

    // Telegram validation
    if (this.config.telegram.enabled) {
      if (!this.config.telegram.token) errors.push('TELEGRAM_BOT_TOKEN is required when Telegram is enabled');
      if (this.config.telegram.chatIds.length === 0) {
        errors.push('TELEGRAM_CHAT_IDS is required when Telegram is enabled');
      }
    }

    // Discord validation
    if (this.config.discord.enabled) {
      if (!this.config.discord.token) errors.push('DISCORD_BOT_TOKEN is required when Discord is enabled');
      if (this.config.discord.channelIds.length === 0) {
        errors.push('DISCORD_CHANNEL_IDS is required when Discord is enabled');
      }
    }

    if (errors.length > 0) {
      console.error('❌ Configuration errors:');
      errors.forEach(error => console.error(`   - ${error}`));
      process.exit(1);
    }
  }

  /**
   * Initialize all services
   */
  async initialize() {
    console.log('🚀 Starting Twitter to Telegram/Discord Translator...\n');

    // Initialize translator
    this.translator = new Translator(this.config.translator);
    console.log(`✓ Translator initialized (provider: ${this.config.translator.provider})`);

    // Initialize Telegram if enabled
    if (this.config.telegram.enabled) {
      this.telegramForwarder = new TelegramForwarder(
        this.config.telegram.token,
        this.config.telegram.chatIds
      );
      await this.telegramForwarder.testConnection();
      console.log('✓ Telegram forwarder initialized');
    }

    // Initialize Discord if enabled
    if (this.config.discord.enabled) {
      this.discordForwarder = new DiscordForwarder(
        this.config.discord.token,
        this.config.discord.channelIds
      );
      await this.discordForwarder.connect();
      await this.discordForwarder.testConnection();
      console.log('✓ Discord forwarder initialized');
    }

    // Initialize Twitter monitor
    this.twitterMonitor = new TwitterMonitor(
      this.config.twitter,
      this.config.twitter.usernames
    );
    this.twitterMonitor.setPollInterval(this.config.pollInterval);

    // Set up event handler for new tweets
    this.twitterMonitor.on('newTweet', async (tweetData) => {
      await this.handleNewTweet(tweetData);
    });

    console.log('✓ Twitter monitor initialized\n');
  }

  /**
   * Handle new tweet
   */
  async handleNewTweet(tweetData) {
    try {
      console.log(`\n📨 New tweet from @${tweetData.author.username}:`);
      console.log(`   ${tweetData.text.substring(0, 100)}${tweetData.text.length > 100 ? '...' : ''}`);

      // Translate tweet
      console.log('   🔄 Translating...');
      const translatedText = await this.translator.translate(tweetData.text, 'zh-CN');
      console.log(`   ✓ Translation complete`);

      // Forward to Telegram
      if (this.config.telegram.enabled) {
        const telegramResults = await this.telegramForwarder.sendTweet(tweetData, translatedText);
        const successCount = telegramResults.filter(r => r.success).length;
        console.log(`   ✓ Forwarded to ${successCount}/${this.config.telegram.chatIds.length} Telegram chats`);
      }

      // Forward to Discord
      if (this.config.discord.enabled) {
        const discordResults = await this.discordForwarder.sendTweet(tweetData, translatedText);
        const successCount = discordResults.filter(r => r.success).length;
        console.log(`   ✓ Forwarded to ${successCount}/${this.config.discord.channelIds.length} Discord channels`);
      }
    } catch (error) {
      console.error(`   ❌ Error handling tweet: ${error.message}`);
    }
  }

  /**
   * Start the application
   */
  async start() {
    try {
      await this.initialize();

      console.log('📊 Configuration:');
      console.log(`   - Monitoring ${this.config.twitter.usernames.length} Twitter accounts:`);
      this.config.twitter.usernames.forEach(username => {
        console.log(`     • @${username}`);
      });
      console.log(`   - Poll interval: ${this.config.pollInterval / 1000} seconds`);
      console.log(`   - Translation provider: ${this.config.translator.provider}`);

      if (this.config.telegram.enabled) {
        console.log(`   - Telegram chats: ${this.config.telegram.chatIds.length}`);
      }
      if (this.config.discord.enabled) {
        console.log(`   - Discord channels: ${this.config.discord.channelIds.length}`);
      }

      console.log('\n👀 Watching for new tweets...\n');

      // Start monitoring
      await this.twitterMonitor.start();
    } catch (error) {
      console.error('❌ Failed to start application:', error);
      process.exit(1);
    }
  }

  /**
   * Stop the application
   */
  async stop() {
    console.log('\n🛑 Stopping application...');

    if (this.twitterMonitor) {
      this.twitterMonitor.stop();
    }

    if (this.discordForwarder) {
      await this.discordForwarder.disconnect();
    }

    console.log('✓ Application stopped');
    process.exit(0);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  if (app) {
    await app.stop();
  }
});

process.on('SIGTERM', async () => {
  if (app) {
    await app.stop();
  }
});

// Start the application
const app = new TwitterToTelegramTranslator();
app.start().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
