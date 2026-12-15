/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 后台管理控制器：商品/分类/用户/评论 CRUD + 统计仪表盘
 */
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const { bzh_success, bzh_fail } = require('../utils/response');

// ============ 通用：带搜索的分页查询 ============
async function bzh_queryPage(table, select, whereSql, params, page, size, orderBy) {
  const offset = (page - 1) * size;
  const countSql = `SELECT COUNT(*) AS total FROM ${table} ${whereSql}`;
  const listSql = `SELECT ${select} FROM ${table} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
  const [countRows] = await pool.query(countSql, params);
  const [list] = await pool.query(listSql, [...params, size, offset]);
  return { total: countRows[0].total, list, page, size };
}

// ============ 商品管理 ============
async function bzh_productList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = req.query.kw || '';
  let where = 'WHERE 1=1';
  const params = [];
  if (kw) { where += ' AND name LIKE ?'; params.push(`%${kw}%`); }
  try {
    const data = await bzh_queryPage('bzh_product p LEFT JOIN bzh_category c ON p.category_id=c.id',
      'p.*, c.name AS category_name', where, params, page, size, 'p.id DESC');
    bzh_success(res, data);
  } catch (e) { console.error(e); bzh_fail(res, '获取商品列表失败'); }
}
async function bzh_productAdd(req, res) {
  const f = req.body;
  if (!f.name || !f.price) return bzh_fail(res, '商品名称和价格必填');
  try {
    const [r] = await pool.query(
      `INSERT INTO bzh_product (name, price, original_price, stock, image, images, description, category_id, sales, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [f.name, f.price, f.original_price || f.price, f.stock || 0, f.image || '', f.images || '', f.description || '', f.category_id || 1, f.sales || 0, f.status == null ? 1 : f.status]
    );
    bzh_success(res, { id: r.insertId }, '新增成功');
  } catch (e) { console.error(e); bzh_fail(res, '新增失败'); }
}
async function bzh_productUpdate(req, res) {
  const f = req.body;
  if (!f.id) return bzh_fail(res, '缺少 id');
  try {
    await pool.query(
      `UPDATE bzh_product SET name=?, price=?, original_price=?, stock=?, image=?, images=?, description=?, category_id=?, sales=?, status=? WHERE id=?`,
      [f.name, f.price, f.original_price || f.price, f.stock || 0, f.image || '', f.images || '', f.description || '', f.category_id || 1, f.sales || 0, f.status == null ? 1 : f.status, f.id]
    );
    bzh_success(res, null, '修改成功');
  } catch (e) { console.error(e); bzh_fail(res, '修改失败'); }
}
async function bzh_productDelete(req, res) {
  const { id } = req.body;
  if (!id) return bzh_fail(res, '缺少 id');
  try {
    await pool.query('DELETE FROM bzh_product WHERE id = ?', [id]);
    bzh_success(res, null, '删除成功');
  } catch (e) { console.error(e); bzh_fail(res, '删除失败'); }
}

// ============ 分类管理 ============
async function bzh_categoryList(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM bzh_category ORDER BY sort ASC');
    bzh_success(res, { list: rows });
  } catch (e) { console.error(e); bzh_fail(res, '获取分类失败'); }
}
async function bzh_categoryAdd(req, res) {
  const { name, icon, sort } = req.body;
  if (!name) return bzh_fail(res, '分类名称必填');
  try {
    const [r] = await pool.query('INSERT INTO bzh_category (name, icon, sort) VALUES (?, ?, ?)', [name, icon || '', sort || 0]);
    bzh_success(res, { id: r.insertId }, '新增成功');
  } catch (e) { console.error(e); bzh_fail(res, '新增失败'); }
}
async function bzh_categoryUpdate(req, res) {
  const f = req.body;
  if (!f.id) return bzh_fail(res, '缺少 id');
  try {
    await pool.query('UPDATE bzh_category SET name=?, icon=?, sort=? WHERE id=?', [f.name, f.icon || '', f.sort || 0, f.id]);
    bzh_success(res, null, '修改成功');
  } catch (e) { console.error(e); bzh_fail(res, '修改失败'); }
}
async function bzh_categoryDelete(req, res) {
  const { id } = req.body;
  if (!id) return bzh_fail(res, '缺少 id');
  try {
    await pool.query('DELETE FROM bzh_category WHERE id = ?', [id]);
    bzh_success(res, null, '删除成功');
  } catch (e) { console.error(e); bzh_fail(res, '删除失败'); }
}

