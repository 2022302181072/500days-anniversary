# 部署到 Render / Railway / Fly.io 等：把仓库连上平台，用 Docker 构建即可。
# 平台会设置环境变量 PORT，本服务已自动读取。
FROM node:22-alpine
WORKDIR /app
COPY . .
ENV NODE_ENV=production
EXPOSE 8080
ENV PORT=8080
CMD ["node", "backend/server.js"]
