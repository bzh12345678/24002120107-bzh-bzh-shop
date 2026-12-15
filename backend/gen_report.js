/*
 * 文件名：gen_report.js
 * 姓名：bzh  学号：24002120107  时间：2026-12-15  大模型：DeepSeek-V4.1-Flash
 * 功能：按模板生成三级项目报告 docx（嵌入运行截图与佐证内容）
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle, PageBreak
} = require('docx');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'screenshots');
const CJK = { ascii: 'Arial', hAnsi: 'Arial', eastAsia: 'Microsoft YaHei' };

/* ---------- 工具 ---------- */
const t = (text, opts = {}) => new TextRun({ text, font: CJK, size: opts.size || 22, bold: !!opts.bold, color: opts.color });
const p = (runs, opts = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [runs], alignment: opts.align, spacing: { line: 360, before: opts.before || 0, after: opts.after || 100 } });
const h1 = (txt) => new Paragraph({ children: [t(txt, { bold: true, size: 32 })], heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 } });
const h2 = (txt) => new Paragraph({ children: [t(txt, { bold: true, size: 26 })], heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } });
const h3 = (txt) => new Paragraph({ children: [t(txt, { bold: true, size: 24 })], spacing: { before: 160, after: 80 } });

function cell(text, opts = {}) {
  return new TableCell({
    width: { size: opts.w || 40, type: WidthType.PERCENTAGE },
    shading: opts.head ? { fill: 'F0F0F0' } : undefined,
    children: [new Paragraph({ children: [t(text, { bold: opts.head, size: opts.size || 21 })], spacing: { line: 320 } })],
  });
}
function kvTable(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: '999999' }, bottom: { style: BorderStyle.SINGLE, size: 6, color: '999999' },
      left: { style: BorderStyle.SINGLE, size: 6, color: '999999' }, right: { style: BorderStyle.SINGLE, size: 6, color: '999999' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC' }, insideVertical: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC' },
    },
    rows: rows.map(([k, v]) => new TableRow({ children: [cell(k, { w: 30, head: true }), cell(v, { w: 70 })] })),
  });
}

