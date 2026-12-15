/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * 路由汇总：所有接口以 /api 为前缀
 */
const express = require('express');
const router = express.Router();
const { yuanAuth, yuanAdmin } = require('../middleware/auth');

const productCtl = require('../controllers/productController');
const categoryCtl = require('../controllers/categoryController');
const userCtl = require('../controllers/userController');
const orderCtl = require('../controllers/orderController');
const commentCtl = require('../controllers/commentController');
const adminCtl = require('../controllers/adminController');
const aiCtl = require('../controllers/aiController');

// ---------- 前台：公开接口 ----------
router.get('/product/list', productCtl.yuanList);
router.get('/product/detail', productCtl.yuanDetail);
router.get('/product/search', productCtl.yuanSearch);
router.get('/category/list', categoryCtl.yuanList);
router.get('/comment/list', commentCtl.yuanList);
router.post('/user/register', userCtl.yuanRegister);
router.post('/user/login', userCtl.yuanLogin);
router.post('/ai/chat', aiCtl.yuanChat);

// ---------- 前台：需登录 ----------
router.get('/user/info', yuanAuth, userCtl.yuanInfo);
router.post('/comment/add', yuanAuth, commentCtl.yuanAdd);
router.post('/order/create', yuanAuth, orderCtl.yuanCreate);
router.get('/order/list', yuanAuth, orderCtl.yuanList);

// ---------- 后台：需登录 + 管理员 ----------
const adminRouter = express.Router();
adminRouter.use(yuanAuth, yuanAdmin);

// 商品管理
adminRouter.get('/product/list', adminCtl.yuanProductList);
adminRouter.post('/product/add', adminCtl.yuanProductAdd);
adminRouter.put('/product/update', adminCtl.yuanProductUpdate);
adminRouter.delete('/product/delete', adminCtl.yuanProductDelete);
// 分类管理
adminRouter.get('/category/list', adminCtl.yuanCategoryList);
adminRouter.post('/category/add', adminCtl.yuanCategoryAdd);
adminRouter.put('/category/update', adminCtl.yuanCategoryUpdate);
adminRouter.delete('/category/delete', adminCtl.yuanCategoryDelete);
// 用户管理
adminRouter.get('/user/list', adminCtl.yuanUserList);
adminRouter.post('/user/add', adminCtl.yuanUserAdd);
adminRouter.put('/user/update', adminCtl.yuanUserUpdate);
adminRouter.delete('/user/delete', adminCtl.yuanUserDelete);
// 评论管理
adminRouter.get('/comment/list', adminCtl.yuanCommentList);
adminRouter.delete('/comment/delete', adminCtl.yuanCommentDelete);
// 仪表盘统计
adminRouter.get('/stat/overview', adminCtl.yuanStatOverview);

router.use('/admin', adminRouter);

module.exports = router;
