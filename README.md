# GTA6 资源分享目录 · 迅雷云盘

GTA6 迅雷云盘公开分享的云端实时目录网页。页面、样式、脚本、Vice City 主题背景和离线兜底快照都在同一个 `index.html` 中，支持目录浏览、移动端显示和约 30 秒自动刷新。

## 在线地址

- GitHub Pages：https://hwescon.github.io/gta6-xunlei-share/
- 迅雷原分享：https://pan.xunlei.com/s/VP9xQsLWrkue2YXwM1yiCyOeA1?pwd=4ivj

GitHub Pages 直接从同一域名读取 `data/live.json`，不依赖 Cloudflare Worker、本机服务或浏览器插件。GitHub Actions 约每 6 分钟匿名读取迅雷公开分享的目录信息并重新发布 Pages，页面每 30 秒会读取一次最新快照；电脑关机后也能继续更新。只要当前网络能打开 GitHub Pages，就能读取最新目录。

如果 `data/live.json` 暂时读取失败，页面会保留上一次可用数据并提示重试；直接下载的 HTML 仍可显示构建时内嵌的离线快照。

## 功能

- 单文件 HTML，内嵌页面样式、脚本与离线目录快照。
- 逐层进入文件夹、面包屑导航、返回上一级、搜索与排序。
- 文件大小、类型、更新时间和移动端适配；文件夹大小按目录树递归汇总后同样显示在“大小”列。
- 当前目录每 30 秒读取一次最新云端快照，也可手动刷新。
- 点击文件夹名称、文件夹图标或“打开”按钮都能进入文件夹；点击文件名称或“下载”都会打开迅雷原分享中包含该文件的对应文件夹（使用 `folder_id` 深链）。
- GTA6 Vice City 迈阿密霓虹主题：内嵌 1672×941 WebP 日落海湾背景（棕榈树、天际线、直升机与跑车），叠加暗色渐变遮罩保证可读性。
- 半透明毛玻璃主卡片（`backdrop-filter: blur(20px)`、28px 圆角、半透明边框与霓虹阴影）；蓝色渐变文件夹图标、玫红色渐变 GTA6 标题、半透明胶囊同步状态栏。顶部仅保留图标与标题，已移除副标题胶囊和“迅雷原分享”按钮；底部不再显示说明/快照时间信息栏。
- “打开”按钮为 `linear-gradient(135deg, #ec36e9, #7854ff)` 紫粉渐变胶囊，支持悬停放大发光、按下缩小反馈；列表行悬停高亮，目录切换时逐行入场，刷新按钮点击时图标旋转，后台静默刷新不重播动画。
- PC、平板与手机响应式布局，390px 宽度无横向溢出，长文件夹名称自动换行且不挤压操作按钮。

## 文件信息

- 入口文件：`index.html`
- 大小：320,477 字节
- SHA-256：`a434c07f2b45f5cd337dff056a0099bdf2eef5e9b1e4931c69b37c57171dfae9`
- 内嵌离线快照：90 个目录、339 项，抓取时间 `2027-01-01T02:24:03.837Z`
- 背景图：1672×941 WebP，压缩后 167,640 字节，以 data URI 内嵌，无外部图片路径依赖

## 维护说明

- GitHub Pages 的 Source 设置为 **GitHub Actions**。
- 工作流 `.github/workflows/deploy.yml` 会在手动运行或推送 `index.html` 时执行。手动触发的一次运行成功后，最后一步会等待约 5 分半，再用仓库内置的 `GITHUB_TOKEN` 触发下一次 `workflow_dispatch`，形成约 6 分钟一轮的自动刷新链；这避免了 GitHub 原生 `schedule` 定时触发长时间不执行的问题。工作流会检查是否已有其他手动触发运行，避免重复分叉。
- 工作流运行 `scripts/sync-pages.mjs`（纯 Node 22，无浏览器依赖）生成 `dist/data/live.json`，再与 `index.html` 一起部署到 GitHub Pages。
- 页面数据与页面同源：`https://hwescon.github.io/gta6-xunlei-share/data/live.json`。
- 更新页面时重新运行本地构建，上传新的 `index.html` 即可；工作流文件或脚本有改动时也需同步上传仓库。

页面仅索引公开分享中的文件名、大小等目录信息，不缓存或代理文件内容；下载仍前往迅雷云盘官方页面。本仓库不包含任何迅雷账号凭据。

## 校验

PowerShell：

```powershell
Get-FileHash -Algorithm SHA256 .\index.html
curl.exe -sS -o NUL -w "%{http_code} %{size_download}`n" https://hwescon.github.io/gta6-xunlei-share/data/live.json
```
