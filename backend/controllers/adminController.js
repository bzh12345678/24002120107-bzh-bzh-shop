/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 后台管理控制器：商品/分类/用户/评论 CRUD + 统计仪表盘
 */
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const { yuanSuccess, yuanFail } = require('../utils/response');

// ============ 通用：带搜索的分页查询 ============
async function yuanQueryPage(table, select, whereSql, params, page, size, orderBy) {
  const offset = (page - 1) * size;
  const countSql = `SELECT COUNT(*) AS total FROM ${table} ${whereSql}`;
  const listSql = `SELECT ${select} FROM ${table} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
  const [countRows] = await pool.query(countSql, params);
  const [list] = await pool.query(listSql, [...params, size, offset]);
  return { total: countRows[0].total, list, page, size };
}

// ============ 商品管理 ============
async function yuanProductList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = req.query.kw || '';
  let where = 'WHERE 1=1';
  const params = [];
  if (kw) { where += ' AND name LIKE ?'; params.push(`%${kw}%`); }
  try {
    const data = await yuanQueryPage('yuan_product p LEFT JOIN yuan_category c ON p.category_id=c.id',
      'p.*, c.name AS category_name', where, params, page, size, 'p.id DESC');
    yuanSuccess(res, data);
  } catch (e) { console.error(e); yuanFail(res, '获取商品列表失败'); }
}
async function yuanProductAdd(req, res) {
  const f = req.body;
  if (!f.name || !f.price) return yuanFail(res, '商品名称和价格必填');
  try {
    const [r] = await pool.query(
      `INSERT INTO yuan_product (name, price, original_price, stock, image, images, description, category_id, sales, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [f.name, f.price, f.original_price || f.price, f.stock || 0, f.image || '', f.images || '', f.description || '', f.category_id || 1, f.sales || 0, f.status == null ? 1 : f.status]
    );
    yuanSuccess(res, { id: r.insertId }, '新增成功');
  } catch (e) { console.error(e); yuanFail(res, '新增失败'); }
}
async function yuanProductUpdate(req, res) {
  const f = req.body;
  if (!f.id) return yuanFail(res, '缺少 id');
  try {
    await pool.query(
      `UPDATE yuan_product SET name=?, price=?, original_price=?, stock=?, image=?, images=?, description=?, category_id=?, sales=?, status=? WHERE id=?`,
      [f.name, f.price, f.original_price || f.price, f.stock || 0, f.image || '', f.images || '', f.description || '', f.category_id || 1, f.sales || 0, f.status == null ? 1 : f.status, f.id]
    );
    yuanSuccess(res, null, '修改成功');
  } catch (e) { console.error(e); yuanFail(res, '修改失败'); }
}
async function yuanProductDelete(req, res) {
  const { id } = req.body;
  if (!id) return yuanFail(res, '缺少 id');
  try {
    await pool.query('DELETE FROM yuan_product WHERE id = ?', [id]);
    yuanSuccess(res, null, '删除成功');
  } catch (e) { console.error(e); yuanFail(res, '删除失败'); }
}

// ============ 分类管理 ============
async function yuanCategoryList(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM yuan_category ORDER BY sort ASC');
    yuanSuccess(res, { list: rows });
  } catch (e) { console.error(e); yuanFail(res, '获取分类失败'); }
}
async function yuanCategoryAdd(req, res) {
  const { name, icon, sort } = req.body;
  if (!name) return yuanFail(res, '分类名称必填');
  try {
    const [r] = await pool.query('INSERT INTO yuan_category (name, icon, sort) VALUES (?, ?, ?)', [name, icon || '', sort || 0]);
    yuanSuccess(res, { id: r.insertId }, '新增成功');
  } catch (e) { console.error(e); yuanFail(res, '新增失败'); }
}
async function yuanCategoryUpdate(req, res) {
  const f = req.body;
  if (!f.id) return yuanFail(res, '缺少 id');
  try {
    await pool.query('UPDATE yuan_category SET name=?, icon=?, sort=? WHERE id=?', [f.name, f.icon || '', f.sort || 0, f.id]);
    yuanSuccess(res, null, '修改成功');
  } catch (e) { console.error(e); yuanFail(res, '修改失败'); }
}
async function yuanCategoryDelete(req, res) {
  const { id } = req.body;
  if (!id) return yuanFail(res, '缺少 id');
  try {
    await pool.query('DELETE FROM yuan_category WHERE id = ?', [id]);
    yuanSuccess(res, null, '删除成功');
  } catch (e) { console.error(e); yuanFail(res, '删除失败'); }
}

