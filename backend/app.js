/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 后端入口：Express + MySQL，端口 107，托管 frontend/
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./config/db');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 107;

// 跨域：支持所有访问
app.use(cors());
// 解析 JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
app.use(express.static(path.join(__dirname, '../frontend')));

// 统一健康检查
app.get('/api/health', (req, res) => res.json({ code: 0, msg: 'ok', data: { time: new Date().toISOString() } }));

// 业务路由
app.use('/api', routes);

// 404
app.use((req, res) => res.status(404).json({ code: 404, msg: '接口不存在', data: null }));

// 错误处理
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

app.listen(PORT, async () => {
  console.log(`\n  优选商城后端已启动: http://localhost:${PORT}`);
  console.log(`  前端首页: http://localhost:${PORT}/index.html`);
  console.log(`  后台管理: http://localhost:${PORT}/admin/index.html\n`);
  // 测试数据库连接
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query('SELECT VERSION() AS v');
    console.log(`  MySQL 连接成功，版本: ${rows[0].v}`);
    conn.release();
  } catch (e) {
    console.error('  MySQL 连接失败:', e.message);
  }
});
