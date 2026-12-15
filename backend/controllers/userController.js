/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 用户控制器：注册、登录、获取当前用户信息
 */
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { yuanSuccess, yuanFail } = require('../utils/response');
const { yuan_secret } = require('../middleware/auth');

// 注册
async function yuanRegister(req, res) {
  const { username, password, nickname, phone, email } = req.body;
  if (!username || !password) return yuanFail(res, '用户名和密码不能为空');
  if (username.length < 3 || username.length > 20) return yuanFail(res, '用户名长度需 3-20 位');
  if (password.length < 6) return yuanFail(res, '密码长度至少 6 位');

  try {
    const [rows] = await pool.query('SELECT id FROM yuan_user WHERE username = ?', [username]);
    if (rows.length > 0) return yuanFail(res, '用户名已存在');

    const hash = bcrypt.hashSync(password, 10);
    const [result] = await pool.query(
      'INSERT INTO yuan_user (username, password, nickname, phone, email, role) VALUES (?, ?, ?, ?, ?, "user")',
      [username, hash, nickname || username, phone || null, email || null]
    );
    yuanSuccess(res, { id: result.insertId, username }, '注册成功');
  } catch (e) {
    console.error(e);
    yuanFail(res, '注册失败：' + e.message);
  }
}

// 登录
async function yuanLogin(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return yuanFail(res, '用户名和密码不能为空');

  try {
    const [rows] = await pool.query('SELECT * FROM yuan_user WHERE username = ?', [username]);
    if (rows.length === 0) return yuanFail(res, '用户名或密码错误');

    const user = rows[0];
    if (!bcrypt.compareSync(password, user.password)) return yuanFail(res, '用户名或密码错误');

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, nickname: user.nickname },
      yuan_secret,
      { expiresIn: '7d' }
    );
    yuanSuccess(res, {
      token,
      user: { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar, role: user.role }
    }, '登录成功');
  } catch (e) {
    console.error(e);
    yuanFail(res, '登录失败：' + e.message);
  }
}

// 获取当前登录用户信息
async function yuanInfo(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, nickname, avatar, phone, email, role, created_at FROM yuan_user WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return yuanFail(res, '用户不存在', 404);
    yuanSuccess(res, rows[0]);
  } catch (e) {
    console.error(e);
    yuanFail(res, '获取用户信息失败');
  }
}

module.exports = { yuanRegister, yuanLogin, yuanInfo };
