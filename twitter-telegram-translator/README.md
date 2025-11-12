# Twitter to Telegram/Discord Translator

自动监控指定Twitter账号的推文，翻译成中文，并转发到Telegram群组或Discord频道。

## ⚠️ 重要：Twitter API 收费说明

**Twitter API 从2023年起开始收费，最低$100/月。**

我们提供了**两种方案**：

### 🆓 方案1：免费抓取版本（推荐个人使用）
- **费用**：完全免费
- **无需Twitter API密钥**
- **启动命令**：`npm run start:scraper`
- 📖 [查看免费版本详细文档](FREE_VERSION.md)

### 💰 方案2：官方API版本（推荐企业使用）
- **费用**：$100/月起
- **需要Twitter API密钥**
- **启动命令**：`npm start`
- 📖 [查看API定价说明](API_PRICING.md)

**对于个人用户，强烈推荐使用免费抓取版本！**

---

## 功能特性

- **实时监控** - 自动监控多个Twitter账号的新推文
- **自动翻译** - 将英文推文翻译成中文（支持多种翻译服务）
- **多平台转发** - 支持转发到Telegram和Discord
- **双语显示** - 同时显示原文和译文
- **灵活配置** - 通过环境变量轻松配置

## 系统要求

- Node.js 18+
- npm 或 yarn
- Twitter Developer账号（API访问权限）
- Telegram Bot Token（如果使用Telegram）
- Discord Bot Token（如果使用Discord）

## 快速开始

### 1. 安装依赖

```bash
cd twitter-telegram-translator
npm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env` 并填入你的配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入必要的配置信息。

### 3. 运行程序

```bash
npm start
```

## 详细配置指南

### 获取Twitter API凭证

