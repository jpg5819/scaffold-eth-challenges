# 快速入门指南

## 最简化的设置步骤

### 第一步：准备工作

你需要准备以下账号和信息：

1. **Twitter Developer账号** - 用于获取API访问权限
2. **Telegram账号** - 用于创建Bot和接收消息
3. **或Discord账号** - 用于创建Bot和接收消息（可选）

### 第二步：获取Twitter API凭证

1. 访问 https://developer.twitter.com/en/portal/dashboard
2. 登录你的Twitter账号
3. 点击 "Create Project" 创建新项目
4. 创建一个App，选择 "Read" 权限
5. 在 "Keys and tokens" 标签页生成：
   - API Key and Secret
   - Access Token and Secret
6. 保存这4个值，等会要用

### 第三步：创建Telegram Bot

1. 在Telegram中搜索 **@BotFather**
2. 发送命令 `/newbot`
3. 按提示设置bot名称（如：My Twitter Translator Bot）
4. 设置bot用户名（必须以bot结尾，如：mytwitterbot）
5. 复制返回的Bot Token，类似这样：`123456789:ABCdefGHIjklMNOpqrsTUVwxyz`

### 第四步：获取你的Chat ID

1. 在Telegram中搜索 **@userinfobot**
2. 给它发送任意消息
3. bot会返回你的ID，类似：`123456789`
4. 保存这个数字

> 如果你想发送到群组：
> - 先把你的bot添加到群组
> - 然后访问这个网址（替换YOUR_BOT_TOKEN为你的token）：
>   `https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates`
> - 在返回的JSON中找 `"chat":{"id":` 后面的数字

### 第五步：安装和配置

1. **克隆或下载项目**
   ```bash
   cd twitter-telegram-translator
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **创建配置文件**
   ```bash
   cp .env.example .env
   ```

4. **编辑配置文件**
   用文本编辑器打开 `.env` 文件，填入你的信息：

   ```env
   # Twitter API凭证（从第二步获得）
   TWITTER_API_KEY=你的API_Key
   TWITTER_API_SECRET=你的API_Secret
   TWITTER_ACCESS_TOKEN=你的Access_Token
   TWITTER_ACCESS_SECRET=你的Access_Secret

   # 要监控的Twitter账号（不需要@符号）
   TWITTER_USERNAMES=elonmusk

   # Telegram配置（从第三、四步获得）
   TELEGRAM_ENABLED=true
   TELEGRAM_BOT_TOKEN=你的Bot_Token
   TELEGRAM_CHAT_IDS=你的Chat_ID

   # Discord（如果不用可以保持false）
   DISCORD_ENABLED=false
   ```

### 第六步：启动程序

```bash
npm start
```

你会看到类似这样的输出：

```
🚀 Starting Twitter to Telegram/Discord Translator...

✓ Translator initialized (provider: google)
✓ Telegram forwarder initialized
✓ Twitter monitor initialized

📊 Configuration:
   - Monitoring 1 Twitter accounts:
     • @elonmusk
   - Poll interval: 60 seconds
   - Translation provider: google
   - Telegram chats: 1

👀 Watching for new tweets...
```

完成！现在程序会自动监控指定的Twitter账号，并将新推文翻译后发送到你的Telegram。

## 监控多个Twitter账号

只需要在 `.env` 文件中用逗号分隔多个用户名：

```env
TWITTER_USERNAMES=elonmusk,BillGates,sama,OpenAI
```

## 发送到多个Telegram群

同样用逗号分隔多个Chat ID：

```env
TELEGRAM_CHAT_IDS=123456789,987654321,555666777
```

## 常见问题

**Q: 为什么收不到消息？**

A: 检查以下几点：
1. 确保你已经给bot发送过至少一条消息（或bot已在群组中）
2. 检查Chat ID是否正确
3. 查看程序输出的日志，看是否有错误信息

**Q: 如何停止程序？**

A: 按 `Ctrl + C` 即可停止

**Q: 如何后台运行？**

A: 可以使用 PM2：
```bash
npm install -g pm2
pm2 start src/index.js --name twitter-bot
pm2 logs twitter-bot  # 查看日志
pm2 stop twitter-bot  # 停止
```

**Q: 翻译质量不好怎么办？**

A: 可以尝试使用DeepL（需要注册API key）：
```env
TRANSLATOR_PROVIDER=deepl
TRANSLATOR_API_KEY=你的DeepL_API_Key
```

## 需要帮助？

查看完整文档：[README.md](README.md)
