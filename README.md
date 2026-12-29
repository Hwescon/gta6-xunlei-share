# GTA6 资源分享目录 · 迅雷云盘

GTA6 迅雷云盘分享的单文件目录网页。为便于在 GitHub Pages 上直接访问，入口文件在本仓库内命名为 `index.html`；它与本地原始文件 `GTA6-迅雷云盘分享.html` 字节完全一致。

## 文件信息

- 原始文件名：`GTA6-迅雷云盘分享.html`
- 大小：86,314 字节
- SHA-256：`5E67AAB28DDD658AD49E2958828CDD51D55B85E87E718D860DEE557F0826843D`

## 使用说明

- 直接打开 `index.html`，或访问 GitHub Pages 线上地址：https://hwsecon.github.io/gta6-xunlei-share/
- 页面为单文件 HTML，内置目录快照，支持目录浏览、搜索、排序与移动端显示。
- 页面会定时尝试连接本机配套的实时服务（`http://127.0.0.1:8787/api`）以刷新迅雷云盘目录；无法连接时显示内嵌快照。
- 本仓库仅存放网页文件，不包含本地实时服务程序与任何云盘账号凭据。

## 校验

PowerShell：

```powershell
Get-FileHash -Algorithm SHA256 .\index.html
```
