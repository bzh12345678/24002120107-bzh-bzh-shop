/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * JWT 鉴权中间件
 */
const jwt = require('jsonwebtoken');
const { yuanFail } = require('../utils/response');

const yuan_secret = process.env.JWT_SECRET || 'yuan_shop_secret_2026';

// 校验登录 token，解析出 req.user
function yuanAuth(req, res, next) {
  let token = req.headers['authorization'];
  if (token && token.startsWith('Bearer ')) token = token.slice(7);
  if (!token) token = req.headers['token'];
  if (!token) return yuanFail(res, '未登录或登录已失效', 401);
  try {
    req.user = jwt.verify(token, yuan_secret);
    next();
  } catch (e) {
    return yuanFail(res, '登录已过期，请重新登录', 401);
  }
}

// 校验管理员角色（需在 yuanAuth 之后使用）
function yuanAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return yuanFail(res, '无权限，需要管理员账号', 403);
  next();
}

module.exports = { yuanAuth, yuanAdmin, yuan_secret };
