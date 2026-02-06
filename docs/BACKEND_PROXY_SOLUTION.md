# 🔐 Security: Backend Proxy Solution for iTick API

**Last Updated**: 2026-02-05
**Status**: Recommended for Production

---

## 问题说明 (Problem Statement)

当前应用使用 Vite 环境变量（`VITE_` 前缀）来配置 iTick API Token，这会导致 Token 被嵌入到客户端 JavaScript 代码中，任何人都可以通过浏览器开发者工具提取。

**安全风险**：
- ❌ Token 暴露在客户端代码
- ❌ 可被他人滥用直到配额耗尽
- ❌ 无法撤销已部署的 Token
- ❌ 可能导致意外费用（如果使用付费 Token）

---

## 解决方案：后端代理服务器

### 架构图

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Browser   │─────▶│   Backend   │─────▶│  iTick API  │
│  (Frontend) │      │    Proxy    │      │             │
└─────────────┘      └─────────────┘      └─────────────┘
                           │
                           ▼
                     Token 存储在
                     服务端环境变量
```

**优势**：
- ✅ Token 安全存储在服务端
- ✅ 可以添加速率限制和访问控制
- ✅ 可以随时更换 Token 无需重新部署前端
- ✅ 可以记录和监控 API 使用情况

---

## 实现方案

### 方案 1: Node.js + Express (推荐)

#### 1. 创建后端项目

```bash
mkdir fund-tracker-backend
cd fund-tracker-backend
npm init -y
npm install express cors dotenv node-fetch
npm install -D @types/express @types/cors @types/node typescript ts-node
```

#### 2. 创建 `server.ts`

```typescript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const ITICK_TOKEN = process.env.ITICK_TOKEN;

// 启用 CORS（仅允许前端域名）
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

