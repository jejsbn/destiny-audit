#!/bin/bash

echo "🔗 连接 GitHub 仓库脚本"
echo ""
echo "请先确保："
echo "1. 已在 GitHub 网页创建了名为 'destiny-audit' 的私有仓库"
echo "2. 知道你的 GitHub 用户名"
echo ""
read -p "请输入你的 GitHub 用户名: " github_username

if [ -z "$github_username" ]; then
    echo "❌ 用户名不能为空"
    exit 1
fi

repo_url="https://github.com/${github_username}/destiny-audit.git"

echo ""
echo "📋 准备连接仓库: $repo_url"
echo ""

# 检查是否已有远程仓库
if git remote -v | grep -q origin; then
    echo "⚠️  检测到已有远程仓库，是否删除并重新添加？(y/n)"
    read -p "> " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git remote remove origin
        echo "✅ 已删除旧远程仓库"
    else
        echo "❌ 取消操作"
        exit 1
    fi
fi

# 添加远程仓库
echo "🔗 添加远程仓库..."
git remote add origin "$repo_url"

# 确保在 main 分支
echo "📌 确保在 main 分支..."
git branch -M main

# 推送代码
echo "📤 推送代码到 GitHub..."
echo ""
echo "⚠️  如果提示输入用户名和密码："
echo "   - 用户名：你的 GitHub 用户名"
echo "   - 密码：使用 Personal Access Token（不是密码）"
echo "   - 创建 Token：https://github.com/settings/tokens"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 成功！代码已推送到 GitHub"
    echo "🌐 访问: https://github.com/${github_username}/destiny-audit"
    echo ""
    echo "下一步：在 Vercel 部署"
    echo "1. 访问 https://vercel.com"
    echo "2. 导入 destiny-audit 仓库"
    echo "3. 配置环境变量"
    echo "4. 部署！"
else
    echo ""
    echo "❌ 推送失败，请检查："
    echo "1. 仓库是否已创建"
    echo "2. 仓库地址是否正确"
    echo "3. 是否有推送权限"
fi