1. 访问 [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. 创建一个新的App
3. 在App设置中生成API Keys和Access Tokens
4. 将以下信息填入 `.env` 文件：
   - `TWITTER_API_KEY`
   - `TWITTER_API_SECRET`
   - `TWITTER_ACCESS_TOKEN`
   - `TWITTER_ACCESS_SECRET`

### 配置要监控的Twitter账号

在 `.env` 文件中设置 `TWITTER_USERNAMES`，多个账号用逗号分隔（不需要@符号）：

```env
TWITTER_USERNAMES=elonmusk,BillGates,sama
```

### 配置Telegram

#### 创建Telegram Bot

1. 在Telegram中找到 [@BotFather](https://t.me/BotFather)
2. 发送 `/newbot` 命令创建新bot
3. 按照提示设置bot名称和用户名
4. 保存返回的Bot Token，填入 `.env` 的 `TELEGRAM_BOT_TOKEN`

#### 获取Chat ID

**方法1：使用@userinfobot**
1. 在Telegram中找到 [@userinfobot](https://t.me/userinfobot)
2. 发送任意消息，bot会返回你的User ID
3. 这个ID就是你的Chat ID

**方法2：获取群组Chat ID**
1. 将你的bot添加到群组
2. 给bot发送一条消息
3. 访问：`https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
4. 在返回的JSON中找到 `chat.id`

将Chat ID填入 `.env` 的 `TELEGRAM_CHAT_IDS`（多个用逗号分隔）。

### 配置Discord

#### 创建Discord Bot

1. 访问 [Discord Developer Portal](https://discord.com/developers/applications)
2. 点击 "New Application" 创建新应用
3. 在左侧菜单选择 "Bot"
4. 点击 "Add Bot"
5. 在 "TOKEN" 部分点击 "Copy" 复制token
6. 将token填入 `.env` 的 `DISCORD_BOT_TOKEN`

#### 邀请Bot到服务器

1. 在Developer Portal的 "OAuth2" > "URL Generator" 页面
2. 选择以下权限：
   - Scopes: `bot`
   - Bot Permissions: `Send Messages`, `Embed Links`
3. 复制生成的URL，在浏览器中打开
4. 选择要添加bot的服务器

#### 获取Channel ID

1. 在Discord中启用开发者模式：
   - 用户设置 > 高级 > 开发者模式
2. 右键点击目标频道
3. 点击 "复制频道ID"
4. 将ID填入 `.env` 的 `DISCORD_CHANNEL_IDS`

### 配置翻译服务

支持三种翻译提供商：

#### Google Translate (免费)

```env
TRANSLATOR_PROVIDER=google
```

无需API key，直接使用。

#### DeepL (需要API key)

```env
TRANSLATOR_PROVIDER=deepl
TRANSLATOR_API_KEY=your_deepl_api_key
```

在 [DeepL Pro](https://www.deepl.com/pro-api) 注册获取API key。

#### LibreTranslate (开源/自托管)

```env
TRANSLATOR_PROVIDER=libre
TRANSLATOR_API_URL=https://libretranslate.de/translate
```

可以使用公共实例或自己搭建。

## 配置文件说明

### 环境变量

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `TWITTER_API_KEY` | Twitter API Key | ✅ |
| `TWITTER_API_SECRET` | Twitter API Secret | ✅ |
| `TWITTER_ACCESS_TOKEN` | Twitter Access Token | ✅ |
| `TWITTER_ACCESS_SECRET` | Twitter Access Secret | ✅ |
| `TWITTER_USERNAMES` | 要监控的Twitter账号（逗号分隔） | ✅ |
| `TRANSLATOR_PROVIDER` | 翻译服务提供商 (google/deepl/libre) | ❌ (默认: google) |
| `TRANSLATOR_API_KEY` | 翻译服务API Key (DeepL需要) | ❌ |
| `TRANSLATOR_API_URL` | LibreTranslate API地址 | ❌ |
| `TELEGRAM_ENABLED` | 是否启用Telegram (true/false) | ❌ (默认: false) |
| `TELEGRAM_BOT_TOKEN` | Telegram Bot Token | ✅ (如果启用Telegram) |
| `TELEGRAM_CHAT_IDS` | Telegram Chat IDs（逗号分隔） | ✅ (如果启用Telegram) |
| `DISCORD_ENABLED` | 是否启用Discord (true/false) | ❌ (默认: false) |
| `DISCORD_BOT_TOKEN` | Discord Bot Token | ✅ (如果启用Discord) |
| `DISCORD_CHANNEL_IDS` | Discord Channel IDs（逗号分隔） | ✅ (如果启用Discord) |
| `POLL_INTERVAL` | 检查新推文的间隔（毫秒） | ❌ (默认: 60000) |

## 项目结构

```
twitter-telegram-translator/
├── src/
│   ├── index.js              # 主程序入口
│   ├── twitterMonitor.js     # Twitter监控模块
│   ├── translator.js         # 翻译服务模块
│   ├── telegramForwarder.js  # Telegram转发模块
│   └── discordForwarder.js   # Discord转发模块
├── config/
├── .env.example              # 环境变量示例
├── .gitignore
├── package.json
└── README.md
```

## 使用示例

### 监控单个账号发送到Telegram

```env
TWITTER_USERNAMES=elonmusk
TELEGRAM_ENABLED=true
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_IDS=123456789
DISCORD_ENABLED=false
```

### 监控多个账号同时发送到Telegram和Discord

```env
TWITTER_USERNAMES=elonmusk,BillGates,sama
TELEGRAM_ENABLED=true
TELEGRAM_BOT_TOKEN=your_token
TELEGRAM_CHAT_IDS=123456789,987654321
DISCORD_ENABLED=true
DISCORD_BOT_TOKEN=your_token
DISCORD_CHANNEL_IDS=123456789012345678
```

### 使用DeepL获得更好的翻译质量

```env
TRANSLATOR_PROVIDER=deepl
TRANSLATOR_API_KEY=your_deepl_api_key
```

## 运行模式

### 开发模式（自动重启）

```bash
npm run dev
```

### 生产模式

```bash
npm start
```

### 使用PM2运行（推荐生产环境）

```bash
# 安装PM2
npm install -g pm2

# 启动应用
pm2 start src/index.js --name twitter-translator

# 查看日志
pm2 logs twitter-translator

# 停止应用
pm2 stop twitter-translator

# 重启应用
pm2 restart twitter-translator
```

## 故障排查

### Twitter API相关问题

**问题**: "Rate limit exceeded"
- **解决**: Twitter API有速率限制，降低 `POLL_INTERVAL` 的检查频率

**问题**: "Authentication failed"
- **解决**: 检查API凭证是否正确，确保有正确的访问权限

### Telegram相关问题

**问题**: "Chat not found"
- **解决**: 确保bot已经被添加到群组，并且用户或管理员至少给bot发送过一条消息

**问题**: "Forbidden: bot was blocked by the user"
- **解决**: 在Telegram中重新启动bot的对话

### Discord相关问题

**问题**: "Missing Access"
- **解决**: 确保bot有发送消息和嵌入链接的权限

**问题**: "Unknown Channel"
- **解决**: 检查Channel ID是否正确，bot是否在该服务器中

### 翻译问题

**问题**: 翻译失败或质量差
- **解决**:
  1. 尝试切换翻译提供商
  2. 如果使用DeepL，检查API配额
  3. 确保网络连接正常

## 安全建议

1. **保护你的密钥**
   - 永远不要将 `.env` 文件提交到代码仓库
   - 使用环境变量或密钥管理服务存储敏感信息

2. **限制Bot权限**
   - 只给bot必要的权限
   - 定期更换tokens

3. **监控使用情况**
   - 关注API使用量，避免超出配额
   - 定期检查日志，发现异常行为

## 常见问题

**Q: 可以监控私人账号的推文吗？**
A: 不可以。由于Twitter API的限制，只能监控公开账号。

**Q: 会重复发送同一条推文吗？**
A: 不会。程序会记录已处理的推文ID，避免重复发送。

**Q: 支持其他语言的翻译吗？**
A: 目前默认翻译为中文，但你可以修改代码中的目标语言参数。

**Q: 可以同时转发到多个Telegram群或Discord频道吗？**
A: 可以。在配置中用逗号分隔多个Chat ID或Channel ID。

**Q: 推文中的图片和视频会一起转发吗？**
A: 当前版本只转发文字内容和推文链接，不包含媒体文件。

## 贡献

欢迎提交Issue和Pull Request！

## 许可证

MIT License

## 致谢

- [twitter-api-v2](https://github.com/PLhery/node-twitter-api-v2) - Twitter API客户端
- [node-telegram-bot-api](https://github.com/yagop/node-telegram-bot-api) - Telegram Bot API
- [discord.js](https://discord.js.org/) - Discord Bot库
