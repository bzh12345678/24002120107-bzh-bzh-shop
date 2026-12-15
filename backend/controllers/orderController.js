/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 订单控制器：创建订单、我的订单列表
 */
const pool = require('../config/db');
const { bzh_success, bzh_fail } = require('../utils/response');

// 创建订单（需登录）
async function bzh_create(req, res) {
  const { product_id, quantity, address } = req.body;
  if (!product_id || !quantity) return bzh_fail(res, '缺少商品或数量');
  try {
    const [rows] = await pool.query('SELECT * FROM bzh_product WHERE id = ? AND status = 1', [product_id]);
    if (rows.length === 0) return bzh_fail(res, '商品不存在或已下架');
    const product = rows[0];
    const qty = parseInt(quantity) || 1;
    const total = (product.price * qty).toFixed(2);
    const order_no = 'YS' + Date.now() + Math.floor(Math.random() * 1000);

    await pool.query(
      'INSERT INTO bzh_order (order_no, user_id, total_amount, status, address) VALUES (?, ?, ?, "pending", ?)',
      [order_no, req.user.id, total, address || '']
    );
    await pool.query('UPDATE bzh_product SET sales = sales + ?, stock = stock - ? WHERE id = ?', [qty, qty, product_id]);
    bzh_success(res, { order_no, total_amount: total }, '下单成功');
  } catch (e) {
    console.error(e);
    bzh_fail(res, '下单失败：' + e.message);
  }
}

// 我的订单（需登录）
async function bzh_list(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const offset = (page - 1) * size;
  try {
    const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM bzh_order WHERE user_id = ?', [req.user.id]);
    const [list] = await pool.query(
      'SELECT * FROM bzh_order WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [req.user.id, size, offset]
    );
    bzh_success(res, { total: countRows[0].total, list });
  } catch (e) {
    console.error(e);
    bzh_fail(res, '获取订单失败');
  }
}

module.exports = { bzh_create, bzh_list };
