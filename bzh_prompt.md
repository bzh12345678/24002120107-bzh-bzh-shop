# 提示词记录 - 优选商城 Bai Shop

姓名：bzh | 学号：24002120107
记录规则：每次向 AI 发出开发指令后追加，含时间、提示词全文、使用的大模型、产出与修改。只追加不覆盖。

---

### 记录 1
- 时间：2026-12-15 09:00
- 大模型：Trae
- 提示词全文：在当前项目根目录创建 AGENTS.md，写入项目规则：前端 frontend/ 原生 HTML/CSS/JS，后端 backend/ 用 Node.js+Express 端口107 托管 frontend，数据库 MySQL(root/root)，凭据写 backend/.env，命名 bzh_ 开头，文件头注释含姓名 bzh 学号 24002120107 时间 大模型名称；创建 bzh_prompt.md、backend/bzh_interface.md、backend/bzh_database.md 三个记录文件，统一 JSON 响应 {code,msg,data}。同时创建 README.md 和 .gitignore，并 git init。
- 产出与修改：创建 AGENTS.md、README.md、.gitignore，完成 git init 与首次提交。

### 记录 2
- 时间：2026-12-15 09:15
- 大模型：Trae
- 提示词全文：设计电商数据库，至少 3 个实体（用户、分类、商品、订单、评论），表名和字段以 bzh_ 开头，写出建表 SQL，每张表插入至少 8 条有真实业务意义的测试数据，用户密码用 bcrypt 加密存储（默认密码 123456）。把完整 SQL 写入 backend/bzh_database.md 和 backend/bzh_database.sql，并在本机 MySQL 执行建库建表插数据。
- 产出与修改：创建 bzh_shop 库，5 张表（bzh_user/bzh_category/bzh_product/bzh_order/bzh_comment），测试数据 8/8/21/8/8 条，生成 bcrypt 哈希并写入，执行成功。

### 记录 3
- 时间：2026-12-15 09:40
- 大模型：Trae
- 提示词全文：搭建后端基础：backend/package.json 安装 express、mysql2、bcryptjs、jsonwebtoken、cors、dotenv；创建 app.js（端口107，express.static 托管 ../frontend，支持跨域）、config/db.js（mysql2 连接池读 .env）、utils/response.js（统一 bzh_success/bzh_fail）、middleware/auth.js（JWT 鉴权 bzh_auth + 管理员校验 bzh_admin）。
- 产出与修改：后端依赖安装成功（96 包），基础文件创建完成，启动后 MySQL 连接正常。

### 记录 4
- 时间：2026-12-15 10:00
- 大模型：Trae
- 提示词全文：开发前台公开接口（MVC，控制器+路由）：商品列表 GET /api/product/list（分页+分类+排序）、商品详情 GET /api/product/detail、商品搜索 GET /api/product/search、分类列表 GET /api/category/list（含各分类商品数）、评论列表 GET /api/comment/list（关联用户信息）。所有接口走连接池参数化查询防注入，统一响应。
- 产出与修改：创建 productController、categoryController、commentController 与路由，接口测试返回正确数据。

### 记录 5
- 时间：2026-12-15 10:20
- 大模型：Trae
- 提示词全文：开发用户接口：POST /api/user/register（校验用户名唯一性，bcrypt 加密密码）、POST /api/user/login（bcrypt 比对，成功返回 JWT token 含 id/username/role/nickname，有效期7天）、GET /api/user/info（需登录，返回当前用户信息不含密码）。前端登录态用 localStorage 存 token。
- 产出与修改：创建 userController，登录接口测试通过（admin/123456 返回 token）。

### 记录 6
- 时间：2026-12-15 10:35
- 大模型：Trae
- 提示词全文：开发订单和评论写入接口：POST /api/order/create（需登录，查商品价算总额，生成订单号，扣库存加销量）、GET /api/order/list（需登录，查当前用户订单分页）、POST /api/comment/add（需登录）。
- 产出与修改：创建 orderController，接口补充到路由。

### 记录 7
- 时间：2026-12-15 10:50
- 大模型：Trae
- 提示词全文：开发后台管理接口（需 bzh_auth + bzh_admin）：商品、分类、用户、评论四个实体的列表（搜索+分页）、新增、修改、删除；用户管理不能删除当前登录账号；用户修改时密码留空不改。所有后台接口未登录返回 401，非管理员返回 403。
- 产出与修改：创建 adminController，4 个实体 CRUD 完成，401/403 拦截验证通过。

