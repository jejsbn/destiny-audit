#!/bin/bash

# 合盘项目一键部署脚本

echo "🚀 开始部署流程..."

# 检查 .env 文件是否存在
if [ -f .env ]; then
    echo "⚠️  警告：检测到 .env 文件"
    echo "   请确保 .env 已在 .gitignore 中，不会被提交到 Git"
    read -p "   继续？(y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 检查是否已初始化 Git
if [ ! -d .git ]; then
    echo "📦 初始化 Git 仓库..."
    git init
    git branch -M main
fi

# 检查是否有未提交的更改
if [ -n "$(git status --porcelain)" ]; then
    echo "📝 检测到未提交的更改，正在添加文件..."
    git add .
    
    echo "💬 请输入提交信息（直接回车使用默认信息）："
    read commit_msg
    if [ -z "$commit_msg" ]; then
        commit_msg="Deploy: 合盘项目"
    fi
    
    git commit -m "$commit_msg"
    echo "✅ 文件已提交"
else
    echo "✅ 没有未提交的更改"
fi

# 检查是否已设置远程仓库
if [ -z "$(git remote -v)" ]; then
    echo ""
    echo "🔗 请先在 GitHub 创建仓库，然后运行以下命令："
    echo "   git remote add origin https://github.com/你的用户名/仓库名.git"
    echo "   git push -u origin main"
    echo ""
    echo "或者告诉我你的 GitHub 仓库地址，我可以帮你设置"
    read -p "GitHub 仓库地址（留空跳过）: " repo_url
    if [ ! -z "$repo_url" ]; then
        git remote add origin "$repo_url"
        echo "✅ 已设置远程仓库"
    fi
fi

# 推送到 GitHub
if [ -n "$(git remote -v)" ]; then
    echo "📤 推送到 GitHub..."
    git push -u origin main
    echo "✅ 代码已推送到 GitHub"
else
    echo "⚠️  未设置远程仓库，跳过推送"
fi

echo ""
echo "🎉 部署准备完成！"
echo ""
echo "下一步："
echo "1. 访问 https://vercel.com 或 https://netlify.com"
echo "2. 使用 GitHub 账号登录"
echo "3. 导入你的仓库"
echo "4. 在项目设置中配置环境变量："
echo "   - VITE_DEEPSEEK_API_KEY = 你的 API 密钥"
echo "   - VITE_API_URL = https://api.deepseek.com"
echo "5. 点击部署"
echo ""
echo "⚠️  重要安全提示："
echo "   Vite 的环境变量会被打包到前端代码中，API 密钥会暴露！"
echo "   建议使用 Serverless Functions 作为代理（详见 DEPLOY.md）"
