# 部署指南

## ⚠️ 重要安全警告

**当前代码存在 API 密钥泄露风险！**

Vite 的环境变量（以 `VITE_` 开头）会被打包到前端代码中，这意味着 API 密钥会暴露在浏览器中。

### 解决方案（三选一）

#### 方案 1：使用 Vercel Serverless Functions（推荐）

创建 API 代理，将 API 密钥保存在服务器端。

#### 方案 2：使用 Netlify Functions

类似 Vercel，使用 Netlify 的 Serverless Functions。

#### 方案 3：接受风险（不推荐）

如果这是个人项目或测试项目，可以暂时接受风险，但需要：
- 设置 API 密钥的 IP 白名单
- 设置 API 使用限额
- 定期更换密钥

---

## 部署到 Vercel（推荐）

### 步骤 1：准备 GitHub 仓库

```bash
# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: 合盘项目"

# 在 GitHub 创建新仓库，然后：
git remote add origin https://github.com/你的用户名/合盘.git
git branch -M main
git push -u origin main
```

### 步骤 2：在 Vercel 部署

1. 访问 [vercel.com](https://vercel.com)
2. 使用 GitHub 账号登录
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. **重要：配置环境变量**
   - 在项目设置中找到 "Environment Variables"
   - 添加：
     - `VITE_DEEPSEEK_API_KEY` = 你的 API 密钥
     - `VITE_API_URL` = `https://api.deepseek.com`
6. 点击 "Deploy"

### 步骤 3：使用 Serverless Functions（更安全，可选）

如果需要更安全，可以创建 API 代理：

创建 `api/chat.js`:
```javascript
export default async function handler(req, res) {
  const { messages } = await req.json()
  
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages,
      stream: true,
    }),
  })
  
  // 处理流式响应...
}
```

---

## 部署到 Netlify

### 步骤 1：准备 GitHub 仓库（同上）

### 步骤 2：在 Netlify 部署

1. 访问 [netlify.com](https://netlify.com)
2. 使用 GitHub 账号登录
3. 点击 "New site from Git"
4. 选择你的仓库
5. **配置环境变量**
   - 在 "Site settings" > "Environment variables"
   - 添加：
     - `VITE_DEEPSEEK_API_KEY` = 你的 API 密钥
     - `VITE_API_URL` = `https://api.deepseek.com`
6. 点击 "Deploy site"

---

## 环境变量配置

### Vercel
在项目设置中配置：
- `VITE_DEEPSEEK_API_KEY`
- `VITE_API_URL`

### Netlify
在 Site settings > Environment variables 中配置：
- `VITE_DEEPSEEK_API_KEY`
- `VITE_API_URL`

---

## 检查清单

- [ ] `.env` 文件已添加到 `.gitignore`
- [ ] 没有在代码中硬编码 API 密钥
- [ ] GitHub 仓库已创建
- [ ] 环境变量已在部署平台配置
- [ ] 网站可以正常访问

---

## 推荐：Vercel vs Netlify

**推荐使用 Vercel**，原因：
- 对 Vite/React 项目支持更好
- 部署速度更快
- 自动 HTTPS
- 更好的开发体验