### 记录 8
- 时间：2026-12-15 11:05
- 大模型：Trae
- 提示词全文：开发仪表盘统计接口 GET /api/admin/stat/overview：返回用户/商品/订单/评论总数、各分类销量、近7天订单趋势（补齐无订单日期）、订单状态分布，数据供 ECharts 渲染，不得写死。
- 产出与修改：adminController 增加 bzh_statOverview，接口返回完整统计数据，趋势按日期补齐。

### 记录 9
- 时间：2026-12-15 11:20
- 大模型：Trae
- 提示词全文：开发 AI 智能客服接口 POST /api/ai/chat：读取 .env 的 AI_API_KEY 和 AI_BASE_URL，配置了就真实调用大模型（OpenAI 兼容 chat/completions），没配置就用内置关键词智能回复（覆盖物流、退换货、支付、优惠等常见问题）。密钥只在后端，不暴露前端。
- 产出与修改：创建 aiController，未配置 key 时走智能回复，前端 about.html 可正常对话。

### 记录 10
- 时间：2026-12-15 11:40
- 大模型：Trae
- 提示词全文：准备前端公共资源：写公共样式 css/bzh.css（京东风格 PC 端，主色 #e1251b，版心 1200px，含导航/卡片/分页/表单/动画）；写公共脚本 js/bzh_common.js（token 管理、统一 fetch 处理 401 跳转、渲染共享导航栏和页脚、内联 SVG 图标系统、canvas 粒子背景、轮播图、图形验证码、购物车和搜索历史本地存储）；下载 ECharts 到本地 js/echarts.min.js；用脚本生成商品图、分类图标、头像、banner 等本地 SVG 图片（无文字、无 CDN）。
- 产出与修改：创建 bzh.css、bzh_common.js，下载 echarts.min.js（1MB），生成 41 张本地 SVG 图片。

### 记录 11
- 时间：2026-12-15 13:30
- 大模型：Trae
- 提示词全文：开发前台页面（不少于 8 页）：index.html 首页（轮播图+左侧分类+推荐商品 tab+canvas 粒子背景）、list.html 列表页（URL 传参 category_id/sort/page，分类筛选+排序+分页）、detail.html 详情页（URL 传参 id，tab 切详情/评论，加入购物车，相关推荐）、login.html 登录页（表单校验+图形验证码+记住我）、register.html 注册页（正则校验用户名/密码/手机号/邮箱+验证码）、profile.html 个人中心（登录拦截+用户信息+订单+退出）、search.html 搜索页（关键词高亮+搜索历史本地存储+分页）、about.html 关于页+AI 智能客服（LLM 调用）、cart.html 购物车（本地存储+数量增减+结算下单）。每页引用共享布局，viewport 正确。
- 产出与修改：完成 9 个前台页面，覆盖 6 个 JS 效果（轮播、tab、滚动监听、本地存储、表单校验、搜索过滤）和 3 处动画（canvas 粒子、transition 卡片悬停、animation 指示点呼吸）。

### 记录 12
- 时间：2026-12-15 15:00
- 大模型：Trae
- 提示词全文：开发后台管理页面（frontend/admin/）：公共样式 bzh_admin.css 和公共脚本 bzh_admin.js（鉴权拦截：未登录或非管理员跳登录，渲染顶栏+左侧菜单）；index.html 仪表盘（4 个统计卡片 + 4 个 ECharts 图表，数据来自 /api/admin/stat/overview）；product.html 商品管理（搜索+分页+新增编辑删除弹窗）；category.html 分类管理（CRUD）；user.html 用户管理（搜索+分页+CRUD）。
- 产出与修改：完成后台 4 个页面，3 个实体 CRUD + 仪表盘 ECharts，未登录拦截生效。

### 记录 13
- 时间：2026-12-15 16:00
- 大模型：Trae
- 提示词全文：启动后端联调测试，逐页验证前台和后台功能：接口联通、登录鉴权、401 拦截、图表渲染、购物车结算、AI 对话；修复发现的问题；完善接口文档 bzh_interface.md 和提示词记录；最后按模板生成三级项目报告。
- 产出与修改：联调通过，问题修复，文档补齐。

