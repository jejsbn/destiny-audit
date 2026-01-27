# 🚀 快速部署指南

## ⚠️ 重要安全警告

**你的 API 密钥会暴露在前端代码中！**

Vite 的环境变量（`VITE_` 开头）会被打包到浏览器中，任何人都可以看到。

### 立即行动

1. **在 DeepSeek 控制台设置 API 使用限额**
2. **考虑使用 Serverless Functions 作为代理**（详见下方）

---

## 一键部署到 Vercel（推荐）

### 方法 1：使用脚本（推荐）

```bash
# 运行部署脚本
./deploy.sh

# 脚本会：
# 1. 检查 .env 文件安全
# 2. 初始化 Git（如果还没有）
# 3. 提交代码
# 4. 推送到 GitHub（需要你提供仓库地址）
```

### 方法 2：手动部署

#### 步骤 1：准备 GitHub 仓库

```bash
# 初始化 Git（如果还没有）
git init
git branch -M main

# 添加所有文件（.env 会被自动忽略）
git add .

# 提交
git commit -m "Initial commit: 合盘项目"

# 在 GitHub 创建新仓库（https://github.com/new）
# 然后推送代码
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

#### 步骤 2：在 Vercel 部署

1. 访问 [vercel.com](https://vercel.com)
2. 点击 "Sign Up" 使用 GitHub 账号登录
3. 点击 "Add New..." > "Project"
4. 导入你的 GitHub 仓库
5. **配置环境变量**（重要！）
   - 点击 "Environment Variables"
   - 添加：
     - `VITE_DEEPSEEK_API_KEY` = `sk-88d455896a0742618e9c301a5fcfaa11`
     - `VITE_API_URL` = `https://api.deepseek.com`
6. 点击 "Deploy"

#### 步骤 3：完成

部署完成后，Vercel 会给你一个 URL，例如：`https://your-project.vercel.app`

---

## 部署到 Netlify（备选）

### 步骤 1：准备 GitHub 仓库（同上）

### 步骤 2：在 Netlify 部署

1. 访问 [netlify.com](https://netlify.com)
2. 使用 GitHub 账号登录
3. 点击 "New site from Git"
4. 选择你的仓库
5. **配置环境变量**
   - 在 "Site settings" > "Environment variables"
   - 添加：
     - `VITE_DEEPSEEK_API_KEY` = `sk-88d455896a0742618e9c301a5fcfaa11`
     - `VITE_API_URL` = `https://api.deepseek.com`
6. 点击 "Deploy site"

---

## 🔒 更安全的方案：使用 Serverless Functions

如果你想保护 API 密钥，可以创建 API 代理：

### Vercel Serverless Functions

创建 `api/chat.js`:

```javascript
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { messages, stream = false } = await req.json()

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`, // 服务器端环境变量
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages,
      stream,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    return res.status(response.status).json(error)
  }

  if (stream) {
    // 处理流式响应
    res.setHeader('Content-Type', 'text/event-stream')
    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value)
      res.write(chunk)
    }
    res.end()
  } else {
    const data = await response.json()
    res.json(data)
  }
}
```

然后修改 `src/api.js`，将 API 调用改为调用 `/api/chat`。

---

## ✅ 检查清单

部署前请确认：

- [ ] `.env` 文件已添加到 `.gitignore`
- [ ] 没有在代码中硬编码 API 密钥
- [ ] GitHub 仓库已创建并推送代码
- [ ] 环境变量已在 Vercel/Netlify 配置
- [ ] 网站可以正常访问
- [ ] API 调用正常工作

---

## 🆘 遇到问题？

1. **构建失败**：检查 `package.json` 中的依赖是否正确
2. **API 调用失败**：检查环境变量是否正确配置
3. **页面空白**：检查浏览器控制台错误信息

更多信息请查看 [DEPLOY.md](./DEPLOY.md)
