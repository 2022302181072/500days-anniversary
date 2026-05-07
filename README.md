# 500天纪念日（localhost 打开）

## 出现 `ERR_CONNECTION_REFUSED` / 连接被拒绝？

说明 **服务没在跑**：必须先启动下面的服务，再访问网页；关掉运行 `node` 的窗口后，浏览器也会打不开。

**最简单**：双击本文件夹里的 **`start.bat`**（会新开一个窗口保持服务运行，并自动打开浏览器）。

**或手动**：

1. 在本文件夹打开终端，执行：`node backend/server.js`
2. 终端里会显示 **本机** 与 **局域网** 地址。本机用 **http://localhost:3344**；**同一 WiFi** 下的手机/其他电脑用终端里打印的 **http://192.168.x.x:3344**（服务需保持运行，且防火墙需放行）。

**说明**：`localhost` 只有你自己电脑能打开；**同一 WiFi** 下别人可用终端里打印的 **局域网 IP**。

（也可执行 `npm start`，效果相同。）

---

## 任何人都能打开（公网，不要求同一 WiFi）

`localhost` 和家里局域网 **都不能** 让外地、别的运营商的人直接访问。可选方式如下。

### 方式〇：GitHub Pages（通常不要信用卡，推荐替代 Render）

页面入口在仓库根目录的 **`index.html`**。在 **没有 Node 后端** 时（例如 GitHub 静态托管），浏览器会先请求 `/api/content` 失败，再 **自动读取同仓库的 `data/content.json`**，照片与音乐路径与本地一致（`photos/`、`music/` 等）。

1. 把本仓库推送到 GitHub（你已有仓库即可）。
2. 打开仓库 **Settings → Pages**。
3. **Build and deployment**：Source 选 **Deploy from a branch**，Branch 选 **`main`**，文件夹选 **`/ (root)`**，保存。
4. 等待一两分钟，页面会给出地址，一般为：  
   **`https://你的用户名.github.io/仓库名/`**  
   把该链接发给对方即可。

仓库根目录已包含 **`.nojekyll`**，避免 GitHub Pages 用 Jekyll 处理时忽略部分文件。

**说明**：GitHub Pages 上 **没有** `POST /api/content` 保存接口；改文案请编辑仓库里的 **`data/content.json`** 后 `git push`，等 Pages 刷新即可。

---

下面为 **隧道** 与 **Docker 云主机**（若你之后能绑卡或换账号再试）。

### 方式一：临时隧道（最快，适合先发给女朋友试）

在你电脑上：**先照常启动** `node backend/server.js`，再开第二个终端，安装并运行 **Cloudflare Tunnel**（免费）：

1. 打开 [cloudflared 安装说明](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/)，下载 Windows 版 `cloudflared.exe`，放到 PATH 或本文件夹。
2. 执行（端口与本地服务一致）：

```bash
cloudflared tunnel --url http://127.0.0.1:3344
```

3. 终端里会出现一个 **`https://xxxx.trycloudflare.com`** 之类的链接，**把这个链接发给任何人**，手机流量、外地 WiFi 都能打开。  
4. **关掉 cloudflared 或关电脑后，链接就失效**；每次重新运行命令，地址可能会变。

类似工具还有 [ngrok](https://ngrok.com/)（`ngrok http 3344`，需注册拿 token）。

### 方式二：部署到 Render（长期固定网址，推荐）

目标：得到 **`https://xxxx.onrender.com`**，任何人用手机流量、外地网络都能打开；**你的电脑不用一直开着**。

#### 1. 把项目放到 GitHub

1. 打开 [github.com](https://github.com) 注册/登录，右上角 **New repository**，建一个空仓库（例如 `500days-anniversary`），**不要**勾选「Add README」。
2. 在本项目文件夹打开终端（PowerShell），依次执行（把 `你的用户名` 和仓库名改成自己的）：

```bash
cd "c:\Users\18475\Desktop\500天纪念日"
git init
git add .
git commit -m "500天纪念日站点"
git branch -M main
git remote add origin https://github.com/你的用户名/500days-anniversary.git
git push -u origin main
```

若本机还没装 Git，请先安装 [Git for Windows](https://git-scm.com/download/win)。

**说明**：`music` 里若有大体积 mp3，整个仓库会变大；GitHub 单个文件建议 **不超过 100MB**。若超了，可把音乐压小或换短一点的文件再推送。

#### 2. 在 Render 上部署

1. 打开 [render.com](https://render.com) 注册/登录，建议用 **GitHub 授权登录**。
2. 控制台点 **New** → **Blueprint**（或 **Web Service**）。
3. **Blueprint**：连接你的 GitHub 仓库，选中刚推送的项目；Render 会识别根目录的 **`render.yaml`**，按提示 **Apply** 即可。  
   **若用 Web Service**：选 **Build and deploy from a Git repo** → 选仓库 → **Runtime** 选 **Docker** → Root Directory 留空 → **Create Web Service**。
4. 等待 **Build + Deploy** 完成（首次约几分钟）。成功后页面顶部会出现 **`https://xxx.onrender.com`**，这就是公网地址。

#### 3. 以后改文案 / 换图

改本地 **`data/content.json`** 或 **`photos` / `hobby` / `music`** 后，重新执行：

```bash
git add .
git commit -m "更新内容"
git push
```

Render 会自动重新部署（或你在控制台点 **Manual Deploy**）。**不要**只在云服务器网页上改文件——免费实例文件是临时的，以仓库为准最稳。

#### 4. 免费套餐常见现象

- **冷启动**：一段时间没人访问，第一次打开可能要 **等几十秒**「唤醒」，属正常。  
- **休眠**：长时间无访问会休眠，再次访问同样会慢一点。

---

仓库根目录已包含 **`Dockerfile`**（容器里跑 `node backend/server.js`）和 **`render.yaml`**（方便用 Blueprint 一键创建服务）。

---

## 改文案与照片

编辑 `data/content.json`。

- **回忆 20 张**：放在 **`photos`** 文件夹，配置里为 `photos/1.jpg`～`photos/20.jpg`（扩展名可按实际修改）。
- **遇见你之后的新奇事物（九宫格 9 张）**：放在 **`hobby`** 文件夹，配置里为 `hobby/1.jpg`～`hobby/9.jpg`，一页内 3×3 展示。
- **背景音乐**：把 mp3 放进 **`music`** 文件夹，在 `content.json` 里设置 `"musicUrl": "music/你的歌.mp3"`；右下角圆形按钮可暂停/继续。点击「进入纪念之旅」时会尝试自动播放（若浏览器拦截，再点一次音乐按钮即可）。
