# 🔐 Security Policy

**Last Updated**: 2026-02-05

---

## 安全概述

Fund Tracker 是一个客户端应用，所有数据处理都在浏览器中进行。我们重视安全性，但当前架构存在一些已知的安全限制。

---

## 🚨 已知安全问题

### 1. API Token 暴露（高风险）

**问题描述**:
- iTick API token 通过 Vite 环境变量（`VITE_` 前缀）配置
- 构建时会被嵌入到客户端 JavaScript bundle
- 任何人都可以通过浏览器开发者工具提取 token

**影响范围**:
- 仅影响配置了 iTick token 的用户
- 不影响核心功能（中国基金估值）

**风险等级**: 🔴 **HIGH**

**缓解措施**:
1. **短期**（个人学习）:
   - 仅使用 iTick 免费 token（每日 100 次请求限制）
   - 不要绑定支付方式
   - 定期轮换 token
   - 监控使用情况

2. **长期**（生产环境）:
   - 实现后端代理服务器
   - Token 存储在服务端环境变量
   - 详见 [`docs/BACKEND_PROXY_SOLUTION.md`](./docs/BACKEND_PROXY_SOLUTION.md)

**状态**: ⚠️ 已文档化，等待用户选择缓解方案

---

### 2. 本地存储数据（低风险）

**问题描述**:
- 用户的自选基金和持仓数据存储在浏览器 localStorage
- 同域名下的其他脚本可以访问这些数据

**影响范围**:
- 仅包含基金代码、份额、成本价等非敏感信息
- 不包含身份信息、密码、支付信息

**风险等级**: 🟢 **LOW**

**缓解措施**:
- 数据本身不敏感（公开市场数据）
- 用户可随时清除浏览器数据
- 未来可考虑加密存储（可选）

**状态**: ✅ 可接受的风险

---

### 3. 第三方 API 依赖（中风险）

**问题描述**:
- 依赖第三方公开 API（天天基金网、腾讯财经、iTick）
- 这些 API 可能随时变更或下线
- 无法保证数据准确性和可用性

**影响范围**:
- 应用功能可能受影响
- 数据可能不准确或延迟

**风险等级**: 🟡 **MEDIUM**

**缓解措施**:
- 实现多层回退机制
- 显示数据来源和更新时间
- 明确免责声明

**状态**: ✅ 已实现缓解措施

---

## 🛡️ 安全最佳实践

### 对于用户

#### 个人学习使用
```bash
# 1. 使用免费 token
VITE_ITICK_TOKEN=free_token_here

# 2. 不要提交到 Git
echo ".env.local" >> .gitignore

# 3. 定期检查使用情况
# 访问 https://itick.io/dashboard
```

#### 公开部署
```bash
# 1. 实现后端代理（必须）
# 参考 docs/BACKEND_PROXY_SOLUTION.md

# 2. 移除前端 token
# 删除 .env.local 中的 VITE_ITICK_TOKEN

# 3. 验证 token 未暴露
npm run build
grep -r "your_token" dist/  # 应该无输出
```

---

### 对于开发者

#### 代码审查
- [ ] 不要在代码中硬编码敏感信息
- [ ] 不要将 `.env.local` 提交到 Git
- [ ] 使用 TypeScript 确保类型安全
- [ ] 验证所有用户输入

#### 依赖管理
```bash
# 定期检查依赖漏洞
npm audit

# 更新依赖
npm update

# 检查过时的依赖
npm outdated
```

#### 环境变量
```bash
# ✅ 正确：后端环境变量（不会暴露）
ITICK_TOKEN=secret

# ❌ 错误：前端环境变量（会暴露）
VITE_ITICK_TOKEN=secret
```

---

## 🔍 安全审计

### 自动化检查

```bash
# 1. 依赖漏洞扫描
npm audit

# 2. 代码质量检查
npm run lint

# 3. 类型检查
npm run build

# 4. 搜索敏感信息
git grep -i "password\|secret\|token\|api_key"
```

### 手动检查

- [ ] 检查 `.gitignore` 是否包含 `.env.local`
- [ ] 检查 Git 历史是否包含敏感信息
- [ ] 检查生产 bundle 是否包含 token
- [ ] 检查 CORS 配置是否正确
- [ ] 检查是否有 XSS 漏洞

---

## 📊 威胁模型

### 攻击场景分析

| 攻击场景 | 可能性 | 影响 | 缓解措施 |
|----------|--------|------|----------|
| **Token 提取** | 🔴 高 | 🟡 中 | 使用免费 token + 后端代理 |
| **API 滥用** | 🟡 中 | 🟢 低 | 速率限制 + 监控 |
| **XSS 攻击** | 🟢 低 | 🟡 中 | React 自动转义 + CSP |
| **CSRF 攻击** | 🟢 低 | 🟢 低 | 无状态应用，无敏感操作 |
| **中间人攻击** | 🟢 低 | 🟡 中 | 使用 HTTPS |

---

## 🚀 安全路线图

### 已完成 ✅
- [x] 文档化 API token 暴露风险
- [x] 提供后端代理解决方案
- [x] 创建安全检查清单
- [x] 添加 `.env.example` 文件

### 进行中 🔄
- [ ] 添加输入验证（P0-2）
- [ ] 改进错误处理（P0-3）

### 计划中 📋
- [ ] 实现 Content Security Policy (CSP)
- [ ] 添加 Subresource Integrity (SRI)
- [ ] 实现请求签名验证（后端代理）
- [ ] 添加安全相关的单元测试

---

## 📞 报告安全问题

### 如何报告

如果你发现安全漏洞，请**不要**公开披露。请通过以下方式报告：

1. **GitHub Issues**（非敏感问题）:
   - 创建 Issue，标记为 `security`
   - 描述问题和复现步骤

2. **私密报告**（敏感问题）:
   - 发送邮件到项目维护者
   - 包含详细的漏洞描述和 PoC

### 响应时间

- **确认**: 48 小时内
- **初步评估**: 7 天内
- **修复发布**: 30 天内（取决于严重程度）

---

## 📚 安全资源

### 内部文档
- [后端代理解决方案](./docs/BACKEND_PROXY_SOLUTION.md)
- [代码审查报告](./CODE_REVIEW.md)
- [开发指南](./README.md#开发指南)

### 外部资源
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [React Security Best Practices](https://react.dev/learn/security)
- [Vite Security](https://vitejs.dev/guide/env-and-mode.html#env-files)

---

## 📝 变更日志

| 日期 | 变更 | 影响 |
|------|------|------|
| 2026-02-05 | 创建 SECURITY.md | 文档化安全政策 |
| 2026-02-05 | 增强 README 安全警告 | 提高用户安全意识 |
| 2026-02-05 | 创建后端代理方案文档 | 提供安全解决方案 |

---

## ⚖️ 免责声明

本应用按"原样"提供，不提供任何明示或暗示的保证。使用本应用的风险由用户自行承担。

**特别声明**:
- 本应用不收集、存储或传输用户的个人身份信息
- 所有数据处理都在用户浏览器本地进行
- 第三方 API 调用遵循其各自的隐私政策
- 估值数据仅供参考，不作为投资建议

---

**维护者**: Fund Tracker Team
**最后更新**: 2026-02-05
**版本**: v1.0
