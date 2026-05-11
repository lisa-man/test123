# 汪喵净舍

一个面向宠物洗护业务的全栈预约网站，包含服务介绍、在线预约与二维码支付说明。

## 技术栈

- Next.js 15
- TypeScript
- Prisma
- Prisma（本地默认 SQLite，可平滑切换 PostgreSQL）
- Vitest

## 本地启动

1. 安装依赖

```powershell
npm install
```

2. 创建环境变量

将 `.env.example` 复制为 `.env`，并填入本地 PostgreSQL 连接：

```env
DATABASE_URL="file:./dev.db"
```

3. 初始化数据库

本地默认直接使用 SQLite，不需要额外安装数据库：

```powershell
npm run prisma:push
npm run prisma:seed
```

4. 启动开发环境

```powershell
npm run dev
```

## 测试命令

```powershell
npm run typecheck
npm test
npm run test:e2e
```

说明：

- `npm test` 运行单元测试
- `npm run test:e2e` 运行 Playwright 端到端测试
- 首次运行 E2E 前需要安装浏览器：

```powershell
npx playwright install chromium
```

## 可选：切换到 PostgreSQL

如果你后续要切换到 PostgreSQL，可以保留仓库内的 `docker-compose.yml`，并把 `.env` 中的 `DATABASE_URL` 改为 PostgreSQL 连接串。

```powershell
docker compose up -d
```

然后把 `.env` 改成类似：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pet_cleaning?schema=public"
```

再重新执行：

```powershell
npm run prisma:push
npm run prisma:seed
```

## 主要页面

- `/`：服务介绍与预约首页
- `/orders/[orderNo]`：订单确认与支付说明

## 核心能力

- 默认服务目录与价格展示
- 移动端优先预约流程
- 订单真实入库
- 微信 / 支付宝二维码支付说明
- 用户手动提交“我已支付”

## 当前限制

- 第一版不接真实支付 API
- 第一版不包含后台运营系统
- 第一版不包含短信通知与会员系统
