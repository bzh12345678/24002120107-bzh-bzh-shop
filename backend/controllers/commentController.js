/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 评论控制器：评论列表、添加评论
 */
const pool = require('../config/db');
const { yuanSuccess, yuanFail } = require('../utils/response');

// 某商品的评论列表（关联用户信息）
async function yuanList(req, res) {
  const product_id = req.query.product_id;
  if (!product_id) return yuanFail(res, '缺少商品 id');
  try {
    const [rows] = await pool.query(
      `SELECT cm.*, u.nickname, u.avatar FROM yuan_comment cm
       LEFT JOIN yuan_user u ON cm.user_id = u.id
       WHERE cm.product_id = ? ORDER BY cm.created_at DESC`,
      [product_id]
    );
    yuanSuccess(res, rows);
  } catch (e) {
    console.error(e);
    yuanFail(res, '获取评论失败');
  }
}

// 添加评论（需登录）
async function yuanAdd(req, res) {
  const { product_id, content, rating } = req.body;
  if (!product_id || !content) return yuanFail(res, '缺少商品或评论内容');
  try {
    await pool.query(
      'INSERT INTO yuan_comment (product_id, user_id, content, rating) VALUES (?, ?, ?, ?)',
      [product_id, req.user.id, content, rating || 5]
    );
    yuanSuccess(res, null, '评论成功');
  } catch (e) {
    console.error(e);
    yuanFail(res, '评论失败');
  }
}

module.exports = { yuanList, yuanAdd };
