/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 分类控制器：分类列表（含各分类商品数量）
 */
const pool = require('../config/db');
const { bzh_success, bzh_fail } = require('../utils/response');

async function bzh_list(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, (SELECT COUNT(*) FROM bzh_product p WHERE p.category_id = c.id AND p.status = 1) AS product_count
       FROM bzh_category c ORDER BY c.sort ASC`
    );
    bzh_success(res, rows);
  } catch (e) {
    console.error(e);
    bzh_fail(res, '获取分类失败');
  }
}

module.exports = { bzh_list };