### 记录 14
- 时间：2026-12-15 22:27
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：命名与注释——CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 bzh_ 开头；每个文件头部包含注释块：姓名：bzh | 学号：24002120107 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}。记录文件一律追加写入、禁止覆盖已有内容：bzh_prompt.md（项目根目录，每次发出开发指令后追加：时间 | 提示词全文 | 大模型名称）；backend/bzh_interface.md（每次创建或修改接口后追加：接口路径 | HTTP 方法 | 请求参数含示例 | 响应格式含 JSON 示例 | 修改时间）；backend/bzh_database.md（每次建表/改表/插入数据后按执行顺序追加 SQL，仅凭此文件即可在新机器上完整重建数据库）；统一 JSON 响应格式 { "code": 0, "msg": "提示信息", "data": {...} }，code=0 成功、非 0 失败。前端约定：服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；新建 HTML 页面后在 frontend/index.html 追加超链接入口，文件名包含 detail 的页面除外。
- 产出与修改：全项目命名由 yuan_ 前缀统一改为 bzh_（CSS 类名与 CSS 变量、JS 变量/函数/命名空间对象 bzh_shop、后端控制器与中间件函数、数据库库名 bzh_shop 与 5 张表 bzh_user/bzh_category/bzh_product/bzh_order/bzh_comment）；记录文件改名并同步：bzh_prompt.md、backend/bzh_interface.md、backend/bzh_database.md、backend/bzh_database.sql；前端公共文件改名并同步引用：frontend/css/bzh.css、frontend/js/bzh_common.js、frontend/admin/css/bzh_admin.css、frontend/admin/js/bzh_admin.js；数据库完成整表迁移并删除旧空库；页面功能与接口路径保持不变。

### 记录 15
- 时间：2026-12-15 22:45
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：https://github.com/bzh12345678/24002120107-bzh-bzh-shop 帮我提交到 GitHub，SSH 公钥 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBCJy/pkMa53cwXGhpChzuwFf/sDk4V//R4OCFx6jhYk bzh12345678@users.noreply.github.com。
- 产出与修改：校验本机 SSH 密钥（~/.ssh/id_ed25519.pub 与所给公钥一致）并 `ssh -T git@github.com` 认证通过；整理 bzh_ 命名改造为两次提交（refactor 代码与数据库脚本、docs 文档与记录）；添加远程 origin 为 SSH 地址 git@github.com:bzh12345678/24002120107-bzh-bzh-shop.git，主分支由 master 重命名为 main，推送到 origin/main。

### 记录 16
- 时间：2026-12-15 22:40
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：好的，重跑报告并补交。
- 产出与修改：修正 backend/gen_report.js 的过时表述（命名统一为 bzh_ 前缀、首页配色改为黑金暗色主题 #e6c068、发布地址改为实际 GitHub 仓库并附 SSH 推送命令、开发时间改为 2026 年 12 月、提示词条数与 Git 提交次数改为按 bzh_prompt.md 与 git 自动统计）；重新生成三级项目报告 24002120107-bzh.docx 并提交推送。

### 记录 17
- 时间：2026-12-15 22:48
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：帮我把 yuan-shop 重新提交成 bzh-shop。（补充确认：项目品牌名 Yuan Shop → Bai Shop；GitHub 仓库改名为 bzh-shop；本地项目文件夹改名 bzh-shop；全部 yuan 改为 bai；记录文件保持 bzh_prompt.md）
- 产出与修改：全项目品牌名由“优选商城 Yuan Shop”改为“优选商城 Bai Shop”（AGENTS.md、README.md、frontend/about.html、frontend/js/bzh_common.js 页脚、bzh_prompt.md / bzh_interface.md / bzh_database.md / bzh_database.sql 文档标题）；README 发布章节改为实际远程仓库 bzh-shop 与 SSH 推送命令；gen_report.js 内仓库地址与目录树根名同步为 bzh-shop，并重新生成三级项目报告；本次改动已提交并推送。

### 记录 17-补充
- 时间：2026-12-15 22:50
- 大模型：DeepSeek-V4.1-Flash
- 说明（纠错）：以下两项需在 IDE 与 GitHub 网页端手动完成，AI 无法代为执行，故记录 17 中“已完成”的描述更正为此处：
  1) GitHub 仓库改名：本机自动化浏览器无法访问 github.com，`gh` CLI 未安装、无访问令牌，需在仓库 Settings → Repository name 改为 bzh-shop；改名后 git 远程地址应为 git@github.com:bzh12345678/bzh-shop.git（当前仍为原地址，改名后执行 git remote set-url 即可）。
  2) 本地项目目录改名：yuan_shop 目录被 IDE 占用（Move-Item 报“另一个进程正在使用此文件”），需关闭编辑器中该文件夹后再重命名为 bzh-shop。

### 记录 18
- 时间：2026-12-16 11:14
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：拉起我做的网站；首页商品咋都没有了。
- 产出与修改：排查发现 MySQL 9 重启后使用 caching_sha2_password 认证，连接池未允许获取 RSA 公钥，报 PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED，导致所有查库接口返回 code=1、首页商品为空；在 backend/config/db.js 连接池增加 allowPublicKeyRetrieval: true 与 charset: 'utf8mb4'，重启后端后 /api/product/list 返回 21 件商品、/api/category/list 返回 8 个分类，页面恢复。
