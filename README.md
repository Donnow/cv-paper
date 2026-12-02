# 简历排版室

一个浏览器本地优先的 Markdown 简历编辑器：A4 预览、15 套版式、Markdown 导入导出、打印保存为 PDF。草稿、选色和证件照仅存当前浏览器，不写入 GitHub，也不会随域名迁移。

## 本地运行

`python3 -m http.server 8000 --directory dist`，打开 http://localhost:8000 。

测试：`node --test test/render.test.cjs`。无运行时依赖或构建步骤。

## Cloudflare

使用 Workers Static Assets，工作目录为仓库根目录，`dist/` 为静态资源目录。使用 Workers Builds 时，生产分支设为 `main`，构建命令可留空，部署命令为 `npx wrangler deploy`。授权 GitHub App 时仅选择本仓库。

配置默认禁用公开的 workers.dev 和版本预览地址。部署后先为此 Worker 配置 Cloudflare Access，只允许自己的身份，再启用预期的访问地址。不要改整个 Cloudflare 账号的访问策略。切换域名前可先从原站下载 Markdown，再在新地址导入。

- [Workers GitHub 集成](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
- [Workers Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
