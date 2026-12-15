/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 后台管理公共脚本：鉴权拦截、共享布局、分页
 */
(function () {
  // 鉴权拦截：未登录或非管理员跳转登录
  function yuanAdminCheckAuth() {
    if (!yuan.yuan_isLogin() || !yuan.yuan_isAdmin()) {
      alert('请使用管理员账号登录');
      location.href = '../login.html?redirect=admin/index.html';
      return false;
    }
    return true;
  }

  function yuanAdminRenderLayout(active) {
    const user = yuan.yuan_getUser() || {};
    const header = '<div class="yuan-admin-header">' +
      '<div class="yuan-admin-logo"><img src="../images/logo.svg" alt="">优选商城 · 后台管理</div>' +
      '<div class="yuan-admin-right"><a href="../index.html">返回前台</a><span>' + (user.nickname || '管理员') + '（admin）</span>' +
      '<a href="javascript:void(0)" id="yuan-admin-logout">退出</a></div></div>';
    const menus = [
      { key: 'index', name: '数据仪表盘', href: 'index.html' },
      { key: 'product', name: '商品管理', href: 'product.html' },
      { key: 'category', name: '分类管理', href: 'category.html' },
      { key: 'user', name: '用户管理', href: 'user.html' }
    ];
    const side = '<div class="yuan-admin-side">' + menus.map(function (m) {
      return '<a href="' + m.href + '" class="' + (active === m.key ? 'yuan-admin-active' : '') + '">' + m.name + '</a>';
    }).join('') + '</div>';
    document.getElementById('yuan-admin-header').innerHTML = header;
    document.getElementById('yuan-admin-side').innerHTML = side;
    document.getElementById('yuan-admin-logout').addEventListener('click', function () {
      yuan.yuan_clearToken(); location.href = '../login.html';
    });
  }

  function yuanAdminPagination(total, page, size, onChange) {
    const pages = Math.max(1, Math.ceil(total / size));
    let html = '<div class="yuan-pagination">';
    html += '<button' + (page <= 1 ? ' disabled' : '') + ' onclick="(' + onChange + ')(' + (page - 1) + ')">上一页</button>';
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 2) html += '<button class="' + (i === page ? 'yuan-page-active' : '') + '" onclick="(' + onChange + ')(' + i + ')">' + i + '</button>';
    }
    html += '<button' + (page >= pages ? ' disabled' : '') + ' onclick="(' + onChange + ')(' + (page + 1) + ')">下一页</button>';
    return html + '</div>';
  }

  if (yuanAdminCheckAuth()) yuanAdminRenderLayout(location.pathname.split('/').pop().replace('.html', ''));
  window.yuanAdminPagination = yuanAdminPagination;
})();
