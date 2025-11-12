# 免费版本 - 无需Twitter API

由于Twitter API从2023年开始收费（最低$100/月），我们提供了一个**完全免费的替代方案**，使用网页抓取技术。

## 两种方案对比

| 特性 | API版本 | 抓取版本（免费） |
|------|---------|-----------------|
| 费用 | $100/月起 | 完全免费 ✅ |
| 设置难度 | 需要API密钥 | 无需API密钥 ✅ |
| 稳定性 | 非常稳定 | 较稳定 |
| 速度 | 快 | 中等 |
| 限制 | API配额限制 | 需避免频繁请求 |
| 推荐用途 | 企业/大规模 | 个人/小规模 ✅ |

## 免费版本快速开始

### 1. 安装依赖

```bash
cd twitter-telegram-translator
npm install
```

### 2. 安装浏览器（用于网页抓取）

```bash
npm run install-browser
```

这会安装Chromium浏览器，用于访问Twitter网页。

### 3. 配置环境变量

复制配置文件：
```bash
cp .env.example .env
```

编辑 `.env` 文件，**只需要配置以下内容**：

```env
# 要监控的Twitter账号（不需要API密钥！）
TWITTER_USERNAMES=elonmusk,BillGates,sama

# 可选：Twitter登录信息（可以访问更多内容）
# 如果不提供，只能抓取公开推文
TWITTER_USERNAME=
TWITTER_PASSWORD=

# Telegram配置
TELEGRAM_ENABLED=true
TELEGRAM_BOT_TOKEN=你的bot_token
TELEGRAM_CHAT_IDS=你的chat_id

# Discord配置（可选）
DISCORD_ENABLED=false
DISCORD_BOT_TOKEN=
DISCORD_CHANNEL_IDS=

# 检查间隔（建议至少2分钟，避免被限制）
POLL_INTERVAL=120000

# 翻译服务（免费）
TRANSLATOR_PROVIDER=google
```

### 4. 运行免费版本

```bash
npm run start:scraper
```

或者开发模式（自动重启）：
```bash
npm run dev:scraper
```

## 免费版本的优势

✅ **无需Twitter API** - 不需要申请开发者账号
✅ **完全免费** - 没有任何API费用
✅ **简单配置** - 只需要Twitter用户名
✅ **功能完整** - 支持所有翻译和转发功能
✅ **适合个人使用** - 监控几个喜欢的账号足够了

## 工作原理

免费版本使用 **Playwright** 浏览器自动化工具：

1. 启动一个无头浏览器（Chromium）
2. 访问Twitter用户的个人页面
3. 提取最新的推文内容
4. 翻译并转发到Telegram/Discord

这完全模拟人类访问Twitter网页，不需要API密钥。

## 注意事项

### 1. 检查频率

建议设置 `POLL_INTERVAL` 至少为 **2分钟**（120000毫秒）：

```env
POLL_INTERVAL=120000  # 2分钟
```

过于频繁的请求可能会被Twitter限制。

### 2. 可选：提供登录信息

如果提供Twitter账号信息，可以：
- 访问受保护的推文
- 减少被限制的风险
- 获取更完整的推文内容

```env
TWITTER_USERNAME=你的Twitter用户名或邮箱
TWITTER_PASSWORD=你的Twitter密码
```

**安全提示：**
- 建议使用小号，不要用主账号
- 确保 `.env` 文件不会被上传到公开仓库
- 定期更换密码

### 3. 如果不提供登录信息

不提供登录信息也完全可以工作：
- 只能访问**公开推文**
- 大多数名人账号都是公开的，所以没问题
- 更安全，不需要暴露密码

### 4. VPS部署建议

如果在VPS上运行，需要安装必要的依赖：

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y libgbm1 libasound2

# 安装浏览器
npm run install-browser
```

## 故障排查

### 问题1：浏览器启动失败

**错误**: `Failed to launch browser`

**解决**:
```bash
# 安装系统依赖
sudo apt-get install -y \
  libnss3 \
  libatk1.0-0 \
  libatk-bridge2.0-0 \
  libcups2 \
  libdrm2 \
  libxkbcommon0 \
  libxcomposite1 \
  libxdamage1 \
  libxfixes3 \
  libxrandr2 \
  libgbm1 \
  libasound2
```

### 问题2：抓取不到推文

**可能原因**:
1. Twitter改变了页面结构
2. 访问频率太高被限制
3. 用户名拼写错误

**解决**:
1. 检查用户名是否正确（不需要@符号）
2. 增加 `POLL_INTERVAL` 的值
3. 提供登录信息（如果还未提供）

### 问题3：内存占用高

浏览器会占用一些内存（大约100-200MB）。如果VPS内存紧张：

```javascript
// 在 twitterMonitorScraper.js 中可以调整
this.browser = await chromium.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',  // 减少共享内存使用
    '--disable-gpu'             // 禁用GPU
  ]
});
```

## 性能对比

### API版本
- 轮询间隔：1分钟
- 内存占用：~50MB
- CPU占用：很低
- 稳定性：非常高
- **费用：$100/月**

### 抓取版本（免费）
- 轮询间隔：2分钟（推荐）
- 内存占用：~150MB
- CPU占用：中等（抓取时）
- 稳定性：高
- **费用：$0** ✅

## 何时使用哪个版本？

### 使用免费抓取版本，如果你：
- 个人使用，监控少数几个账号
- 不想支付API费用
- 不需要实时性（2-3分钟延迟可以接受）

### 使用API版本，如果你：
- 企业使用，需要高稳定性
- 监控大量账号（10+）
- 需要亚分钟级的实时性
- 预算充足（$100/月可接受）

## 推荐配置

对于大多数个人用户，推荐使用**免费抓取版本**：

```bash
# 1. 安装依赖
npm install

# 2. 安装浏览器
npm run install-browser

# 3. 配置 .env（不需要Twitter API密钥）
# 4. 运行
npm run start:scraper

# 5. 使用PM2后台运行（推荐）
pm2 start src/indexScraper.js --name twitter-bot
```

## 长期运行建议

使用PM2管理进程：

```bash
# 安装PM2
npm install -g pm2

# 启动免费版本
pm2 start src/indexScraper.js --name twitter-translator

# 设置开机自启
pm2 startup
pm2 save

# 查看日志
pm2 logs twitter-translator

# 重启
pm2 restart twitter-translator
```

## 总结

免费抓取版本：
- ✅ 完全免费
- ✅ 无需API密钥
- ✅ 功能完整
- ✅ 适合个人使用
- ⚠️ 需要稍微慢一点的轮询间隔
- ⚠️ 略微占用更多资源

对于监控几个名人推文的个人用户来说，**免费版本完全够用**！
