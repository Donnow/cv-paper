# 简历排版室

一个浏览器本地优先的 Markdown 简历编辑器：A4 预览、15 套版式、Markdown 导入导出、打印保存为 PDF。草稿、选色和证件照仅存当前浏览器，不写入 GitHub，也不会随域名迁移。

## 本地运行

需要 Node.js 22.12+。运行 `npm ci` 安装依赖，`npm run dev` 启动开发服务器。

- `npm test` 运行 Markdown 与版式单元测试，并检查 Vite 在空缓存下能否正确启动和加载 Preact。
- `npm run test:e2e` 构建应用并运行 Chromium 测试，覆盖旧草稿、实时预览、版式、证件照、Markdown 导入导出和移动端打印。首次运行前执行 `npx playwright install chromium`。
- `npm run build` 将 Preact 应用打包到 `dist/`，`npm run preview` 在本地预览构建结果。

GitHub Actions 会在公开仓库的 `main` 推送和 Pull Request 上运行上述测试与生产构建。

## 源码导览

源码位于 `src/`，Vite 生成的 `dist/` 用于部署。

- [`App.jsx`](src/App.jsx) 管理编辑状态、Markdown 导入导出与版式选择。[`draft.js`](src/draft.js) 读写浏览器草稿，兼容现有的保存格式。
- [`Editor.jsx`](src/components/Editor.jsx) 负责编辑器和语法提示。[`ThemeOptions.jsx`](src/components/ThemeOptions.jsx) 管理强调色和本地证件照。
- [`markdown.js`](src/markdown.js) 使用 Marked 解析 Markdown，处理简历分栏和联系图标，并产出抬头、引言和章节数据。[`Resume.jsx`](src/components/Resume.jsx) 将这些数据渲染为 Preact 组件。
- [`Preview.jsx`](src/components/Preview.jsx) 连接预览界面和文档数据。[`use-paper-layout.js`](src/use-paper-layout.js) 根据页面实测尺寸选择排版密度与预览缩放。
- [`themes.js`](src/themes.js) 注册版式和默认色。[`themes.css`](src/themes.css) 定义各版式的样式，[`style.css`](src/style.css) 定义编辑界面、纸张和打印的基础样式。

## Cloudflare

使用 Workers Static Assets，工作目录为仓库根目录。Wrangler 会先运行 `npm run build`，再上传 `dist/`。使用 Workers Builds 时，生产分支设为 `main`，控制台构建命令可留空，部署命令为 `npx wrangler deploy`。授权 GitHub App 时仅选择本仓库。

配置默认禁用公开的 workers.dev 和版本预览地址。部署后先为此 Worker 配置 Cloudflare Access，只允许自己的身份，再启用预期的访问地址。不要改整个 Cloudflare 账号的访问策略。切换域名前可先从原站下载 Markdown，再在新地址导入。

- [Workers GitHub 集成](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
- [Workers Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
