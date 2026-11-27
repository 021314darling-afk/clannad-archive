# CLANNAD · 光玉纪事（个人纪念站）

一个用来收藏 **CLANNAD** 人物记忆、壁纸截图与经典台词的个人静态网站。支持**日间樱花坂 / 夜间光玉星空**双主题一键切换，电脑与手机端均可流畅浏览。

## 1. 本地预览方式
* **最简单**：直接在文件管理器里双击打开 [`index.html`](index.html) 即可在浏览器中查看（无需任何构建工具或服务器）。
* **推荐在线托管**：把本文件夹上传到 GitHub 后，可免费绑定 **GitHub Pages**、**Cloudflare Pages** 或 **腾讯云 EdgeOne Pages**，手机流量随时打开且更新方便。

## 2. 如何自己添加图片、人物与台词？

### 添加画廊图片
1. 把你的动漫截图、壁纸或插画放到 `images/` 目录下（例如 `images/my-nagisa.jpg`）。
2. 打开 `data/gallery.js`，复制一段条目并修改 `title`、`category`（可选：`学园篇` / `After Story` / `小镇风景`）、`src` 和 `caption` 即可。

### 修改或新增人物 / 更换人物头像
1. 如果你有自己喜欢的人物头像图片，放到 `images/characters/` 下（例如 `images/characters/nagisa.jpg`）。
2. 打开 `data/characters.js`，把对应人物的 `avatar: ''` 改为 `avatar: 'images/characters/nagisa.jpg'`，保存刷新即可。

### 新增经典台词或个人随笔
* 打开 `data/quotes.js`，按格式追加新的 `{ id, arc, speaker, scene, text }` 条目即可。
