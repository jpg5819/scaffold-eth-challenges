import axios from 'axios';

/**
 * Translation Service
 * Supports multiple translation providers
 */
export class Translator {
  constructor(config) {
    this.provider = config.provider || 'google';
    this.config = config;
  }

  /**
   * Translate text to target language
   */
  async translate(text, targetLang = 'zh-CN') {
    switch (this.provider) {
      case 'google':
        return await this.translateWithGoogle(text, targetLang);
      case 'deepl':
        return await this.translateWithDeepL(text, targetLang);
      case 'libre':
        return await this.translateWithLibreTranslate(text, targetLang);
      default:
        throw new Error(`Unsupported translation provider: ${this.provider}`);
    }
  }

  /**
   * Translate using Google Translate (Free API)
   */
  async translateWithGoogle(text, targetLang) {
    try {
      // Using Google Translate's free endpoint
      const url = 'https://translate.googleapis.com/translate_a/single';
      const params = {
        client: 'gtx',
        sl: 'auto',
        tl: targetLang,
        dt: 't',
        q: text
      };

      const response = await axios.get(url, { params });

      // Parse response and combine translated segments
      const translatedText = response.data[0]
        .map(item => item[0])
        .join('');

      return translatedText;
    } catch (error) {
      console.error('Google Translate error:', error.message);
      throw new Error('Translation failed');
    }
  }

  /**
   * Translate using DeepL API (requires API key)
   */
  async translateWithDeepL(text, targetLang) {
    if (!this.config.apiKey) {
      throw new Error('DeepL API key is required');
    }

    try {
      const url = 'https://api-free.deepl.com/v2/translate';
      const response = await axios.post(url, null, {
        params: {
          auth_key: this.config.apiKey,
          text: text,
          target_lang: targetLang === 'zh-CN' ? 'ZH' : targetLang
        }
      });

      return response.data.translations[0].text;
    } catch (error) {
      console.error('DeepL translation error:', error.message);
      throw new Error('Translation failed');
    }
  }

  /**
   * Translate using LibreTranslate (self-hosted or public instance)
   */
  async translateWithLibreTranslate(text, targetLang) {
    const apiUrl = this.config.apiUrl || 'https://libretranslate.de/translate';

    try {
      const response = await axios.post(apiUrl, {
        q: text,
        source: 'auto',
        target: targetLang === 'zh-CN' ? 'zh' : targetLang,
        format: 'text',
        api_key: this.config.apiKey || ''
      });

      return response.data.translatedText;
    } catch (error) {
      console.error('LibreTranslate error:', error.message);
      throw new Error('Translation failed');
    }
  }

  /**
   * Detect language of text
   */
  async detectLanguage(text) {
    try {
      const url = 'https://translate.googleapis.com/translate_a/single';
      const params = {
        client: 'gtx',
        sl: 'auto',
        tl: 'en',
        dt: 't',
        q: text.substring(0, 100) // Only check first 100 chars
      };

      const response = await axios.get(url, { params });
      return response.data[2]; // Language code
    } catch (error) {
      console.error('Language detection error:', error.message);
      return 'unknown';
    }
  }
}

/**
 * Helper function to create translator instance
 */
export function createTranslator(provider = 'google', config = {}) {
  return new Translator({ provider, ...config });
}
