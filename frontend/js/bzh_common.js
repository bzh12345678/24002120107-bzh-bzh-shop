/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 优选商城公共脚本：token 管理、统一请求、共享布局、图标、动画、验证码、购物车
 */
(function () {
  const bzh_shop = {};
  const bzh_API = '/api';

  /* ===== token 管理 ===== */
  bzh_shop.bzh_getToken = function () { return localStorage.getItem('bzh_token') || ''; };
  bzh_shop.bzh_setToken = function (t) { localStorage.setItem('bzh_token', t); };
  bzh_shop.bzh_clearToken = function () { localStorage.removeItem('bzh_token'); localStorage.removeItem('bzh_user'); };
  bzh_shop.bzh_getUser = function () { try { return JSON.parse(localStorage.getItem('bzh_user') || 'null'); } catch (e) { return null; } };
  bzh_shop.bzh_setUser = function (u) { localStorage.setItem('bzh_user', JSON.stringify(u)); };
  bzh_shop.bzh_isLogin = function () { return !!bzh_shop.bzh_getToken(); };
  bzh_shop.bzh_isAdmin = function () { const u = bzh_shop.bzh_getUser(); return u && u.role === 'admin'; };

  /* ===== 统一 fetch ===== */
  bzh_shop.bzh_fetch = function (url, options) {
    options = options || {};
    const headers = { 'Content-Type': 'application/json' };
    const token = bzh_shop.bzh_getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
    options.headers = Object.assign(headers, options.headers || {});
    return fetch(url, options).then(function (res) { return res.json(); }).then(function (r) {
      console.log('[bzh_shop] response:', url, r);
      if (r.code === 401) {
        bzh_shop.bzh_clearToken();
        if (!location.pathname.includes('login.html') && !location.pathname.includes('register.html')) {
          location.href = 'login.html';
        }
        return Promise.reject(r);
      }
      if (r.code !== 0) { console.error('[bzh_shop] error:', url, r.msg); return Promise.reject(r); }
      return r.data;
    }).catch(function (e) { console.error('[bzh_shop] fetch error:', url, e); throw e; });
  };
  bzh_shop.bzh_get = function (url) { return bzh_shop.bzh_fetch(url); };
  bzh_shop.bzh_post = function (url, data) { return bzh_shop.bzh_fetch(url, { method: 'POST', body: JSON.stringify(data || {}) }); };
  bzh_shop.bzh_put = function (url, data) { return bzh_shop.bzh_fetch(url, { method: 'PUT', body: JSON.stringify(data || {}) }); };
  bzh_shop.bzh_del = function (url, data) { return bzh_shop.bzh_fetch(url, { method: 'DELETE', body: JSON.stringify(data || {}) }); };

  /* ===== 工具函数 ===== */
  bzh_shop.bzh_getParam = function (name) { return new URLSearchParams(location.search).get(name); };
  bzh_shop.bzh_formatPrice = function (n) { return '¥' + Number(n || 0).toFixed(2); };
  bzh_shop.bzh_formatDate = function (s) { if (!s) return ''; return s.replace('T', ' ').slice(0, 16); };
  bzh_shop.bzh_goSearch = function (kw) { if (kw) location.href = 'search.html?kw=' + encodeURIComponent(kw); };

  /* ===== 内联 SVG 图标系统（本地自定义图标，>=3 处使用） ===== */
  bzh_shop.bzh_icon = function (name, size) {
    size = size || 18;
    const paths = {
      search: '<path d="M11 4a7 7 0 0 1 5.29 11.54l3.59 3.58-1.42 1.42-3.58-3.59A7 7 0 1 1 11 4zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>',
      cart: '<path d="M7 18a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm10 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM6.2 3h13.5l-1.5 9H8.6L7.5 4H4V2h3.2l.7 1zM2 3h3l2.2 11h11.7l1.7-9H6"/>',
      user: '<path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4 0-8 2-8 6v2h16v-2c0-4-4-6-8-6z"/>',
      home: '<path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z"/>',
      star: '<path d="M12 2l3 6.5 7 .9-5 4.9 1.3 7L12 17.5 5.7 21.3 7 14.3 2 9.4l7-.9z"/>',
      arrowUp: '<path d="M12 5l7 9h-4v6H9v-6H5z"/>',
      phone: '<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.56 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .56 3.5 1 1 0 0 1-.25 1z"/>',
      check: '<path d="M9 16.2l-3.5-3.5L4 14.2 9 19.2 20 8.2l-1.4-1.4z"/>',
      grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'
    };
    return '<svg class="bzh_svg-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (paths[name] || '') + '</svg>';
  };

  /* ===== 共享布局：顶部条 + 头部 + 导航 + 页脚 ===== */
  bzh_shop.bzh_renderLayout = function () {
    const user = bzh_shop.bzh_getUser();
    const topbar = document.getElementById('bzh_topbar');
    const header = document.getElementById('bzh_header');
    const nav = document.getElementById('bzh_nav');
    const footer = document.getElementById('bzh_footer');

    if (topbar) {
      topbar.innerHTML = '<div class="bzh_container">' +
        '<div class="bzh_topbar-left">优选商城 · 多快好省</div>' +
        '<div class="bzh_topbar-right">' +
        (bzh_shop.bzh_isLogin()
          ? '<a href="profile.html">' + bzh_shop.bzh_icon('user', 14) + ' ' + (user ? user.nickname : '我的') + '</a><a href="cart.html">' + bzh_shop.bzh_icon('cart', 13) + ' 购物车</a><a href="about.html">' + bzh_shop.bzh_icon('phone', 13) + ' 客户服务</a>'
          : '<a href="login.html">你好，请登录</a><a href="register.html">免费注册</a><a href="about.html">' + bzh_shop.bzh_icon('phone', 13) + ' 客户服务</a>') +
        '</div></div>';
    }

    if (header) {
      header.innerHTML = '<div class="bzh_container">' +
        '<a class="bzh_logo" href="index.html"><img src="images/logo.svg" alt="logo">优选商城</a>' +
        '<form class="bzh_search" id="bzh_search-form" onsubmit="return false;">' +
        '<input type="text" id="bzh_search-input" placeholder="搜索商品，找到更多好物">' +
        '<button type="submit" id="bzh_search-btn">' + bzh_shop.bzh_icon('search', 16) + ' 搜索</button>' +
        '</form>' +
        '<div class="bzh_header-right">' +
        '<a class="bzh_cart-entry" href="cart.html">' + bzh_shop.bzh_icon('cart', 18) + '购物车<span class="bzh_cart-badge" id="bzh_cart-count">0</span></a>' +
        '<a class="bzh_user-entry" href="' + (bzh_shop.bzh_isLogin() ? 'profile.html' : 'login.html') + '">' +
        (bzh_shop.bzh_isLogin() ? '<img src="' + (user && user.avatar || '/images/avatar/bzh.svg') + '" alt=""><span>' + (user ? user.nickname : '我的') + '</span>' : bzh_shop.bzh_icon('user', 20) + '<span>登录</span>') +
        '</a>' +
        '</div></div>';
      const form = document.getElementById('bzh_search-form');
      const input = document.getElementById('bzh_search-input');
      const kw = bzh_shop.bzh_getParam('kw');
      if (kw) input.value = decodeURIComponent(kw);
      form.addEventListener('submit', function () { bzh_shop.bzh_goSearch(input.value.trim()); });
      document.getElementById('bzh_search-btn').addEventListener('click', function () { bzh_shop.bzh_goSearch(input.value.trim()); });
      bzh_shop.bzh_refreshCartCount();
    }

    if (nav) {
      // 主导航：首页 + 分类（动态） + 后台入口
      bzh_shop.bzh_get(bzh_API + '/category/list').then(function (list) {
        let html = '<div class="bzh_container"><a href="index.html" class="bzh_active">' + bzh_shop.bzh_icon('home', 16) + ' 首页</a>';
        (list || []).forEach(function (c) {
          html += '<a href="list.html?category_id=' + c.id + '"><span class="bzh_nav-dot"></span>' + c.name + '</a>';
        });
        html += '<a href="search.html">' + bzh_shop.bzh_icon('grid', 15) + ' 全部分类</a>';
        if (bzh_shop.bzh_isAdmin()) html += '<a href="admin/index.html" style="color:var(--bzh_orange)">后台管理</a>';
        html += '</div>';
        nav.innerHTML = html;
      }).catch(function () {
        nav.innerHTML = '<div class="bzh_container"><a href="index.html">首页</a><a href="list.html">全部商品</a></div>';
      });
    }

    if (footer) {
      footer.innerHTML = '<div class="bzh_container">' +
        '<div class="bzh_footer-links"><a href="about.html">关于我们</a>|<a href="about.html">联系客服</a>|<a href="about.html">帮助中心</a>|<a href="index.html">友情链接</a></div>' +
        '<p>优选商城 Yuan Shop · 姓名 bzh 学号 24002120107 · 《高级网页设计I》三级项目</p>' +
        '<p style="margin-top:6px">本站为课程学习项目，商品与数据均为模拟，不产生真实交易</p></div>';
    }

    bzh_shop.bzh_renderBackTop();
    bzh_shop.bzh_bindNavScroll();
  };

  /* ===== 返回顶部 ===== */
  bzh_shop.bzh_renderBackTop = function () {
    if (document.getElementById('bzh_backtop')) return;
    const btn = document.createElement('div');
    btn.id = 'bzh_backtop';
    btn.className = 'bzh_backtop';
    btn.innerHTML = bzh_shop.bzh_icon('arrowUp', 22);
    btn.title = '返回顶部';
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(btn);
    window.addEventListener('scroll', function () {
      btn.classList.toggle('bzh_show', window.scrollY > 300);
    });
  };

  /* ===== 导航吸顶（滚动监听） ===== */
  bzh_shop.bzh_bindNavScroll = function () {
    const nav = document.getElementById('bzh_nav');
    if (!nav) return;
    const top = nav.offsetTop;
    window.addEventListener('scroll', function () {
      if (window.scrollY >= top) { nav.style.boxShadow = '0 4px 12px rgba(0,0,0,.12)'; }
      else { nav.style.boxShadow = '0 2px 4px rgba(0,0,0,.04)'; }
    });
  };

  /* ===== canvas 粒子背景动画 ===== */
  bzh_shop.bzh_particles = function (canvasId, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];
    function resize() { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; }
    resize();
    window.addEventListener('resize', resize);
    const count = Math.min(60, Math.floor(w / 20));
    for (let i = 0; i < count; i++) {
      particles.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6, r: Math.random() * 2.5 + 1 });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color || 'rgba(225,37,27,0.6)';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 110) { ctx.strokeStyle = 'rgba(225,37,27,' + (0.15 * (1 - d / 110)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  };

  /* ===== 轮播图 ===== */
  bzh_shop.bzh_carousel = function (el) {
    if (!el) return;
    const slides = el.querySelectorAll('.bzh_slide');
    const dotsWrap = el.querySelector('.bzh_dots');
    let idx = 0, timer = null;
    slides.forEach(function (_, i) {
      const d = document.createElement('span');
      d.className = 'bzh_dot' + (i === 0 ? ' bzh_dot-active' : '');
      d.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(d);
    });
    const dots = dotsWrap.querySelectorAll('.bzh_dot');
    function go(i) {
      slides[idx].classList.remove('bzh_slide-active');
      dots[idx].classList.remove('bzh_dot-active');
      idx = (i + slides.length) % slides.length;
      slides[idx].classList.add('bzh_slide-active');
      dots[idx].classList.add('bzh_dot-active');
    }
    function play() { timer = setInterval(function () { go(idx + 1); }, 4000); }
    el.addEventListener('mouseenter', function () { clearInterval(timer); });
    el.addEventListener('mouseleave', play);
    play();
  };

  /* ===== 图形验证码（canvas 绘制） ===== */
  bzh_shop.bzh_drawCaptcha = function (canvas) {
    if (!canvas) return '';
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.offsetWidth;
    const h = canvas.height = canvas.offsetHeight;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    // 背景
    ctx.fillStyle = '#f3f4f6'; ctx.fillRect(0, 0, w, h);
    // 干扰线
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(' + Math.floor(Math.random() * 200) + ',' + Math.floor(Math.random() * 200) + ',' + Math.floor(Math.random() * 200) + ',0.5)';
      ctx.beginPath(); ctx.moveTo(Math.random() * w, Math.random() * h); ctx.lineTo(Math.random() * w, Math.random() * h); ctx.stroke();
    }
    // 文字
    for (let i = 0; i < code.length; i++) {
      ctx.font = 'bold ' + (22 + Math.random() * 6) + 'px Microsoft YaHei';
      ctx.fillStyle = 'rgb(' + Math.floor(Math.random() * 120) + ',' + Math.floor(Math.random() * 120) + ',' + Math.floor(Math.random() * 120) + ')';
      ctx.save(); ctx.translate(18 + i * 22, h / 2 + 8); ctx.rotate((Math.random() - .5) * .5); ctx.fillText(code[i], 0, 0); ctx.restore();
    }
    // 干扰点
    for (let i = 0; i < 20; i++) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    canvas.dataset.code = code;
    return code;
  };
  bzh_shop.bzh_checkCaptcha = function (canvas, input) {
    return (input || '').toUpperCase() === (canvas.dataset.code || '').toUpperCase();
  };

  /* ===== 购物车（localStorage） ===== */
  bzh_shop.bzh_cartKey = 'bzh_cart';
  bzh_shop.bzh_cartGet = function () { try { return JSON.parse(localStorage.getItem(bzh_shop.bzh_cartKey) || '[]'); } catch (e) { return []; } };
  bzh_shop.bzh_cartSet = function (list) { localStorage.setItem(bzh_shop.bzh_cartKey, JSON.stringify(list)); bzh_shop.bzh_refreshCartCount(); };
  bzh_shop.bzh_cartAdd = function (product, qty) {
    const list = bzh_shop.bzh_cartGet();
    const found = list.find(function (i) { return i.id === product.id; });
    if (found) found.qty += qty || 1; else list.push(Object.assign({ qty: qty || 1 }, product));
    bzh_shop.bzh_cartSet(list);
  };
  bzh_shop.bzh_cartCount = function () { return bzh_shop.bzh_cartGet().reduce(function (s, i) { return s + i.qty; }, 0); };
  bzh_shop.bzh_refreshCartCount = function () {
    const el = document.getElementById('bzh_cart-count');
    if (el) { const c = bzh_shop.bzh_cartCount(); el.textContent = c; el.style.display = c > 0 ? '' : 'none'; }
  };

  /* ===== 搜索历史（localStorage） ===== */
  bzh_shop.bzh_historyKey = 'bzh_search_history';
  bzh_shop.bzh_historyGet = function () { try { return JSON.parse(localStorage.getItem(bzh_shop.bzh_historyKey) || '[]'); } catch (e) { return []; } };
  bzh_shop.bzh_historyAdd = function (kw) {
    if (!kw) return;
    let list = bzh_shop.bzh_historyGet().filter(function (k) { return k !== kw; });
    list.unshift(kw);
    if (list.length > 10) list = list.slice(0, 10);
    localStorage.setItem(bzh_shop.bzh_historyKey, JSON.stringify(list));
  };

  window.bzh_shop = bzh_shop;
  // DOM 就绪后渲染共享布局
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bzh_shop.bzh_renderLayout);
  } else { bzh_shop.bzh_renderLayout(); }
})();
