/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 分类控制器：分类列表（含各分类商品数量）
 */
const pool = require('../config/db');
const { yuanSuccess, yuanFail } = require('../utils/response');

async function yuanList(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, (SELECT COUNT(*) FROM yuan_product p WHERE p.category_id = c.id AND p.status = 1) AS product_count
       FROM yuan_category c ORDER BY c.sort ASC`
    );
    yuanSuccess(res, rows);
  } catch (e) {
    console.error(e);
    yuanFail(res, '获取分类失败');
  }
}

module.exports = { yuanList };
