# Keronshans Blog 1.0

这是网站的开发仓库。Next.js 16 和 React 19 负责页面与 API，OpenNext 将网站打包为 Cloudflare Worker。文章、模板和站点配置保存在独立的私有内容仓库，`release.json` 指定网站使用的内容版本。

## 写一篇文章

用任意编辑器写 Markdown。第一行可以写 `# 文章标题`，正文支持公式、代码块和相对路径图片。安装依赖后，在本仓库运行下面的命令，打开终端打印的文章地址。

```powershell
npm run post -- "C:\Notes\二分查找.md"
```

只检查变更加 `--dry-run`。确认后加 `--publish` 会提交并推送独立内容仓库、更新本地 `release.json`，网站上线仍需单独部署。详见[写作指南](docs/CONTENT-PUBLISHING.md)。

## 从哪里开始

| 要做的事 | 入口 |
| --- | --- |
| 改页面、组件、配色 | `src/app/`、`src/components/`、`src/themes/` |
| 改首页精选、个人简介、分类或导航 | 作者目录的 `site.json`，字段示例见 [站点默认值](src/content/site-defaults.json) |
| 写文章、上传配图、更新站点配置 | [命令行发布指南](docs/CONTENT-PUBLISHING.md) |
| 查内容读取、搜索、互动或迁移脚本 | [项目结构和数据流](docs/PROJECT_MAP.md) |
| 查构建与上线流程 | [发行范围](docs/adr/0004-release-v1-scope.md) 和 [GitHub Actions](.github/workflows/deploy.yml) |

## 本地运行

需要 Node.js 24、npm 和 Git。请用与 CI 一致的 npm 11.21.3 更新锁文件，避免旧版 npm 在 Windows 上遗漏可选依赖。`npm run check` 可以独立运行，启动网站和构建还需要独立内容仓库的读取权限。

```powershell
npm ci
npm run check
npm run dev
```

`release.json` 固定内容仓库和完整 commit SHA。`content:checkout` 创建只读 `.content/` checkout，拒绝覆盖未提交修改；Windows 禁用换行转换以保证 manifest 字节摘要。开发服务启动时生成资源和路由快照。作者编辑应放在独立工作区，不能直接改发行 checkout。

## 发行

```powershell
npm run content:verify
npm run build:cloudflare
npm run preview:built -- --port 8787
npm run check:site -- http://127.0.0.1:8787
# 关闭预览后部署同一产物
npm run deploy:built
npm run check:site -- https://keronshans.top
```

构建生成 `.open-next/release-artifact.json`，部署前核对源码和产物摘要。源码或产物变化必须重建。`deploy.ps1` 使用相同 npm 入口，不会自动提交工作区。

GitHub 每次 main push/PR 无条件运行检查。生产 workflow 只接受 main 的手动触发，使用仓库中提交的 pin，串行发布并归档产物、验证公网健康。首次使用需要配置 `CONTENT_REPO_TOKEN`（只读内容仓库）、`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID` secrets 和 `PRODUCTION_URL` variable。未配置时手动发布明确失败；本地 Cloudflare OAuth 可以独立发行。

## 内容与安全

选文发布只导出指定的 Markdown 和引用图片，自动补齐文章元数据。整库发布仅扫描 `Published/`。旧地址返回 308，撤稿地址返回 410。正文 API 只读，D1 用于互动和运行数据。详见 [CONTENT-PUBLISHING](docs/CONTENT-PUBLISHING.md)。

生产后台默认关闭：`PRODUCTION_ADMIN_ENABLED=false`，旧密码和 HMAC 会话不再用于生产认证。后续启用必须配置 Access 的 team domain、AUD、管理员 sub，并显式开启。密码仅用于本地开发。无 Turnstile 配置时生产评论/点赞写入关闭；已有评论和计数仍可读取。

未来的平台完整规划保留在 [PLATFORM-REBUILD-SPEC](docs/PLATFORM-REBUILD-SPEC.md)，其中独立 controller、GitHub App/OIDC 和外部封存存储属于后续范围，不能视为本版已上线功能。
