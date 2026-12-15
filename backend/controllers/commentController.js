/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 评论控制器：评论列表、添加评论
 */
const pool = require('../config/db');
const { bzh_success, bzh_fail } = require('../utils/response');

// 某商品的评论列表（关联用户信息）
async function bzh_list(req, res) {
  const product_id = req.query.product_id;
  if (!product_id) return bzh_fail(res, '缺少商品 id');
  try {
    const [rows] = await pool.query(
      `SELECT cm.*, u.nickname, u.avatar FROM bzh_comment cm
       LEFT JOIN bzh_user u ON cm.user_id = u.id
       WHERE cm.product_id = ? ORDER BY cm.created_at DESC`,
      [product_id]
    );
    bzh_success(res, rows);
  } catch (e) {
    console.error(e);
    bzh_fail(res, '获取评论失败');
  }
}

// 添加评论（需登录）
async function bzh_add(req, res) {
  const { product_id, content, rating } = req.body;
  if (!product_id || !content) return bzh_fail(res, '缺少商品或评论内容');
  try {
    await pool.query(
      'INSERT INTO bzh_comment (product_id, user_id, content, rating) VALUES (?, ?, ?, ?)',
      [product_id, req.user.id, content, rating || 5]
    );
    bzh_success(res, null, '评论成功');
  } catch (e) {
    console.error(e);
    bzh_fail(res, '评论失败');
  }
}

module.exports = { bzh_list, bzh_add };
