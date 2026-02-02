# 🔗 连接 GitHub 仓库指南

## ✅ 已完成

- ✅ Git 已初始化
- ✅ 代码已提交（提交信息：Initial commit - 命运审计系统正式版）
- ✅ 所有文件已准备好

## 📋 下一步：在 GitHub 创建仓库并连接

### 方法 1：通过 GitHub 网页创建（推荐）

#### 步骤 1：创建仓库

1. 访问 https://github.com/new
2. **仓库名称**：`destiny-audit`
3. **描述**（可选）：`命运审计系统 - 聚合四种命理模型的精准洞察平台`
4. **可见性**：选择 **Private**（私有）
5. **重要**：不要勾选以下选项：
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license
6. 点击 **Create repository**

#### 步骤 2：连接本地仓库

创建完成后，GitHub 会显示一个页面，上面有仓库地址。复制 **HTTPS** 地址（格式：`https://github.com/你的用户名/destiny-audit.git`）

然后在终端运行：

```bash
cd "/Users/mac/Desktop/算命网页"
git remote add origin https://github.com/你的用户名/destiny-audit.git
git branch -M main
git push -u origin main
```

**注意**：将 `你的用户名` 替换为你的实际 GitHub 用户名。

---

### 方法 2：使用 GitHub CLI（如果以后想安装）

如果你想使用 GitHub CLI 自动化这个过程，可以安装：

```bash
# macOS
brew install gh

# 然后登录
gh auth login

# 创建仓库并推送
gh repo create destiny-audit --private --source=. --remote=origin --push
```

---

## 🚀 一键执行脚本

我已经为你准备了一个脚本，运行以下命令即可：

```bash
cd "/Users/mac/Desktop/算命网页"

# 请先替换 YOUR_USERNAME 为你的 GitHub 用户名
git remote add origin https://github.com/YOUR_USERNAME/destiny-audit.git
git branch -M main
git push -u origin main
```

---

## ⚠️ 如果遇到问题

### 问题 1：仓库已存在
如果仓库已经创建，直接运行连接命令即可。

### 问题 2：认证失败
如果推送时要求输入用户名和密码：
- 用户名：你的 GitHub 用户名
- 密码：使用 **Personal Access Token**（不是密码）
  - 创建 Token：https://github.com/settings/tokens
  - 选择 `repo` 权限

### 问题 3：远程仓库已存在
如果提示远程仓库已存在，先删除再添加：
```bash
git remote remove origin
git remote add origin https://github.com/你的用户名/destiny-audit.git
```

---

## ✅ 完成后

推送成功后，访问 `https://github.com/你的用户名/destiny-audit` 即可看到你的代码！

然后就可以在 Vercel 部署了：
1. 访问 https://vercel.com
2. 导入 `destiny-audit` 仓库
3. 配置环境变量
4. 部署！