app.use(express.json());

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// iTick API 代理端点
app.get('/api/itick/quote', async (req, res) => {
  try {
    const { symbols, market } = req.query;

    if (!symbols) {
      return res.status(400).json({ error: 'Missing symbols parameter' });
    }

    if (!ITICK_TOKEN) {
      return res.status(500).json({ error: 'iTick token not configured' });
    }

    // 构建 iTick API URL
    const url = new URL('https://api-free.itick.io/quote');
    url.searchParams.append('symbols', symbols as string);
    if (market) {
      url.searchParams.append('market', market as string);
    }

    // 调用 iTick API
    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${ITICK_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`iTick API error: ${response.status}`);
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('iTick proxy error:', error);
    res.status(500).json({
      error: 'Failed to fetch quotes',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// 速率限制示例（可选）
const requestCounts = new Map<string, { count: number; resetTime: number }>();

app.use('/api/itick/*', (req, res, next) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const limit = 100; // 每小时 100 次请求
  const window = 60 * 60 * 1000; // 1 小时

  let record = requestCounts.get(ip);

  if (!record || now > record.resetTime) {
    record = { count: 0, resetTime: now + window };
    requestCounts.get(ip);
  }

  record.count++;
  requestCounts.set(ip, record);

  if (record.count > limit) {
    return res.status(429).json({
      error: 'Rate limit exceeded',
      resetTime: new Date(record.resetTime).toISOString()
    });
  }

  next();
});

app.listen(PORT, () => {
  console.log(`Backend proxy server running on port ${PORT}`);
  console.log(`iTick token configured: ${ITICK_TOKEN ? 'Yes' : 'No'}`);
});
```

#### 3. 创建 `.env` 文件（后端）

```env
# Backend .env
ITICK_TOKEN=your_actual_token_here
PORT=3001
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

#### 4. 修改前端代码

在 `src/services/itickApi.ts` 中：

```typescript
// 修改前
const ITICK_API_BASE = 'https://api-free.itick.io';
const token = import.meta.env.VITE_ITICK_TOKEN;

// 修改后
const ITICK_API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
// 不再需要 token，由后端处理

async function fetchQuotes(symbols: string[], market?: string) {
  const url = new URL(`${ITICK_API_BASE}/api/itick/quote`);
  url.searchParams.append('symbols', symbols.join(','));
  if (market) {
    url.searchParams.append('market', market);
  }

  const response = await fetch(url.toString());
  // 不再需要 Authorization header

  if (!response.ok) {
    throw new Error(`Failed to fetch quotes: ${response.status}`);
  }

  return await response.json();
}
```

#### 5. 更新前端 `.env`

```env
# Frontend .env
VITE_BACKEND_URL=http://localhost:3001
# 不再需要 VITE_ITICK_TOKEN
```

---

### 方案 2: Cloudflare Workers (Serverless)

适合无服务器部署的轻量级方案。

#### 1. 创建 Worker

```typescript
// worker.ts
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // CORS 处理
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': env.FRONTEND_URL,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    // 仅处理 /api/itick/quote 路径
    if (url.pathname === '/api/itick/quote') {
      const symbols = url.searchParams.get('symbols');
      const market = url.searchParams.get('market');

      if (!symbols) {
        return new Response(JSON.stringify({ error: 'Missing symbols' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // 调用 iTick API
      const itickUrl = new URL('https://api-free.itick.io/quote');
      itickUrl.searchParams.append('symbols', symbols);
      if (market) itickUrl.searchParams.append('market', market);

      const response = await fetch(itickUrl.toString(), {
        headers: {
          'Authorization': `Bearer ${env.ITICK_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      return new Response(JSON.stringify(data), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': env.FRONTEND_URL,
        },
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};

interface Env {
  ITICK_TOKEN: string;
  FRONTEND_URL: string;
}
```

#### 2. 部署到 Cloudflare

```bash
npm install -g wrangler
wrangler login
wrangler secret put ITICK_TOKEN
wrangler publish
```

---

### 方案 3: Vercel Serverless Functions

适合已部署在 Vercel 的项目。

#### 1. 创建 API 路由

在项目根目录创建 `api/itick-quote.ts`：

```typescript
// api/itick-quote.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { symbols, market } = req.query;

  if (!symbols || typeof symbols !== 'string') {
    return res.status(400).json({ error: 'Missing symbols parameter' });
  }

  try {
    const url = new URL('https://api-free.itick.io/quote');
    url.searchParams.append('symbols', symbols);
    if (market && typeof market === 'string') {
      url.searchParams.append('market', market);
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${process.env.ITICK_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`iTick API error: ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);

  } catch (error) {
    console.error('iTick proxy error:', error);
    res.status(500).json({
      error: 'Failed to fetch quotes',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
```

#### 2. 配置环境变量

在 Vercel 项目设置中添加：
- `ITICK_TOKEN`: 你的 iTick API Token
- `FRONTEND_URL`: 你的前端域名

---

## 部署清单

### 开发环境
- [ ] 创建后端项目
- [ ] 配置后端 `.env` 文件
- [ ] 启动后端服务器
- [ ] 修改前端 API 调用代码
- [ ] 更新前端 `.env` 文件
- [ ] 测试端到端流程

### 生产环境
- [ ] 选择部署方案（Express/Cloudflare/Vercel）
- [ ] 配置生产环境变量
- [ ] 部署后端服务
- [ ] 更新前端环境变量指向生产后端
- [ ] 部署前端应用
- [ ] 验证 Token 不再暴露在客户端
- [ ] 监控 API 使用情况

---

## 安全最佳实践

### 1. 环境变量管理
```bash
# ✅ 正确：后端环境变量
ITICK_TOKEN=secret_token

# ❌ 错误：前端环境变量（会暴露）
VITE_ITICK_TOKEN=secret_token
```

### 2. CORS 配置
```typescript
// ✅ 正确：仅允许特定域名
app.use(cors({
  origin: 'https://your-domain.com'
}));

// ❌ 错误：允许所有域名
app.use(cors({ origin: '*' }));
```

### 3. 速率限制
```typescript
// 使用 express-rate-limit
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟
  max: 100 // 限制 100 次请求
});

app.use('/api/itick', limiter);
```

### 4. 日志和监控
```typescript
// 记录 API 使用情况
app.use('/api/itick/*', (req, res, next) => {
  console.log({
    timestamp: new Date().toISOString(),
    ip: req.ip,
    path: req.path,
    query: req.query
  });
  next();
});
```

---

## 成本估算

### 方案对比

| 方案 | 月成本 | 优势 | 劣势 |
|------|--------|------|------|
| **Express (VPS)** | $5-10 | 完全控制、无限请求 | 需要维护服务器 |
| **Cloudflare Workers** | 免费-$5 | 全球 CDN、自动扩展 | 有请求限制 |
| **Vercel Functions** | 免费-$20 | 易于部署、与前端集成 | 冷启动延迟 |

---

## 常见问题

### Q: 是否必须使用后端代理？
A: 对于个人学习项目，可以接受 Token 暴露的风险（使用免费 Token）。但对于生产环境或公开部署的应用，强烈建议使用后端代理。

### Q: 后端代理会增加延迟吗？
A: 会有轻微延迟（通常 < 50ms），但安全性的提升远大于性能损失。

### Q: 如何监控 Token 使用情况？
A: 登录 iTick 控制台查看 API 使用统计，设置使用量告警。

### Q: 如果 Token 泄露怎么办？
A: 立即在 iTick 控制台撤销旧 Token，生成新 Token，并更新后端环境变量。

---

## 参考资源

- [iTick API 文档](https://api-free.itick.io/docs)
- [Express.js 文档](https://expressjs.com/)
- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Vercel Serverless Functions](https://vercel.com/docs/functions)
- [OWASP API Security](https://owasp.org/www-project-api-security/)

---

**最后更新**: 2026-02-05
**维护者**: Fund Tracker Team