// ============ 用户管理 ============
async function bzh_userList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = req.query.kw || '';
  let where = 'WHERE 1=1';
  const params = [];
  if (kw) { where += ' AND (username LIKE ? OR nickname LIKE ?)'; params.push(`%${kw}%`, `%${kw}%`); }
  try {
    const data = await bzh_queryPage('bzh_user', 'id, username, nickname, avatar, phone, email, role, created_at', where, params, page, size, 'id DESC');
    bzh_success(res, data);
  } catch (e) { console.error(e); bzh_fail(res, '获取用户列表失败'); }
}
async function bzh_userAdd(req, res) {
  const f = req.body;
  if (!f.username || !f.password) return bzh_fail(res, '用户名和密码必填');
  try {
    const [rows] = await pool.query('SELECT id FROM bzh_user WHERE username = ?', [f.username]);
    if (rows.length > 0) return bzh_fail(res, '用户名已存在');
    const hash = bcrypt.hashSync(f.password, 10);
    const [r] = await pool.query(
      'INSERT INTO bzh_user (username, password, nickname, phone, email, role) VALUES (?, ?, ?, ?, ?, ?)',
      [f.username, hash, f.nickname || f.username, f.phone || '', f.email || '', f.role || 'user']
    );
    bzh_success(res, { id: r.insertId }, '新增成功');
  } catch (e) { console.error(e); bzh_fail(res, '新增失败'); }
}
async function bzh_userUpdate(req, res) {
  const f = req.body;
  if (!f.id) return bzh_fail(res, '缺少 id');
  try {
    if (f.password) {
      const hash = bcrypt.hashSync(f.password, 10);
      await pool.query('UPDATE bzh_user SET username=?, nickname=?, phone=?, email=?, role=?, password=? WHERE id=?',
        [f.username, f.nickname, f.phone || '', f.email || '', f.role || 'user', hash, f.id]);
    } else {
      await pool.query('UPDATE bzh_user SET username=?, nickname=?, phone=?, email=?, role=? WHERE id=?',
        [f.username, f.nickname, f.phone || '', f.email || '', f.role || 'user', f.id]);
    }
    bzh_success(res, null, '修改成功');
  } catch (e) { console.error(e); bzh_fail(res, '修改失败'); }
}
async function bzh_userDelete(req, res) {
  const { id } = req.body;
  if (!id) return bzh_fail(res, '缺少 id');
  if (parseInt(id) === req.user.id) return bzh_fail(res, '不能删除当前登录账号');
  try {
    await pool.query('DELETE FROM bzh_user WHERE id = ?', [id]);
    bzh_success(res, null, '删除成功');
  } catch (e) { console.error(e); bzh_fail(res, '删除失败'); }
}

// ============ 评论管理 ============
async function bzh_commentList(req, res) {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  try {
    const data = await bzh_queryPage(
      'bzh_comment cm LEFT JOIN bzh_user u ON cm.user_id=u.id LEFT JOIN bzh_product p ON cm.product_id=p.id',
      'cm.*, u.nickname, p.name AS product_name', 'WHERE 1=1', [], page, size, 'cm.id DESC'
    );
    bzh_success(res, data);
  } catch (e) { console.error(e); bzh_fail(res, '获取评论失败'); }
}
async function bzh_commentDelete(req, res) {
  const { id } = req.body;
  if (!id) return bzh_fail(res, '缺少 id');
  try {
    await pool.query('DELETE FROM bzh_comment WHERE id = ?', [id]);
    bzh_success(res, null, '删除成功');
  } catch (e) { console.error(e); bzh_fail(res, '删除失败'); }
}

// ============ 仪表盘统计 ============
async function bzh_statOverview(req, res) {
  try {
    const [[u], [p], [o], [c]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS n FROM bzh_user'),
      pool.query('SELECT COUNT(*) AS n FROM bzh_product'),
      pool.query('SELECT COUNT(*) AS n FROM bzh_order'),
      pool.query('SELECT COUNT(*) AS n FROM bzh_comment')
    ]);
    // 各分类销量
    const [catSales] = await pool.query(
      `SELECT c.name, IFNULL(SUM(p.sales),0) AS value FROM bzh_category c
       LEFT JOIN bzh_product p ON p.category_id = c.id GROUP BY c.id ORDER BY value DESC`
    );
    // 近 7 天订单趋势
    const [trendRows] = await pool.query(
      `SELECT DATE(created_at) AS d, COUNT(*) AS cnt FROM bzh_order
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
    const [statusRows] = await pool.query('SELECT status, COUNT(*) AS value FROM bzh_order GROUP BY status');
    bzh_success(res, {
      user_count: u[0].n, product_count: p[0].n, order_count: o[0].n, comment_count: c[0].n,
      category_sales: catSales, order_trend, order_status: statusRows
    });
  } catch (e) { console.error(e); bzh_fail(res, '获取统计失败'); }
}

module.exports = {
  bzh_productList, bzh_productAdd, bzh_productUpdate, bzh_productDelete,
  bzh_categoryList, bzh_categoryAdd, bzh_categoryUpdate, bzh_categoryDelete,
  bzh_userList, bzh_userAdd, bzh_userUpdate, bzh_userDelete,
  bzh_commentList, bzh_commentDelete, bzh_statOverview
};
