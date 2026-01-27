# 合盘 Converge

聚合四种命理模型，为您提供跨维度的精准洞察。

## ⚠️ 重要安全警告

**当前代码存在 API 密钥泄露风险！**

Vite 的环境变量（以 `VITE_` 开头）会被打包到前端代码中，这意味着 API 密钥会暴露在浏览器中。

### 解决方案

1. **使用 Serverless Functions（推荐）**：创建 API 代理，将 API 密钥保存在服务器端
2. **设置 API 限制**：在 DeepSeek 控制台设置 IP 白名单和使用限额
3. **定期更换密钥**：定期轮换 API 密钥

详见 [DEPLOY.md](./DEPLOY.md)

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 环境变量

创建 `.env` 文件：

```
VITE_DEEPSEEK_API_KEY=你的API密钥
VITE_API_URL=https://api.deepseek.com
```

**注意：** `.env` 文件已添加到 `.gitignore`，不会被提交到 Git。

## 部署

推荐使用 **Vercel** 进行部署，详见 [DEPLOY.md](./DEPLOY.md)。

## 技术栈

- React 19
- Vite
- lunar-javascript（八字计算）
- DeepSeek API（AI 分析）

## 许可证

MIT
