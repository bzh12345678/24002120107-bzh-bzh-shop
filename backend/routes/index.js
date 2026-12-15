/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 路由汇总：所有接口以 /api 为前缀
 */
const express = require('express');
const router = express.Router();
const { bzh_auth, bzh_admin } = require('../middleware/auth');

const productCtl = require('../controllers/productController');
const categoryCtl = require('../controllers/categoryController');
const userCtl = require('../controllers/userController');
const orderCtl = require('../controllers/orderController');
const commentCtl = require('../controllers/commentController');
const adminCtl = require('../controllers/adminController');
const aiCtl = require('../controllers/aiController');

// ---------- 前台：公开接口 ----------
router.get('/product/list', productCtl.bzh_list);
router.get('/product/detail', productCtl.bzh_detail);
router.get('/product/search', productCtl.bzh_search);
router.get('/category/list', categoryCtl.bzh_list);
router.get('/comment/list', commentCtl.bzh_list);
router.post('/user/register', userCtl.bzh_register);
router.post('/user/login', userCtl.bzh_login);
router.post('/ai/chat', aiCtl.bzh_chat);

// ---------- 前台：需登录 ----------
router.get('/user/info', bzh_auth, userCtl.bzh_info);
router.post('/comment/add', bzh_auth, commentCtl.bzh_add);
router.post('/order/create', bzh_auth, orderCtl.bzh_create);
router.get('/order/list', bzh_auth, orderCtl.bzh_list);

// ---------- 后台：需登录 + 管理员 ----------
const adminRouter = express.Router();
adminRouter.use(bzh_auth, bzh_admin);

// 商品管理
adminRouter.get('/product/list', adminCtl.bzh_productList);
adminRouter.post('/product/add', adminCtl.bzh_productAdd);
adminRouter.put('/product/update', adminCtl.bzh_productUpdate);
adminRouter.delete('/product/delete', adminCtl.bzh_productDelete);
// 分类管理
adminRouter.get('/category/list', adminCtl.bzh_categoryList);
adminRouter.post('/category/add', adminCtl.bzh_categoryAdd);
adminRouter.put('/category/update', adminCtl.bzh_categoryUpdate);
adminRouter.delete('/category/delete', adminCtl.bzh_categoryDelete);
// 用户管理
adminRouter.get('/user/list', adminCtl.bzh_userList);
adminRouter.post('/user/add', adminCtl.bzh_userAdd);
adminRouter.put('/user/update', adminCtl.bzh_userUpdate);
adminRouter.delete('/user/delete', adminCtl.bzh_userDelete);
// 评论管理
adminRouter.get('/comment/list', adminCtl.bzh_commentList);
adminRouter.delete('/comment/delete', adminCtl.bzh_commentDelete);
// 仪表盘统计
adminRouter.get('/stat/overview', adminCtl.bzh_statOverview);

router.use('/admin', adminRouter);

module.exports = router;
