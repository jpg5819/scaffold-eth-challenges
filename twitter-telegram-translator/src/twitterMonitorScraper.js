import { chromium } from 'playwright';
import { EventEmitter } from 'events';

/**
 * Twitter Monitor using Web Scraping (No API required)
 * This is an alternative to the official Twitter API
 */
export class TwitterMonitorScraper extends EventEmitter {
  constructor(usernames, credentials = null) {
    super();
    this.usernames = usernames;
    this.credentials = credentials; // Optional: for logged-in scraping
    this.lastTweetIds = new Map();
    this.pollInterval = 120000; // Check every 2 minutes (to avoid rate limits)
    this.isRunning = false;
    this.browser = null;
    this.page = null;
  }

  /**
   * Initialize browser
   */
  async initialize() {
    console.log('Launching browser...');
    this.browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    this.page = await this.browser.newPage();

    // Set user agent to avoid detection
    await this.page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Optional: Login to Twitter for better access
    if (this.credentials) {
      await this.login();
    }
  }

  /**
   * Login to Twitter (optional, for better access)
   */
  async login() {
    try {
      console.log('Logging in to Twitter...');
      await this.page.goto('https://twitter.com/i/flow/login', {
        waitUntil: 'networkidle'
      });

      // Wait for username input
      await this.page.waitForSelector('input[autocomplete="username"]', { timeout: 10000 });
      await this.page.fill('input[autocomplete="username"]', this.credentials.username);
      await this.page.press('input[autocomplete="username"]', 'Enter');

      // Wait for password input
      await this.page.waitForSelector('input[type="password"]', { timeout: 10000 });
      await this.page.fill('input[type="password"]', this.credentials.password);
      await this.page.press('input[type="password"]', 'Enter');

      // Wait for navigation to complete
      await this.page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 });
      console.log('✓ Logged in successfully');
    } catch (error) {
      console.error('Login failed:', error.message);
      console.log('Continuing without login (public tweets only)...');
    }
  }

  /**
   * Start monitoring Twitter accounts
   */
  async start() {
    if (this.isRunning) {
      console.log('Twitter monitor is already running');
      return;
    }

    console.log('Starting Twitter scraper monitor...');
    this.isRunning = true;

    // Initialize browser if not already done
    if (!this.browser) {
      await this.initialize();
    }

    // Initial fetch
    await this.checkForNewTweets();

    // Set up polling interval
    this.intervalId = setInterval(() => {
      this.checkForNewTweets();
    }, this.pollInterval);

    console.log(`Monitoring ${this.usernames.length} Twitter accounts`);
  }

  /**
   * Stop monitoring
   */
  async stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.isRunning = false;
    }

    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }

    console.log('Twitter monitor stopped');
  }

  /**
   * Scrape tweets from a user's profile
   */
  async scrapeTweets(username) {
    try {
      const url = `https://twitter.com/${username}`;
      await this.page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

      // Wait for tweets to load
      await this.page.waitForTimeout(3000);

      // Extract tweets from the page
      const tweets = await this.page.evaluate(() => {
        const tweetElements = document.querySelectorAll('article[data-testid="tweet"]');
        const results = [];

        for (const tweet of Array.from(tweetElements).slice(0, 5)) {
          try {
            // Get tweet text
            const textElement = tweet.querySelector('[data-testid="tweetText"]');
            const text = textElement ? textElement.innerText : '';

            // Get tweet link to extract ID
            const linkElement = tweet.querySelector('a[href*="/status/"]');
            if (!linkElement) continue;

            const href = linkElement.getAttribute('href');
            const tweetId = href.match(/status\/(\d+)/)?.[1];
            if (!tweetId) continue;

            // Get timestamp
            const timeElement = tweet.querySelector('time');
            const timestamp = timeElement ? timeElement.getAttribute('datetime') : new Date().toISOString();

            results.push({
              id: tweetId,
              text: text,
              timestamp: timestamp
            });
          } catch (err) {
            console.error('Error parsing tweet:', err);
          }
        }

        return results;
      });

      return tweets;
    } catch (error) {
      console.error(`Error scraping @${username}:`, error.message);
      return [];
    }
  }

  /**
   * Check for new tweets from monitored accounts
   */
  async checkForNewTweets() {
    for (const username of this.usernames) {
      try {
        const tweets = await this.scrapeTweets(username);

        if (tweets.length === 0) {
          continue;
        }

        const lastKnownId = this.lastTweetIds.get(username);

        // Filter new tweets
        const newTweets = lastKnownId
          ? tweets.filter(tweet => BigInt(tweet.id) > BigInt(lastKnownId))
          : [tweets[0]]; // Only get the latest on first run

        // Update last tweet ID
        if (tweets.length > 0) {
          this.lastTweetIds.set(username, tweets[0].id);
        }

        // Emit event for each new tweet
        for (const tweet of newTweets.reverse()) {
          this.emit('newTweet', {
            tweetId: tweet.id,
            text: tweet.text,
            author: {
              username: username,
              name: username, // We don't have display name from scraping
              id: username
            },
            createdAt: tweet.timestamp,
            url: `https://twitter.com/${username}/status/${tweet.id}`
          });
        }
      } catch (error) {
        console.error(`Error checking tweets for @${username}:`, error.message);
      }
    }
  }

  /**
   * Set polling interval (in milliseconds)
   */
  setPollInterval(interval) {
    this.pollInterval = Math.max(interval, 60000); // Minimum 1 minute
    if (this.isRunning) {
      clearInterval(this.intervalId);
      this.intervalId = setInterval(() => {
        this.checkForNewTweets();
      }, this.pollInterval);
    }
  }
}
