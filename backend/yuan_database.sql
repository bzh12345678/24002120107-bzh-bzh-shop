-- ============================================================
-- 优选商城 Yuan Shop 数据库脚本
-- 姓名：bzh | 学号：24002120107
-- 说明：凭此文件可在新机器上完整重建数据库（含测试数据）
-- 执行：mysql -u root -proot < yuan_database.sql
-- ============================================================

DROP DATABASE IF EXISTS yuan_shop;
CREATE DATABASE yuan_shop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE yuan_shop;

-- ----------------------------
-- 1. 用户表 yuan_user
-- ----------------------------
DROP TABLE IF EXISTS yuan_user;
CREATE TABLE yuan_user (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL COMMENT '登录用户名',
  password VARCHAR(255) NOT NULL COMMENT 'bcrypt 加密密码',
  nickname VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  avatar VARCHAR(255) DEFAULT NULL COMMENT '头像',
  phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 密码统一为 123456（bcrypt 哈希）
INSERT INTO yuan_user (username, password, nickname, avatar, phone, email, role) VALUES
('admin',    '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '系统管理员', '/images/avatar/admin.svg',   '13800000000', 'admin@yuanshop.com',  'admin'),
('bzh',      '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '白泽',       '/images/avatar/bzh.svg',     '13800000001', 'bzh@yuanshop.com',    'user'),
('zhangsan', '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '张三',       '/images/avatar/u3.svg',      '13800000002', 'zhangsan@qq.com',     'user'),
('lisi',     '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '李四',       '/images/avatar/u4.svg',      '13800000003', 'lisi@163.com',        'user'),
('wangwu',   '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '王五',       '/images/avatar/u5.svg',      '13800000004', 'wangwu@gmail.com',    'user'),
('zhaoliu',  '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '赵六',       '/images/avatar/u6.svg',      '13800000005', 'zhaoliu@qq.com',      'user'),
('sunqi',    '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '孙七',       '/images/avatar/u7.svg',      '13800000006', 'sunqi@163.com',       'user'),
('zhouba',   '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '周八',       '/images/avatar/u8.svg',      '13800000007', 'zhouba@gmail.com',    'user');

-- ----------------------------
-- 2. 分类表 yuan_category
-- ----------------------------
DROP TABLE IF EXISTS yuan_category;
CREATE TABLE yuan_category (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(255) DEFAULT NULL COMMENT '分类图标',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

INSERT INTO yuan_category (name, icon, sort) VALUES
('手机数码', '/images/category/c1.svg', 1),
('电脑办公', '/images/category/c2.svg', 2),
('家用电器', '/images/category/c3.svg', 3),
('服饰鞋包', '/images/category/c4.svg', 4),
('美妆个护', '/images/category/c5.svg', 5),
('食品生鲜', '/images/category/c6.svg', 6),
('图书文娱', '/images/category/c7.svg', 7),
('运动户外', '/images/category/c8.svg', 8);

-- ----------------------------
-- 3. 商品表 yuan_product
-- ----------------------------
DROP TABLE IF EXISTS yuan_product;
CREATE TABLE yuan_product (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL COMMENT '商品名称',
  price DECIMAL(10,2) NOT NULL COMMENT '售价',
  original_price DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
  stock INT NOT NULL DEFAULT 0 COMMENT '库存',
  image VARCHAR(255) DEFAULT NULL COMMENT '主图',
  images TEXT COMMENT '多图，逗号分隔',
  description TEXT COMMENT '商品详情描述',
  category_id INT NOT NULL COMMENT '所属分类',
  sales INT NOT NULL DEFAULT 0 COMMENT '销量',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 0下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_category (category_id),
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

INSERT INTO yuan_product (name, price, original_price, stock, image, images, description, category_id, sales, status) VALUES
('Apple iPhone 16 Pro 256GB 原色钛金属', 8999.00, 9999.00, 120, '/images/products/p1.svg',  '/images/products/p1.svg,/images/products/p2.svg',  'A18 Pro 芯片，4800 万像素融合主摄，钛金属设计，支持 Apple Intelligence。', 1, 3580, 1),
('华为 Mate 70 Pro 12GB+512GB 雅川青',   6499.00, 6999.00, 200, '/images/products/p2.svg',  '/images/products/p2.svg,/images/products/p1.svg',  '麒麟芯片，超可靠玄武架构，卫星通信，超聚光 XMAGE 影像。',           1, 2100, 1),
('小米 15 Ultra 16GB+512GB 黑色',         5999.00, 6499.00, 150, '/images/products/p3.svg',  '/images/products/p3.svg',                          '徕卡光学 Summilux 镜头，骁龙 8 至尊版，2K 全等深微曲屏。',          1, 1680, 1),
('Apple AirPods Pro 2 USB-C 版',          1899.00, 1999.00, 300, '/images/products/p4.svg',  '/images/products/p4.svg',                          '主动降噪，自适应通透模式，个性化空间音频，续航可达 30 小时。',       1, 4200, 1),
('Apple MacBook Air 13 英寸 M3 芯片',     8999.00, 9499.00, 80,  '/images/products/p5.svg',  '/images/products/p5.svg',                          'M3 芯片，18 小时续航，Liquid 视网膜显示屏，轻薄设计。',              2, 960,  1),
('联想小新 Pro 16 2025 锐龙版',           5499.00, 5999.00, 110, '/images/products/p6.svg',  '/images/products/p6.svg',                          'R7 8745H，2.5K 120Hz 高刷屏，32GB 内存，1TB 固态。',               2, 1340, 1),
('华为 MatePad Pro 13.2 英寸',             5199.00, 5499.00, 90,  '/images/products/p7.svg',  '/images/products/p7.svg',                          'OLED 柔性屏，鸿蒙系统，天生会画，支持星闪连接。',                   2, 720,  1),
('罗技 MX Master 3S 无线鼠标',            699.00,  799.00,  260, '/images/products/p8.svg',  '/images/products/p8.svg',                          '静音点击，8K DPI 传感器，MagSpeed 电磁滚轮，多设备切换。',          2, 3100, 1),
('海尔 501 升对开门冰箱 一级能效',        3299.00, 3999.00, 60,  '/images/products/p9.svg',  '/images/products/p9.svg',                          '风冷无霜，DEO 净味，501L 大容量，智能双变频。',                     3, 540,  1),
('美的 1.5 匹新一级能效变频空调',          2399.00, 2799.00, 180, '/images/products/p10.svg', '/images/products/p10.svg',                         '自清洁，第四代自清洁，30 秒速冷，60 秒速热，低噪运行。',             3, 1820, 1),
('戴森 V12 Detect Slim 吸尘器',           3690.00, 3990.00, 70,  '/images/products/p11.svg', '/images/products/p11.svg',                         '激光探测灰尘，可视化计数，轻量机身，强劲吸力。',                     3, 880,  1),
('小米电视 S Pro 75 英寸 Mini LED',       5999.00, 6499.00, 45,  '/images/products/p12.svg', '/images/products/p12.svg',                         '1152 分区背光，144Hz 高刷，4K 超高清，远场语音。',                  3, 360,  1),
('耐克 AIR Zoom Pegasus 41 跑步鞋',       899.00,  999.00,  220, '/images/products/p13.svg', '/images/products/p13.svg',                         'ReactX 泡棉，Air Zoom 气垫，透气网面，专业缓震。',                  4, 2400, 1),
('优衣库 男装 轻型羽绒夹克',               399.00,  499.00,  340, '/images/products/p14.svg', '/images/products/p14.svg',                         '90% 白鸭绒，轻量保暖，防泼水面料，便携收纳。',                       4, 1560, 1),
('COACH 蔻驰 Tabby 26 单肩斜挎包',        3999.00, 4500.00, 50,  '/images/products/p15.svg', '/images/products/p15.svg',                         '经典标志涂层帆布，皮革饰边，可拆卸肩带，多种背法。',                 4, 420,  1),
('兰蔻小黑瓶精华肌底液 50ml',             1080.00, 1280.00, 160, '/images/products/p16.svg', '/images/products/p16.svg',                         '二裂酵母精华，修护肌肤屏障，提亮肤色，细腻肤质。',                   5, 1980, 1),
('SK-II 神仙水护肤精华露 230ml',          1790.00, 1990.00, 90,  '/images/products/p17.svg', '/images/products/p17.svg',                         'PITERA 精华，改善肤质，晶莹剔透，适合多种肌肤。',                    5, 1340, 1),
('阳澄湖大闸蟹 公4.0两 母3.0两 8只装',    388.00,  488.00,  100, '/images/products/p18.svg', '/images/products/p18.svg',                         '阳澄湖原产地直发，鲜活满黄，蟹黄饱满，顺丰冷链。',                   6, 760,  1),
('三只松鼠每日坚果 750g 30包',             99.00,   129.00,  500, '/images/products/p19.svg', '/images/products/p19.svg',                         '9 种坚果果干，每日一包，营养均衡，锁鲜包装。',                       6, 5600, 1),
('《三体》全集典藏版 刘慈欣 著',           99.00,   138.00,  300, '/images/products/p20.svg', '/images/products/p20.svg',                         '雨果奖获奖作品，中国科幻里程碑，全集三册，精美装帧。',               7, 2800, 1),
('迪卡侬 户外露营全自动速开帐篷',          299.00,  399.00,  130, '/images/products/p21.svg', '/images/products/p21.svg',                         '3 秒速开，防暴雨，透气网纱，3-4 人家庭适用。',                      8, 910,  1);

-- ----------------------------
-- 4. 订单表 yuan_order
-- ----------------------------
DROP TABLE IF EXISTS yuan_order;
CREATE TABLE yuan_order (
  id INT NOT NULL AUTO_INCREMENT,
  order_no VARCHAR(50) NOT NULL COMMENT '订单号',
  user_id INT NOT NULL COMMENT '下单用户',
  total_amount DECIMAL(10,2) NOT NULL COMMENT '订单金额',
  status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/paid/shipped/done',
  address VARCHAR(255) DEFAULT NULL COMMENT '收货地址',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_order_no (order_no),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

INSERT INTO yuan_order (order_no, user_id, total_amount, status, address) VALUES
('YS2026010001', 2, 8999.00, 'done',    '辽宁省大连市甘井子区软件园东路 1 号'),
('YS2026010002', 3, 1899.00, 'paid',    '辽宁省沈阳市和平区三好街 100 号'),
('YS2026010003', 4, 2399.00, 'shipped', '北京市海淀区中关村大街 27 号'),
('YS2026010004', 5, 99.00,   'done',    '上海市浦东新区张江高科技园区'),
('YS2026010005', 6, 388.00,  'pending', '广东省深圳市南山区科技园'),
('YS2026010006', 7, 1080.00, 'done',    '浙江省杭州市西湖区文三路 90 号'),
('YS2026010007', 8, 699.00,  'paid',    '江苏省南京市鼓楼区中山路 18 号'),
('YS2026010008', 2, 5999.00, 'shipped', '辽宁省大连市甘井子区软件园东路 1 号');

-- ----------------------------
-- 5. 评论表 yuan_comment
-- ----------------------------
DROP TABLE IF EXISTS yuan_comment;
CREATE TABLE yuan_comment (
  id INT NOT NULL AUTO_INCREMENT,
  product_id INT NOT NULL COMMENT '商品 id',
  user_id INT NOT NULL COMMENT '评论用户',
  content TEXT NOT NULL COMMENT '评论内容',
  rating TINYINT NOT NULL DEFAULT 5 COMMENT '评分 1-5',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品评论表';

INSERT INTO yuan_comment (product_id, user_id, content, rating) VALUES
(1, 2, '钛金属手感很好，拍照清晰，A18 Pro 性能强劲，用了一周非常满意。', 5),
(1, 3, '屏幕显示细腻，续航比上一代强，就是充电速度还是慢了点。', 4),
(2, 4, '华为信号是真的好，系统流畅，卫星通信功能很有安全感。', 5),
(4, 5, '降噪效果惊艳，地铁上基本听不到外界声音，佩戴也舒服。', 5),
(9, 6, '冰箱容量大，静音效果好，一级能效省电，颜值也高。', 5),
(13, 7, '跑鞋缓震不错，跑了几次半马，膝盖没以前那么累了。', 4),
(18, 8, '大闸蟹很新鲜，蟹黄满满，家人都说好吃，下次还会回购。', 5),
(20, 2, '三体全集值得收藏，印刷质量不错，科幻迷必入。', 5);

-- ----------------------------
-- 验证：各表数据量统计
-- ----------------------------
SELECT 'yuan_user' AS tbl, COUNT(*) AS cnt FROM yuan_user
UNION ALL SELECT 'yuan_category', COUNT(*) FROM yuan_category
UNION ALL SELECT 'yuan_product', COUNT(*) FROM yuan_product
UNION ALL SELECT 'yuan_order', COUNT(*) FROM yuan_order
UNION ALL SELECT 'yuan_comment', COUNT(*) FROM yuan_comment;
