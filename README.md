# 优选商城 Bai Shop

《高级网页设计I》三级项目 —— PC 端电商网站的设计与实现。

- 姓名：bzh
- 学号：24002120107
- 模仿对象：京东商城
- 所选端：PC 端
- 后端路径：路径 A —— 全栈（Node.js + Express + MySQL）

## 项目概况

一个完整的 PC 端电商网站，包含前台商品浏览、搜索、详情、购物车、登录注册、个人中心，以及后台商品/分类/用户/评论管理与数据仪表盘，并接入 AI 智能客服能力。

## 技术架构

```
bzh-shop/
├── AGENTS.md                 # 项目规则
├── README.md                 # 项目说明
├── bzh_prompt.md             # 提示词记录（>=10 条）
├── frontend/                 # 前端（原生 HTML/CSS/JS）
│   ├── index.html            # 首页
│   ├── list.html             # 商品列表页
│   ├── detail.html           # 商品详情页（URL 传参）
│   ├── login.html            # 登录页
│   ├── register.html         # 注册页
│   ├── profile.html          # 个人中心
│   ├── search.html           # 搜索结果页
│   ├── about.html            # 关于 / AI 客服
│   ├── cart.html             # 购物车
│   ├── admin/                # 后台管理页面
│   ├── css/  js/  fonts/  images/
└── backend/                  # 后端（Node.js + Express + MySQL）
    ├── app.js                # 入口，端口 107，托管 frontend/
    ├── .env                  # 数据库凭据（不提交）
    ├── package.json
    ├── bzh_interface.md      # 接口文档
    ├── bzh_database.md       # 数据库文档（可重建）
    ├── controllers/  models/  routes/  middleware/  config/  utils/
```

> 命名规范：CSS 类名、JS 变量名、JS 函数名、数据库表名一律以 bzh_ 前缀命名，库名为 bzh_shop。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | 原生 HTML5 + CSS3 + JavaScript (ES6+)，Flex/Grid 布局，Canvas 动画 |
| 图表 | ECharts（本地引入） |
| 后端 | Node.js + Express，RESTful + MVC |
| 数据库 | MySQL 9.x |
| 鉴权 | JWT token，localStorage 保持登录态 |
| 密码 | bcryptjs 加密存储 |
| AI | 大模型对话接口（后端代理，密钥在 .env） |

## 本地运行步骤

### 1. 准备数据库
确保本机已安装并启动 MySQL，账号 root / 密码 root。

```bash
# 建库建表并导入测试数据（SQL 记录见 backend/bzh_database.md）
mysql -u root -proot < backend/bzh_database.sql
```

### 2. 配置后端环境变量
在 backend/ 下创建 .env：

```
DB_USER=root
DB_PASSWORD=root
DB_HOST=127.0.0.1
DB_NAME=bzh_shop
PORT=107
JWT_SECRET=bzh_shop_secret_2026
# AI 大模型（可选，不配则使用内置智能回复）
AI_API_KEY=
AI_BASE_URL=
```

### 3. 安装后端依赖并启动
```bash
cd backend
npm install
npm start
```

后端启动在 http://localhost:107 ，同时托管 frontend/ 静态资源。

### 4. 访问
浏览器打开 http://localhost:107/index.html

- 前台首页：http://localhost:107/index.html
- 后台管理：http://localhost:107/admin/index.html （管理员账号 admin / 123456）

## 发布

项目使用 Git 分阶段管理，commit message 采用 `feat` / `docs` / `style` / `refactor` 前缀规范，未一次性推送。

### 远程仓库
已推送至 GitHub 公开仓库：https://github.com/bzh12345678/bzh-shop （主分支 main，SSH 方式）

```bash
git remote add origin git@github.com:bzh12345678/bzh-shop.git
git branch -M main
git push -u origin main
```

> `.gitignore` 已排除 `node_modules/` 与 `backend/.env`，不会提交敏感信息与依赖；首次克隆后需进入 `backend/` 执行 `npm install` 并自建 `.env`。

### 提交记录
分阶段多次提交（包含 feat / docs / style / refactor 四类前缀），完整记录以 `git log --oneline` 为准，已全部推送到 GitHub。

### 项目报告
三级项目报告（含运行截图、接口示例、提交记录）位于项目根目录：`24002120107-bzh.docx`，生成脚本见 `backend/gen_report.js`。

## 验收账号
- 管理员：admin / 123456（可登录后台）
- 普通用户：bzh / 123456

