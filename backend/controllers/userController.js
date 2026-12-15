/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 用户控制器：注册、登录、获取当前用户信息
 */
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { bzh_success, bzh_fail } = require('../utils/response');
const { bzh_secret } = require('../middleware/auth');

// 注册
async function bzh_register(req, res) {
  const { username, password, nickname, phone, email } = req.body;
  if (!username || !password) return bzh_fail(res, '用户名和密码不能为空');
  if (username.length < 3 || username.length > 20) return bzh_fail(res, '用户名长度需 3-20 位');
  if (password.length < 6) return bzh_fail(res, '密码长度至少 6 位');

  try {
    const [rows] = await pool.query('SELECT id FROM bzh_user WHERE username = ?', [username]);
    if (rows.length > 0) return bzh_fail(res, '用户名已存在');

    const hash = bcrypt.hashSync(password, 10);
    const [result] = await pool.query(
      'INSERT INTO bzh_user (username, password, nickname, phone, email, role) VALUES (?, ?, ?, ?, ?, "user")',
      [username, hash, nickname || username, phone || null, email || null]
    );
    bzh_success(res, { id: result.insertId, username }, '注册成功');
  } catch (e) {
    console.error(e);
    bzh_fail(res, '注册失败：' + e.message);
  }
}

// 登录
async function bzh_login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return bzh_fail(res, '用户名和密码不能为空');

  try {
    const [rows] = await pool.query('SELECT * FROM bzh_user WHERE username = ?', [username]);
    if (rows.length === 0) return bzh_fail(res, '用户名或密码错误');

    const user = rows[0];
    if (!bcrypt.compareSync(password, user.password)) return bzh_fail(res, '用户名或密码错误');

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, nickname: user.nickname },
      bzh_secret,
      { expiresIn: '7d' }
    );
    bzh_success(res, {
      token,
      user: { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar, role: user.role }
    }, '登录成功');
  } catch (e) {
    console.error(e);
    bzh_fail(res, '登录失败：' + e.message);
  }
}

// 获取当前登录用户信息
async function bzh_info(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, nickname, avatar, phone, email, role, created_at FROM bzh_user WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return bzh_fail(res, '用户不存在', 404);
    bzh_success(res, rows[0]);
  } catch (e) {
    console.error(e);
    bzh_fail(res, '获取用户信息失败');
  }
}

module.exports = { bzh_register, bzh_login, bzh_info };
