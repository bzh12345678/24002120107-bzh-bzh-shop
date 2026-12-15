/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 统一 JSON 响应：{ code, msg, data }
 */
function bzh_success(res, data, msg) {
  res.json({ code: 0, msg: msg || 'ok', data: data === undefined ? null : data });
}

function bzh_fail(res, msg, code, data) {
  res.json({ code: code === undefined ? 1 : code, msg: msg || 'error', data: data === undefined ? null : data });
}

module.exports = { bzh_success, bzh_fail };
