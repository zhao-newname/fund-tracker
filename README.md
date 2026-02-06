# 基金实时估值工具

基于 React + TypeScript + Tailwind CSS 的基金实时估值工具，支持基金查询、实时估值、自选列表管理和持仓收益计算。

## 功能特性

- **基金搜索**: 支持按基金代码或名称搜索
- **自选管理**: 添加/删除自选基金
- **实时估值**: 自动刷新基金估值数据（30秒间隔）
  - 官方估值（优先）
  - 指数跟踪法（指数型基金）
  - 持仓加权法（主动型基金）
- **持仓计算**: 计算持仓市值、收益和收益率
- **历史走势**: 查看基金历史净值走势图
- **多市场支持**: 支持中国、香港、日本、台湾、韩国、美国股票行情
- **数据持久化**: 使用 localStorage 保存自选和持仓数据

## 技术栈

- React 19
- TypeScript
- Tailwind CSS
- Vite
- Recharts (图表库)
- React Router

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

## 配置说明

### iTick API Token（可选）

如需支持国际股票行情（日本、台湾、韩国、美国），可配置 iTick API token。

#### 快速配置

1. 从 [iTick.io](https://itick.io) 获取免费 API token
2. 复制 `.env.example` 为 `.env.local`：
   ```bash
   cp .env.example .env.local
   ```
3. 编辑 `.env.local`，填入你的 token：
   ```env
   VITE_ITICK_TOKEN=your_token_here
   ```

---

### 🔐 安全警告（重要！）

#### ⚠️ Token 暴露风险

**当前架构的安全限制**：

iTick API token 会被**完全暴露**在客户端代码中，因为：
- Vite 环境变量（`VITE_` 前缀）在构建时会嵌入到 JavaScript bundle
- 任何人都可以通过浏览器开发者工具（Network 或 Sources 面板）提取 token
- Token 一旦暴露，无法撤回已部署的版本

**实际安全影响**：

| 风险 | 影响程度 | 说明 |
|------|----------|------|
| 🔴 **Token 被盗用** | 高 | 他人可以使用你的 token 调用 API，直到配额耗尽 |
| 🟡 **配额耗尽** | 中 | 免费版每日 100 次请求可能被快速消耗 |
| 🟡 **意外费用** | 中 | 如果使用付费 token，可能产生意外账单 |
| 🟢 **数据泄露** | 低 | iTick API 仅提供公开市场数据，无敏感信息 |

---

#### ✅ 安全最佳实践

**1. 仅使用免费 Token（强烈推荐）**
```bash
# ✅ 正确：使用 iTick 免费版
# - 每日 100 次请求限制
# - 无需绑定支付方式
# - 即使被盗用，损失有限

# ❌ 错误：使用付费 Token
# - 可能产生意外费用
# - 被盗用后难以追责
```

**2. 定期轮换 Token**
```bash
# 建议每月更换一次 token
# 1. 登录 iTick 控制台
# 2. 撤销旧 token
# 3. 生成新 token
# 4. 更新 .env.local
```

**3. 监控使用情况**
- 定期检查 [iTick 控制台](https://itick.io/dashboard) 的 API 使用统计
- 设置使用量告警（如果可用）
- 发现异常立即撤销 token

**4. 生产环境使用后端代理（推荐）**

对于公开部署的应用，强烈建议实现后端代理服务器：

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Browser   │─────▶│   Backend   │─────▶│  iTick API  │
│  (Frontend) │      │    Proxy    │      │             │
└─────────────┘      └─────────────┘      └─────────────┘
                           │
                           ▼
                     Token 安全存储
                     在服务端环境变量
```

**优势**：
- ✅ Token 完全隐藏在服务端
- ✅ 可添加速率限制和访问控制
- ✅ 可随时更换 token 无需重新部署前端
- ✅ 可记录和监控 API 使用情况

**实现指南**：详见 [`docs/BACKEND_PROXY_SOLUTION.md`](./docs/BACKEND_PROXY_SOLUTION.md)

---

#### 🤔 不配置 iTick Token 的影响

如果选择不配置 iTick token（推荐个人学习使用）：

| 功能 | 是否可用 | 说明 |
|------|----------|------|
| ✅ 中国 A 股行情 | 可用 | 通过腾讯财经 API，无需 token |
| ✅ 基金估值计算 | 可用 | 核心功能不受影响 |
| ✅ 持仓收益计算 | 可用 | 完全正常 |
| ❌ 日本股票行情 | 不可用 | 需要 iTick API |
| ❌ 台湾股票行情 | 不可用 | 需要 iTick API |
| ❌ 韩国股票行情 | 不可用 | 需要 iTick API |
| ❌ 美国股票行情 | 不可用 | 需要 iTick API |

**结论**：对于仅关注中国基金的用户，无需配置 iTick token。

---

#### 📚 相关文档

- [后端代理完整实现方案](./docs/BACKEND_PROXY_SOLUTION.md) - Express/Cloudflare/Vercel 三种方案
- [iTick API 官方文档](https://api-free.itick.io/docs)
- [代码审查报告](./CODE_REVIEW.md) - 包含更多安全建议

## 使用说明

### 1. 搜索基金

在搜索框输入基金代码或名称，系统会自动搜索匹配的基金。

### 2. 添加自选

点击搜索结果中的"添加"按钮，将基金添加到自选列表。

### 3. 查看估值

自选列表会显示所有基金的实时估值和涨跌幅，红色表示上涨，绿色表示下跌。

### 4. 设置持仓

点击基金卡片进入详情页，在持仓计算器中输入持有份额和成本价，点击"保存持仓"。

### 5. 查看收益

保存持仓后，基金卡片和详情页会显示持仓市值、收益和收益率。

## 项目结构

```
src/
├── components/          # 组件
│   ├── FundSearch.tsx   # 搜索组件
│   ├── FundList.tsx     # 自选列表
│   ├── FundCard.tsx     # 基金卡片
│   ├── FundDetail.tsx   # 详情页
│   ├── Calculator.tsx   # 持仓计算器
│   └── HoldingsDisplay.tsx  # 持仓明细
├── services/            # 服务层
│   ├── fundApi.ts       # 主 API 调用
│   ├── valuationCalculator.ts  # 估值计算
│   ├── itickApi.ts      # 国际股票行情
│   ├── officialEstimateApi.ts  # 官方估值
│   └── storage.ts       # 本地存储
├── types/               # 类型定义
│   └── fund.ts
├── hooks/               # 自定义Hooks
│   └── useLocalStorage.ts
├── utils/               # 工具函数
│   ├── format.ts
│   └── tradingTime.ts
├── App.tsx              # 主应用
└── main.tsx             # 入口文件
```

## 数据来源

- **基金数据**: 天天基金网（Eastmoney）公开接口
- **中国股票**: 腾讯财经 API
- **国际股票**: iTick API（可选）

数据仅供参考，不作为投资依据。

## ⚠️ 注意事项

### 数据和估值
1. **估值准确性**: 估值数据为计算值，仅供参考，不作为投资依据
2. **持仓数据**: 来自基金季报，可能与实际持仓有差异（最多延迟 3 个月）
3. **数据延迟**: 股票价格有延迟（通常 < 1 分钟），非实时行情

### 使用建议
4. **刷新间隔**: 建议设置不低于 30 秒，避免频繁请求导致 API 限制
5. **API 限制**: 部分基金可能因 API 限制或数据缺失无法获取估值
6. **数据存储**: 持仓数据仅存储在本地浏览器，清除浏览器数据会丢失

### 安全性
7. **🔐 iTick Token 安全**:
   - **个人学习**: 可接受 token 暴露风险（使用免费 token）
   - **公开部署**: 必须使用后端代理（详见配置说明）
   - **生产环境**: 强烈建议实现完整的后端服务
8. **隐私保护**: 本应用不收集任何用户数据，所有数据存储在本地

## ⚠️ 已知限制

### 1. 🔐 API Token 安全性（重要）

**限制**: iTick API token 完全暴露在客户端 JavaScript 代码中

**原因**: Vite 环境变量（`VITE_` 前缀）在构建时会嵌入到 bundle

**风险**: 任何人都可以提取并滥用你的 token

**缓解措施**:
- ✅ 仅使用免费 token（每日 100 次请求限制）
- ✅ 定期轮换 token
- ✅ 监控 iTick 控制台的使用情况
- ✅ 生产环境使用后端代理（详见 [`docs/BACKEND_PROXY_SOLUTION.md`](./docs/BACKEND_PROXY_SOLUTION.md)）

### 2. 🌐 浏览器支持

**限制**: 仅支持现代浏览器（ES2020+）

**要求**:
- Chrome 80+
- Firefox 72+
- Safari 13.1+
- Edge 80+

### 3. 🚦 API 速率限制

**限制**: 第三方 API 有速率限制

**具体限制**:
- iTick API 免费版: 100 次/天
- 天天基金网 API: 未知（建议不低于 30 秒刷新间隔）
- 腾讯财经 API: 未知

**建议**: 设置合理的刷新间隔，避免频繁请求

### 4. 🧪 测试覆盖

**限制**: 当前无自动化测试

**影响**: 代码变更可能引入未被发现的 bug

**计划**: 详见 [`CODE_REVIEW.md`](./CODE_REVIEW.md) 和 [`dev/active/code-review-2026/`](./dev/active/code-review-2026/)

### 5. 📊 数据准确性

**限制**: 估值数据为计算值，非官方数据

**说明**:
- 持仓数据来自季报，可能与实际持仓有差异
- 估值计算基于实时股价，存在时间延迟
- 仅供参考，不作为投资决策依据

## 开发指南

### 🔐 安全检查清单

在部署应用前，请确认以下安全措施：

#### 个人学习/本地开发
- [ ] 使用 iTick 免费 token（每日 100 次请求限制）
- [ ] 不要将 `.env.local` 提交到 Git
- [ ] 定期检查 iTick 控制台的使用情况

#### 公开部署/生产环境
- [ ] **必须**实现后端代理服务器（详见 [`docs/BACKEND_PROXY_SOLUTION.md`](./docs/BACKEND_PROXY_SOLUTION.md)）
- [ ] 移除前端代码中的 `VITE_ITICK_TOKEN`
- [ ] 配置 CORS 仅允许你的域名
- [ ] 添加速率限制保护
- [ ] 设置 API 使用量告警
- [ ] 使用 HTTPS 加密传输
- [ ] 定期轮换 API token

#### 验证 Token 是否暴露
```bash
# 构建生产版本
npm run build

# 搜索 bundle 中是否包含 token
grep -r "your_token_here" dist/

# ✅ 正确：无输出（token 未暴露）
# ❌ 错误：找到 token（需要实现后端代理）
```

---

### 代码质量

- 使用 TypeScript 确保类型安全
- ESLint 代码检查
- 遵循一致的代码风格

### 贡献指南

1. 阅读 `CODE_REVIEW.md` 了解代码质量标准
2. 遵循现有代码风格和模式
3. 为新功能添加 TypeScript 类型
4. 充分测试后再提交

## License

MIT

## 免责声明

本应用仅供学习和参考使用。提供的数据和估值均为估算值，不应作为投资决策的唯一依据。请务必通过官方渠道验证信息，并在做出投资决策前咨询专业金融顾问。

---

**注意**: 这是个人项目，与任何基金公司或金融机构无关。