// ============ 用户管理 ============
async function yuanUserList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = req.query.kw || '';
  let where = 'WHERE 1=1';
  const params = [];
  if (kw) { where += ' AND (username LIKE ? OR nickname LIKE ?)'; params.push(`%${kw}%`, `%${kw}%`); }
  try {
    const data = await yuanQueryPage('yuan_user', 'id, username, nickname, avatar, phone, email, role, created_at', where, params, page, size, 'id DESC');
    yuanSuccess(res, data);
  } catch (e) { console.error(e); yuanFail(res, '获取用户列表失败'); }
}
async function yuanUserAdd(req, res) {
  const f = req.body;
  if (!f.username || !f.password) return yuanFail(res, '用户名和密码必填');
  try {
    const [rows] = await pool.query('SELECT id FROM yuan_user WHERE username = ?', [f.username]);
    if (rows.length > 0) return yuanFail(res, '用户名已存在');
    const hash = bcrypt.hashSync(f.password, 10);
    const [r] = await pool.query(
      'INSERT INTO yuan_user (username, password, nickname, phone, email, role) VALUES (?, ?, ?, ?, ?, ?)',
      [f.username, hash, f.nickname || f.username, f.phone || '', f.email || '', f.role || 'user']
    );
    yuanSuccess(res, { id: r.insertId }, '新增成功');
  } catch (e) { console.error(e); yuanFail(res, '新增失败'); }
}
async function yuanUserUpdate(req, res) {
  const f = req.body;
  if (!f.id) return yuanFail(res, '缺少 id');
  try {
    if (f.password) {
      const hash = bcrypt.hashSync(f.password, 10);
      await pool.query('UPDATE yuan_user SET username=?, nickname=?, phone=?, email=?, role=?, password=? WHERE id=?',
        [f.username, f.nickname, f.phone || '', f.email || '', f.role || 'user', hash, f.id]);
    } else {
      await pool.query('UPDATE yuan_user SET username=?, nickname=?, phone=?, email=?, role=? WHERE id=?',
        [f.username, f.nickname, f.phone || '', f.email || '', f.role || 'user', f.id]);
    }
    yuanSuccess(res, null, '修改成功');
  } catch (e) { console.error(e); yuanFail(res, '修改失败'); }
}
async function yuanUserDelete(req, res) {
  const { id } = req.body;
  if (!id) return yuanFail(res, '缺少 id');
  if (parseInt(id) === req.user.id) return yuanFail(res, '不能删除当前登录账号');
  try {
    await pool.query('DELETE FROM yuan_user WHERE id = ?', [id]);
    yuanSuccess(res, null, '删除成功');
  } catch (e) { console.error(e); yuanFail(res, '删除失败'); }
}

// ============ 评论管理 ============
async function yuanCommentList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  try {
    const data = await yuanQueryPage(
      'yuan_comment cm LEFT JOIN yuan_user u ON cm.user_id=u.id LEFT JOIN yuan_product p ON cm.product_id=p.id',
      'cm.*, u.nickname, p.name AS product_name', 'WHERE 1=1', [], page, size, 'cm.id DESC'
    );
    yuanSuccess(res, data);
  } catch (e) { console.error(e); yuanFail(res, '获取评论失败'); }
}
async function yuanCommentDelete(req, res) {
  const { id } = req.body;
  if (!id) return yuanFail(res, '缺少 id');
  try {
    await pool.query('DELETE FROM yuan_comment WHERE id = ?', [id]);
    yuanSuccess(res, null, '删除成功');
  } catch (e) { console.error(e); yuanFail(res, '删除失败'); }
}

// ============ 仪表盘统计 ============
async function yuanStatOverview(req, res) {
  try {
    const [[u], [p], [o], [c]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS n FROM yuan_user'),
      pool.query('SELECT COUNT(*) AS n FROM yuan_product'),
      pool.query('SELECT COUNT(*) AS n FROM yuan_order'),
      pool.query('SELECT COUNT(*) AS n FROM yuan_comment')
    ]);
    // 各分类销量
    const [catSales] = await pool.query(
      `SELECT c.name, IFNULL(SUM(p.sales),0) AS value FROM yuan_category c
       LEFT JOIN yuan_product p ON p.category_id = c.id GROUP BY c.id ORDER BY value DESC`
    );
    // 近 7 天订单趋势
    const [trendRows] = await pool.query(
      `SELECT DATE(created_at) AS d, COUNT(*) AS cnt FROM yuan_order
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY DATE(created_at)`
    );
    const map = {};
    trendRows.forEach(r => { map[r.d] = r.cnt; });
    const order_trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      order_trend.push({ date: key.slice(5), count: map[key] || 0 });
    }
    // 订单状态分布
    const [statusRows] = await pool.query('SELECT status, COUNT(*) AS value FROM yuan_order GROUP BY status');
    yuanSuccess(res, {
      user_count: u[0].n, product_count: p[0].n, order_count: o[0].n, comment_count: c[0].n,
      category_sales: catSales, order_trend, order_status: statusRows
    });
  } catch (e) { console.error(e); yuanFail(res, '获取统计失败'); }
}

module.exports = {
  yuanProductList, yuanProductAdd, yuanProductUpdate, yuanProductDelete,
  yuanCategoryList, yuanCategoryAdd, yuanCategoryUpdate, yuanCategoryDelete,
  yuanUserList, yuanUserAdd, yuanUserUpdate, yuanUserDelete,
  yuanCommentList, yuanCommentDelete, yuanStatOverview
};
