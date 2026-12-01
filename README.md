# Folio 开发管理工作台

Folio 用六个阶段组织多个开发项目，将任务、AI 协作、工具、截图和验证结果串在一起。打开工作台即可用内置示例项目体验，也可以创建自己的项目。

## 离线使用

从 [Releases](https://github.com/SiHuoqwq/-folio-dev-workbench/releases) 下载离线完整版 ZIP，完整解压后用 Edge 或 Chrome 打开 `打开工作台.html`。也可以让本机 AI 助手打开这个文件。项目数据保存在当前浏览器，建议持续使用同一浏览器和文件位置。

## 从源码启动

使用 Node.js 22.22.2 和 npm，在仓库根目录执行：

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。运行 `npm test` 验证测试，运行 `npm run build` 生成生产构建。

设计与实施文档位于 [docs](docs/)，独立的网页收藏夹示例位于 [read-later](read-later/)。
