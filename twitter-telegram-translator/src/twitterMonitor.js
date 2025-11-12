import { TwitterApi } from 'twitter-api-v2';
import { EventEmitter } from 'events';

/**
 * Twitter Monitor Class
 * Monitors specified Twitter accounts for new tweets
 */
export class TwitterMonitor extends EventEmitter {
  constructor(credentials, usernames) {
    super();
    this.usernames = usernames;
    this.lastTweetIds = new Map();
    this.pollInterval = 60000; // Check every 60 seconds
    this.isRunning = false;

    // Initialize Twitter client
    this.client = new TwitterApi({
      appKey: credentials.apiKey,
      appSecret: credentials.apiSecret,
      accessToken: credentials.accessToken,
      accessSecret: credentials.accessSecret,
    });

    this.readOnlyClient = this.client.readOnly;
  }

  /**
   * Start monitoring Twitter accounts
   */
  async start() {
    if (this.isRunning) {
      console.log('Twitter monitor is already running');
      return;
    }

    console.log('Starting Twitter monitor...');
    this.isRunning = true;

    // Get user IDs for the usernames
    await this.getUserIds();

    // Initial fetch to set baseline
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
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.isRunning = false;
      console.log('Twitter monitor stopped');
    }
  }

  /**
   * Get user IDs from usernames
   */
  async getUserIds() {
    try {
      const users = await this.readOnlyClient.v2.usersByUsernames(this.usernames);
      this.userIds = users.data.map(user => ({
        id: user.id,
        username: user.username,
        name: user.name
      }));
      console.log('Tracked users:', this.userIds);
    } catch (error) {
      console.error('Error fetching user IDs:', error);
      throw error;
    }
  }

  /**
   * Check for new tweets from monitored accounts
   */
  async checkForNewTweets() {
    for (const user of this.userIds) {
      try {
        const tweets = await this.readOnlyClient.v2.userTimeline(user.id, {
          max_results: 5,
          exclude: ['retweets', 'replies'],
          'tweet.fields': ['created_at', 'author_id', 'public_metrics']
        });

        if (!tweets.data || tweets.data.length === 0) {
          continue;
        }

        const lastKnownId = this.lastTweetIds.get(user.id);

        // Filter new tweets
        const newTweets = lastKnownId
          ? tweets.data.filter(tweet => BigInt(tweet.id) > BigInt(lastKnownId))
          : [tweets.data[0]]; // Only get the latest on first run

        // Update last tweet ID
        if (tweets.data.length > 0) {
          this.lastTweetIds.set(user.id, tweets.data[0].id);
        }

        // Emit event for each new tweet
        for (const tweet of newTweets.reverse()) {
          this.emit('newTweet', {
            tweetId: tweet.id,
            text: tweet.text,
            author: {
              id: user.id,
              username: user.username,
              name: user.name
            },
            createdAt: tweet.created_at,
            url: `https://twitter.com/${user.username}/status/${tweet.id}`
          });
        }
      } catch (error) {
        console.error(`Error checking tweets for @${user.username}:`, error);
      }
    }
  }

  /**
   * Set polling interval (in milliseconds)
   */
  setPollInterval(interval) {
    this.pollInterval = interval;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }
}