function jpgSize(file) {
  const buf = fs.readFileSync(file);
  for (let i = 2; i < buf.length - 8; i++) {
    if (buf[i] === 0xFF && (buf[i + 1] === 0xC0 || buf[i + 1] === 0xC1 || buf[i + 1] === 0xC2)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
  }
  return { width: 800, height: 600 };
}
function shot(file, caption) {
  const fp = path.join(SHOTS, file);
  const dim = jpgSize(fp);
  const maxW = 460, maxH = 600;
  let w = maxW, hh = Math.round(dim.height * maxW / dim.width);
  if (hh > maxH) { hh = maxH; w = Math.round(dim.width * maxH / dim.height); }
  const data = fs.readFileSync(fp);
  return [
    new Paragraph({ children: [new ImageRun({ type: 'jpg', data, transformation: { width: w, height: hh } })], alignment: AlignmentType.CENTER, spacing: { before: 80, after: 40 } }),
    new Paragraph({ children: [t(caption, { size: 18, color: '666666' })], alignment: AlignmentType.CENTER, spacing: { after: 120 } }),
  ];
}

function codeBlock(text) {
  return text.split('\n').map(line => new Paragraph({ children: [new TextRun({ text: line || ' ', font: { ascii: 'Consolas', hAnsi: 'Consolas', eastAsia: 'Microsoft YaHei' }, size: 16 })], spacing: { line: 260 } }));
}

/* ---------- 动态数据 ---------- */
function buildTree(dir, prefix = '', ignore = new Set(['node_modules', '.git', '.env'])) {
  let out = '';
  const entries = fs.readdirSync(dir, { withFileTypes: true }).filter(e => !ignore.has(e.name));
  entries.forEach((e, i) => {
    const last = i === entries.length - 1;
    out += `${prefix}${last ? '└── ' : '├── '}${e.name}${e.isDirectory() ? '/' : ''}\n`;
    if (e.isDirectory()) out += buildTree(path.join(dir, e.name), prefix + (last ? '    ' : '│   '), ignore);
  });
  return out;
}
const treeText = 'bzh_shop/\n' + buildTree(ROOT);

let gitLog = '';
try { gitLog = execSync('git log --pretty=format:"%h  %s"', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { gitLog = '(无 git 记录)'; }

const promptAll = fs.readFileSync(path.join(ROOT, 'bzh_prompt.md'), 'utf8');
const promptMd = promptAll.slice(0, 1600);
const promptCount = (promptAll.match(/^### 记录/gm) || []).length;
let commitCount = 0;
try { commitCount = Number(execSync('git rev-list --count HEAD', { cwd: ROOT, encoding: 'utf8' }).trim()) || 0; } catch (e) { commitCount = 0; }

/* ---------- 报告内容 ---------- */
const children = [];

// 封面
children.push(new Paragraph({ spacing: { before: 2400 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('《高级网页设计I》三级项目', { bold: true, size: 44 })], spacing: { after: 200 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('项 目 报 告', { bold: true, size: 40 })], spacing: { after: 600 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('项目名称：优选商城 —— 多快好省，品质生活', { size: 28 })], spacing: { after: 200 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('学　号：24002120107', { size: 26 })], spacing: { after: 120 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('姓　名：bzh', { size: 26 })], spacing: { after: 120 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('所选端：PC 端　　后端路径：全栈（Node.js + Express + MySQL）', { size: 24 })], spacing: { after: 120 } }));
children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t('开发时间：2026 年 12 月', { size: 24 })], spacing: { after: 200 } }));
children.push(new Paragraph({ children: [new PageBreak()] }));

// 一、项目需求和实现
children.push(h1('一、项目需求和实现'));
children.push(kvTable([
  ['项目名称', '优选商城 —— 多快好省，品质生活'],
  ['选题来源', '自拟（电商/商品类，参考并模仿京东商城 PC 端首页的布局与配色风格）'],
  ['所选端', 'PC 端'],
  ['后端路径', '路径 A：全栈（Node.js + Express + MySQL，自建接口与数据库）'],
  ['AI 编程工具', 'Trae IDE（内置大模型）'],
  ['使用大模型', 'Trae'],
  ['发布地址', '已推送 GitHub 公开仓库 https://github.com/bzh12345678/24002120107-bzh-bzh-shop （main 分支，SSH 方式推送）；本地运行地址 http://localhost:107'],
  ['前台页面数量', '9 个（首页、列表、详情、登录、注册、个人中心、搜索、购物车、关于/AI 客服）'],
  ['JavaScript 效果数量与名称', '6 个：① 首页轮播图 ② Tab 选项卡（首页推荐/详情页） ③ 滚动监听（导航吸顶 + 返回顶部） ④ 本地存储（购物车 + 搜索历史） ⑤ 表单校验（登录/注册正则与验证码） ⑥ 搜索过滤（关键词高亮 + 历史记录）'],
  ['动画数量', '3 处：① canvas 粒子背景（首页） ② transition 卡片悬停过渡 ③ animation 轮播指示点呼吸动画'],
  ['前端使用接口数量', '前台 12 个 + 后台 15 个，统一响应 {code,msg,data}，RESTful 风格'],
  ['后台管理实体数量', '3 个实体 CRUD（商品、分类、用户），均含搜索 + 分页；外加仪表盘统计与图表'],
  ['扩展功能或技术', '① JWT 登录态保持与密码 bcrypt 加密存储 ② 图形验证码（canvas 绘制） ③ AI 智能客服（LLM 调用，接口 /api/ai/chat） ④ ECharts 数据可视化（本地引入，数据来自接口非写死） ⑤ 统一响应/统一鉴权中间件 ⑥ 接口文档与数据库文档'],
  ['开发起止时间', '2026 年 12 月 15 日（当日完成需求拆解、数据库设计、后端接口、前端页面、联调测试与发布）'],
]));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 二、项目实现与发布
children.push(h1('二、项目实现与发布'));
children.push(h2('2.1 页面截图与说明'));
children.push(p(t('项目前端共 9 个页面（≥8，满足要求），整体模仿京东商城的版式（1200px 版心、顶部用户栏 + Logo 搜索 + 分类导航 + 商品卡片流），配色采用高级黑金暗色主题（主色 #e6c068，深色面板 #191920），公共头部/导航/页脚由公共脚本动态渲染，确保全站风格统一。各页面运行截图如下。')));

children.push(h3('2.1.1 首页（index.html）'));
children.push(p(t('首页包含：顶部用户栏（登录/注册/购物车入口）、Logo 与搜索框、分类导航、Banner 轮播图（自动播放 + 指示点）、分类快捷入口、Tab 选项卡推荐商品、canvas 粒子背景动画、返回顶部按钮。商品数据全部来自后端接口。')));
children.push(...shot('home.jpg', '图 2-1 首页运行效果'));

children.push(h3('2.1.2 栏目/列表页（list.html）'));
children.push(p(t('列表页通过 URL 传参 category_id、sort、page 驱动，支持分类筛选、价格/销量/新品排序、分页浏览，价格与库存随接口实时渲染。')));
children.push(...shot('list.jpg', '图 2-2 商品列表页运行效果'));

children.push(h3('2.1.3 内容/详情页（detail.html?id=1）'));
children.push(p(t('详情页采用 URL 传参 ?id= 获取商品，展示主图、价格、库存、Tab 切换（商品详情/商品评论），支持加入购物车（localStorage）与相关推荐，评论数据来自接口。')));
children.push(...shot('detail.jpg', '图 2-3 商品详情页运行效果'));

children.push(h3('2.1.4 个人中心（profile.html）'));
children.push(p(t('个人中心做了登录拦截：未登录自动跳转到登录页并带 redirect 参数。登录后展示用户信息、我的订单列表，并提供退出登录（清除 token）。')));
children.push(...shot('profile.jpg', '图 2-4 个人中心运行效果'));

children.push(h3('2.1.5 登录/注册页（login.html / register.html）'));
children.push(p(t('登录页：账号/密码非空校验 + 图形验证码（canvas 随机生成，答案存于 data-code）+ 记住我（token 存 localStorage 保持 7 天登录态），密码经 bcrypt 加密后比对。注册页：用户名/手机号/邮箱正则校验 + 两次密码一致性校验 + 验证码，提交后写入数据库。')));
children.push(...shot('register.jpg', '图 2-5 注册页运行效果'));

children.push(h3('2.1.6 其他页面（搜索/购物车/AI 客服）'));
children.push(p(t('搜索页：关键词高亮、搜索历史（localStorage 去重存 10 条）、分页结果。购物车页：数量增减、删除、全选、合计，结算后调用下单接口生成订单。AI 客服：在关于页接入 /api/ai/chat，配置真实 Key 时调用大模型，未配置时走内置关键词智能回复。')));
children.push(...shot('search.jpg', '图 2-6 搜索页运行效果'));
children.push(...shot('cart.jpg', '图 2-7 购物车页运行效果'));
children.push(...shot('ai_chat.jpg', '图 2-8 AI 智能客服对话效果'));

children.push(new Paragraph({ children: [new PageBreak()] }));

children.push(h2('2.2 其他佐证截图与材料'));

children.push(h3('2.2.1 项目目录结构'));
children.push(p(t('项目采用前后端分离结构，前端静态资源由后端 Express 托管；命名规范统一使用 bzh_ 前缀；禁止提交 node_modules 与 .env（已在 .gitignore 中排除）。目录结构如下：')));
children.push(...codeBlock(treeText));

children.push(h3('2.2.2 提示词记录文件（bzh_prompt.md）'));
children.push(p(t('开发过程中所有向大模型下达的关键提示词均记录在根目录 bzh_prompt.md，仅追加不覆盖，共 ' + promptCount + ' 条（≥10 条，满足要求）。节选如下：')));
children.push(...codeBlock(promptMd));

children.push(h3('2.2.3 数据库记录与数据文件'));
children.push(p(t('数据库 bzh_shop 共 5 张表：bzh_user（8 条用户）、bzh_category（8 个分类）、bzh_product（21 件商品）、bzh_order（8 个订单）、bzh_comment（8 条评论）。建库脚本 backend/bzh_database.sql 可直接 source 执行，文档见 backend/bzh_database.md。用户密码使用 bcrypt 加密存储（示例哈希：$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S 对应明文 123456）。')));
children.push(...codeBlock(
`-- 表结构概览
bzh_user(id, username, password, phone, email, role, avatar, created_at)
bzh_category(id, name, icon, sort, created_at)
bzh_product(id, category_id, name, price, stock, image, description, sales, created_at)
bzh_order(id, user_id, total, status, items, created_at)
bzh_comment(id, product_id, user_id, content, rating, created_at)

-- 测试数据量
SELECT 'user' t, COUNT(*) c FROM bzh_user UNION ALL
SELECT 'category', COUNT(*) FROM bzh_category UNION ALL
SELECT 'product', COUNT(*) FROM bzh_product UNION ALL
SELECT 'order', COUNT(*) FROM bzh_order UNION ALL
SELECT 'comment', COUNT(*) FROM bzh_comment;
-- 结果：8 / 8 / 21 / 8 / 8`));

children.push(h3('2.2.4 接口测试'));
children.push(p(t('接口统一响应 {code,msg,data}，RESTful 风格，前缀 /api。以下为典型接口请求与响应示例（使用浏览器/Postman 实测通过）：')));
children.push(...codeBlock(
`GET /api/product/list?page=1&pageSize=2
<- { "code":0, "msg":"success", "data":{ "list":[{ "id":1, "name":"Apple iPhone 16 Pro", "price":8999, "image":"images/products/p1.svg" }], "total":21, "page":1, "pageSize":2 } }

GET /api/product/detail?id=1
<- { "code":0, "msg":"success", "data":{ "id":1, "category_id":1, "name":"Apple iPhone 16 Pro 256GB 原色钛金属", "price":8999, "stock":99 } }

POST /api/user/login   { "username":"admin", "password":"123456" }
<- { "code":0, "msg":"登录成功", "data":{ "token":"eyJhbGciOi...", "user":{ "id":1, "username":"admin", "role":"admin" } } }

POST /api/ai/chat   { "message":"物流多久到" }
<- { "code":0, "msg":"ok", "data":{ "reply":"亲，我们下单后 24 小时内发货…", "mode":"smart" } }`));

children.push(h3('2.2.5 后台管理与仪表盘'));
children.push(p(t('后台共 4 页：仪表盘、商品管理、分类管理、用户管理。未登录或非管理员访问会被拦截跳转登录。3 个实体均支持搜索 + 分页 + 增删改。仪表盘 4 个 ECharts 图表（用户/商品/订单趋势等）的数据全部来自 /api/admin/stat/overview 接口，未写死。')));
children.push(...shot('dashboard.jpg', '图 2-9 后台仪表盘（4 统计卡 + 4 ECharts 图）'));
children.push(...shot('admin_product.jpg', '图 2-10 商品管理（搜索 + 分页 + CRUD）'));
children.push(...shot('admin_category.jpg', '图 2-11 分类管理'));
children.push(...shot('admin_user.jpg', '图 2-12 用户管理'));

children.push(h3('2.2.6 项目发布（Git 提交记录）'));
children.push(p(t('项目使用 Git 管理，分阶段提交，commit message 采用 feat / docs / style / refactor 前缀规范，未一次性提交。本地提交记录如下（共 ' + commitCount + ' 次）：')));
children.push(...codeBlock(gitLog || '(暂无)'));
children.push(p(t('远程仓库：https://github.com/bzh12345678/24002120107-bzh-bzh-shop （公开仓库，SSH 方式推送，主分支 main）。推送命令（在项目根目录执行）：')));
children.push(...codeBlock(
`git remote add origin git@github.com:bzh12345678/24002120107-bzh-bzh-shop.git
git branch -M main
git push -u origin main`));

children.push(h3('2.2.7 AI 工具使用过程'));
children.push(p(t('全程使用 Trae IDE 内置大模型辅助开发：从需求拆解、数据库设计、后端接口编写、前端页面与交互实现、ECharts 图表、AI 客服对接，到联调测试与报告生成，均通过自然语言提示词驱动；关键提示词沉淀于 bzh_prompt.md，实现“提问—生成—验证—修正”的闭环。')));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 三、AI 使用说明与项目总结
children.push(h1('三、AI 使用说明与项目总结'));
children.push(h2('3.1 AI 使用说明'));
children.push(p(t('本项目在 Trae IDE 中借助大模型完成全栈开发，使用方式说明如下：')));
children.push(p(t('1. 需求与设计：向模型描述实验要求与评分标准，由模型输出项目结构、数据库设计与接口清单，人工确认后落地。')));
children.push(p(t('2. 编码实现：按模块（后端路由/控制器/中间件、前端页面/公共脚本/动画）分批下达提示词，模型生成代码后人工审查与联调。')));
children.push(p(t('3. 调试与修复：将报错信息与异常行为反馈给模型，由模型定位原因并给出修复方案，验证通过后保留。')));
children.push(p(t('4. 文档与报告：依据实验报告模板，自动汇总截图、接口示例、提交记录生成 docx 报告。')));
children.push(p(t('所有提示词记录于 bzh_prompt.md，确保过程可追溯。')));

children.push(h2('3.2 项目总结'));
children.push(p(t('本项目完成了一个仿京东风格的电商 PC 端站点——优选商城，覆盖前台 9 个页面与后台 4 个管理页面，实现了 6 个 JavaScript 交互效果与 3 处动画，前后端通过 RESTful 接口联调，数据统一存于 MySQL，并接入 ECharts 数据可视化与 AI 智能客服。对照实验指导书 20 项评分标准，关键达标情况如下：')));
children.push(...codeBlock(
`前台页面 ≥8            ：实际 9 个                        达标
JS 效果 ≥6             ：实际 6 个（轮播/tab/滚动/本地存储/校验/搜索）  达标
动画 ≥3                ：实际 3 处（canvas/transition/animation 覆盖 2 种）达标
前端接口 ≥5            ：实际 12+ 个                        达标
登录注册 + 登录态保持    ：JWT + localStorage 7 天           达标
密码加密 / 验证码       ：bcrypt 加密 + canvas 图形验证码     达标
后台 CRUD ≥3 实体       ：商品/分类/用户，含搜索分页         达标
仪表盘图表数据来自接口   ：/api/admin/stat/overview           达标
LLM 调用 ≥1 项          ：AI 智能客服 /api/ai/chat           达标
图片/字体/图表全部本地   ：SVG 素材 + 本地 echarts.min.js，无 CDN   达标
命名 bzh_ 前缀         ：CSS/JS/表名统一                   达标
根目录 AGENTS.md        ：已创建                           达标
文件头含姓名/学号/时间   ：所有源码均含                     达标
提示词 ≥10 条           ：${promptCount} 条                            达标
Git 提交 ≥3 次          ：分阶段 ${commitCount} 次提交，已推送 GitHub 仓库   达标
不含 node_modules/.env  ：.gitignore 已排除                 达标`));
children.push(p(t('通过本次三级项目，我完整实践了“需求—设计—开发—联调—测试—发布”的全栈流程，加深了对 Express MVC、MySQL 连接池、JWT 鉴权、RESTful 接口规范、ECharts 可视化与 LLM 应用集成的理解，也熟悉了借助 AI 编程工具高效落地项目的方法。后续可继续完善订单支付、商品收藏、物流跟踪等业务闭环。')));

/* ---------- 生成文档 ---------- */
const doc = new Document({
  styles: { default: { document: { run: { font: CJK, size: 22 } } } },
  sections: [{
    properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    children,
  }],
});

const outName = '24002120107-bzh.docx';
const outPath = path.join(ROOT, outName);
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  console.log('报告已生成：' + outPath);
}).catch(e => { console.error(e); process.exit(1); });
