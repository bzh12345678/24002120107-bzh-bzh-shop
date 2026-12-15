/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 商品控制器：前台列表、详情、搜索
 */
const pool = require('../config/db');
const { yuanSuccess, yuanFail } = require('../utils/response');

// 商品列表（分页 + 分类筛选 + 排序）
async function yuanList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 12;
  const category_id = req.query.category_id;
  const sort = req.query.sort; // price_asc / price_desc / sales / newest
  const offset = (page - 1) * size;

  let where = 'WHERE p.status = 1';
  const params = [];
  if (category_id) { where += ' AND p.category_id = ?'; params.push(category_id); }

  let orderBy = 'p.sales DESC';
  if (sort === 'price_asc') orderBy = 'p.price ASC';
  else if (sort === 'price_desc') orderBy = 'p.price DESC';
  else if (sort === 'sales') orderBy = 'p.sales DESC';
  else if (sort === 'newest') orderBy = 'p.created_at DESC';

  try {
    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM yuan_product p ${where}`, params);
    const [list] = await pool.query(
      `SELECT p.*, c.name AS category_name FROM yuan_product p
       LEFT JOIN yuan_category c ON p.category_id = c.id
       ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );
    yuanSuccess(res, { total: countRows[0].total, list, page, size });
  } catch (e) {
    console.error(e);
    yuanFail(res, '获取商品列表失败');
  }
}

// 商品详情
async function yuanDetail(req, res) {
  const id = req.query.id;
  if (!id) return yuanFail(res, '缺少商品 id');
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name FROM yuan_product p
       LEFT JOIN yuan_category c ON p.category_id = c.id WHERE p.id = ?`,
      [id]
    );
    if (rows.length === 0) return yuanFail(res, '商品不存在', 404);
    yuanSuccess(res, rows[0]);
  } catch (e) {
    console.error(e);
    yuanFail(res, '获取商品详情失败');
  }
}

// 商品搜索（关键词模糊）
async function yuanSearch(req, res) {
  const kw = req.query.kw || '';
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 12;
  const offset = (page - 1) * size;

  try {
    const [countRows] = await pool.query(
      'SELECT COUNT(*) AS total FROM yuan_product WHERE status = 1 AND name LIKE ?',
      [`%${kw}%`]
    );
    const [list] = await pool.query(
      `SELECT p.*, c.name AS category_name FROM yuan_product p
       LEFT JOIN yuan_category c ON p.category_id = c.id
       WHERE p.status = 1 AND p.name LIKE ? ORDER BY p.sales DESC LIMIT ? OFFSET ?`,
      [`%${kw}%`, size, offset]
    );
    yuanSuccess(res, { total: countRows[0].total, list, page, size, kw });
  } catch (e) {
    console.error(e);
    yuanFail(res, '搜索失败');
  }
}

module.exports = { yuanList, yuanDetail, yuanSearch };
