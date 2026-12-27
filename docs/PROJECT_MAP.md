# 当前项目架构

## 目录导航

```text
src/
  app/               页面路由、页面专用组件及 api/ 下的接口
  components/        多个页面共用的组件，theme/ 存放主题组件
  themes/            主题注册、色板和样式
  content/           内容类型与站点默认值
  lib/               内容读取、搜索、认证与互动逻辑
  generated/         构建生成的内容快照，勿手改
scripts/
  migration/         旧文章和 D1 正文的导出、合并、路由整理与映射审计
  *.cjs              内容发布、构建、校验、发行及对应测试
infra/migrations/    D1 数据库增量变更，新建数据库使用根目录 schema.sql
public/              网站静态文件，其中 assets/ 在启动和构建时重新生成
design-demos/        独立 HTML 设计样例，不挂载到网站路由
docs/
  adr/               架构决策
  archive/           历史审计与题目导出记录
```

## 内容从哪里来

写作目录保存原稿。命令行发布器把选中的内容写入独立内容仓库。框架的 `.content/` 只用于检出 `release.json` 指定的版本。不要在这三个位置之间复用同一目录。旧的 `content/` 仅作本机备份，常规开发和构建不读取它。

```mermaid
flowchart LR
  A[本地 Markdown / Obsidian] --> P[显式 publisher]
  P --> C[独立私有内容 Git]
  C --> V[固定 SHA + schema/manifest 校验]
  F[框架 main + release.json] --> V
  V --> B[Next.js + OpenNext 构建]
  B --> W[Cloudflare Worker + 静态缓存]
  W --> D[D1 互动 / 运行数据]
  U[读者] --> W
```

## 修改功能时从哪里看

| 模块 | 职责与边界 |
| --- | --- |
| `src/app` | 页面、只读正文 API、动态互动 API |
| `src/lib/posts.ts`, `snippets.ts`, `contentSnapshot.ts` | 开发读取文件；生产读取编译进产物的固定快照，不回退 D1 正文 |
| `src/content/schema.ts`, `scripts/content-contract.cjs` | v1 合同与发布门禁；构建前强制完整验证 |
| `src/middleware.ts`, `contentRegistry.ts` | registry 的 canonical、历史 308、撤稿 410；middleware 直接使用构建快照 |
| `searchSnapshot.ts`, `/content/[digest]/search.json` | 搜索内容摘要寻址；仅摘要端点 immutable，浮动端点 no-store |
| `public/assets` | verified 内容资产的构建输出，Git 忽略 |
| `src/lib/access.ts`, `adminPassword.ts` | 生产 Access JWT 验证、默认关闭；本地开发 HMAC 会话；写请求 Origin/CSRF |
| `rateLimit.ts`, `mutation.ts`, `publicIdentity.ts` | D1 共享限流、Turnstile、独立密钥哈希 actor、幂等互动 |
| `src/lib/site.ts`, `scripts/site-config.cjs` | 读取与校验站点配置，缺省字段来自 `src/content/site-defaults.json` |
| `scripts/post.cjs` | 单篇 Markdown 本地预览、变更检查和内容发布 |
| `scripts/publish-selection.cjs`, `selection-source.cjs` | 选择文章或站点配置，解析 Markdown 和 Obsidian 图片引用，交给整库发布器 |
| `scripts/publish-content.cjs` | 校验 Published 目录、源文件摘要、Git 基线和撤稿确认，生成内容提交 |
| `scripts/pin-content-release.cjs` | 确认独立内容仓库与 origin/main 一致，校验后更新框架的 `release.json` |
| `scripts/checkout-content.cjs`, `generate-content-snapshot.cjs` | 固定独立内容 SHA、严格验证和生成生产快照 |
| `scripts/seal-release.cjs` | 源码/产物摘要封存与部署前校验 |
| `.github/workflows/deploy.yml`, `deploy.ps1` | 无条件 CI 检查，手动串行发行，同一构建产物与公网烟测 |
| `schema.sql`, `infra/migrations` | 新环境运行表及旧环境逐步迁移；旧正文表仅留作备份，不参与读取 |
| `src/themes`, `src/components/theme`, `src/app/globals.css` | Nightowl、Graphite 等主题、排版及切换 |

正文、编辑工作区、发行产物和动态数据有独立生命周期。内容 Git 的变更不会直接改变公网；必须提交新 pin、构建、校验、发行。

## 题单与打卡归档

题单、打卡热力图、OJ 同步和公开查询接口已撤下，旧地址返回 404。历史数据保留在原 D1 表及独立内容仓库的 `problems.json`。发布时仍核验旧文件摘要，网站快照不再包含题目记录。没有执行数据库删除或迁移。

可查阅[旧表结构](archive/training.sql)、[历史题目导出](archive/problems-export-2026-04-16.md)以及归档前的 [页面和接口源码](https://github.com/ZuesHans/keronshans-blog-next/tree/760b9217d18f834b4e59c5ee3372edfaa75da9ca/src/app)。

## 非日常入口

- `scripts/migration/` 处理旧数据。按需运行 `content:migrate`、`content:export-d1`、`content:merge` 和 `content:migration-audit`。日常写作见 [内容发布指南](CONTENT-PUBLISHING.md)。
- `scripts/sync-search-index.ps1` 从旧 `content/posts` 向远端同步，当前站内搜索使用构建快照。
- `scripts/release-controller.cjs` 和 `src/lib/release/state.ts` 是测试中的原型。线上发行范围见 [ADR 0004](adr/0004-release-v1-scope.md)。
