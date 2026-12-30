# GTA6 资源分享目录 · 迅雷云盘

GTA6 迅雷云盘公开分享的实时目录网页。仓库入口 `index.html` 与 Cloudflare Worker 线上页面使用同一份构建产物，支持目录浏览、搜索、排序、移动端显示和 30 秒自动刷新。

## 在线地址

- GitHub Pages：https://hwescon.github.io/gta6-xunlei-share/
- Cloudflare Worker：https://gta6-xunlei-live.darkened-cardamom.workers.dev/
- 迅雷原分享：https://pan.xunlei.com/s/VP9xQsLWrkue2YXwM1yiCyOeA1?pwd=4ivj

GitHub Pages 页面直接调用 Cloudflare Worker 的公共只读接口 `/api/listing?fid=<目录ID>` 获取当前目录；Worker 从迅雷公开分享接口实时读取目录元数据。因此电脑关机、本机没有运行任何服务时，两个地址仍然可以刷新目录。接口临时不可用时，页面会显示内嵌快照并允许重试。

## 功能

- 单文件 HTML，内嵌页面样式、脚本与离线目录快照。
- 逐层进入文件夹、面包屑导航、返回上一级、搜索与排序。
- 文件大小、类型、更新时间和移动端适配。
- 当前目录每 30 秒自动刷新，也可手动刷新。
- 点击文件“下载”会打开迅雷原分享中包含该文件的文件夹。

## 文件信息

- 入口文件：`index.html`
- 大小：87,002 字节
- SHA-256：`ed0dddd95914a5e76f7bd85a25cc4b3ba4b19181a9d7a761bfbdd054673207a5`

## 维护说明

GitHub Pages 和 Cloudflare Worker 是两套独立托管，改动不会自动互相同步。更新页面时，需要重新构建同一份 HTML，并分别上传到 GitHub 仓库与部署到 Worker；如果只更新了 Worker 的接口逻辑，也请确认 GitHub Pages 页面的 API 地址仍可访问。

页面仅索引公开分享中的文件名、大小等目录信息，不缓存或代理文件内容；下载仍前往迅雷云盘官方页面。本仓库不包含任何迅雷账号凭据。

## 校验

PowerShell：

```powershell
Get-FileHash -Algorithm SHA256 .\index.html
```
