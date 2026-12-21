# KAI × LEE · LEE CABINET

橱柜项目看板 V0.1。按 **销售图 → 设计图 → 报价** 推进，首版聚焦橱柜销售图。

每个阶段可以确认顺序、选择需求范围、跟进资产开发、勾选验收项。手动保存版本时，会一起记录三个阶段的内容。

## 本地运行

使用 Node.js 22.13 或更高版本的 22.x。

```sh
npm ci
npm run db:init
npm run dev
```

打开终端显示的本机地址。首次运行会显示 V0.1 初始清单。本地 D1 数据保存在 `.wrangler/`，不会同步到团队私密看板。

运行 `npm run typecheck` 检查类型，运行 `npm run build` 构建项目。

## 代码与协作

- `app/page.tsx` 和 `app/globals.css` 管理页面与移动端布局。
- `app/model.ts` 定义初始清单与数据格式。
- `app/api/board/route.ts` 读取和保存看板，拒绝覆盖其他人刚保存的修改。
- `schema.sql` 初始化本地数据库。

## 公开看板

[打开 Vercel 公开版](https://lee-cabinet.vercel.app)。推送到 main 后，Vercel 运行 `npm run build:public`，仅发布 `dist-public/` 中的静态文件。公开版显示 `app/model.ts` 中的初始清单，支持切换阶段、展开条目和查看随代码发布的版本记录。

线上编辑继续使用原私密站点。公开版不连接协作数据库，不同步线上改动、留言或私密版本快照。本地协作预览仅供本机使用。
