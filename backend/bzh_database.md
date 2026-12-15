# 数据库文档 - 优选商城 Yuan Shop

姓名：bzh | 学号：24002120107 | 数据库：MySQL 9.x | 库名：bzh_shop

> 本文件按执行顺序记录全部建库、建表与测试数据 SQL，仅凭此文件（或同目录 bzh_database.sql）即可在新机器上完整重建数据库。
> 执行命令：`mysql -u root -proot < bzh_database.sql`

## 数据库与表概览

| 表名 | 说明 | 测试数据量 |
|---|---|---|
| bzh_user | 用户表（含管理员，密码 bcrypt 加密，默认密码 123456） | 8 |
| bzh_category | 商品分类表 | 8 |
| bzh_product | 商品表 | 21 |
| bzh_order | 订单表 | 8 |
| bzh_comment | 商品评论表 | 8 |

## 实体关系

- bzh_product.category_id → bzh_category.id（多对一）
- bzh_order.user_id → bzh_user.id（多对一）
- bzh_comment.product_id → bzh_product.id（多对一）
- bzh_comment.user_id → bzh_user.id（多对一）

## 完整 SQL（按执行顺序）

```sql
DROP DATABASE IF EXISTS bzh_shop;
CREATE DATABASE bzh_shop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bzh_shop;

-- 1. 用户表
CREATE TABLE bzh_user (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(50) DEFAULT NULL,
  avatar VARCHAR(255) DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  email VARCHAR(100) DEFAULT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 密码统一为 123456（bcrypt 哈希：$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S）
INSERT INTO bzh_user (username, password, nickname, avatar, phone, email, role) VALUES
('admin',    '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '系统管理员', '/images/avatar/admin.svg', '13800000000', 'admin@bzhshop.com',  'admin'),
('bzh',      '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '白泽',       '/images/avatar/bzh.svg',   '13800000001', 'bzh@bzhshop.com',    'user'),
('zhangsan', '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '张三',       '/images/avatar/u3.svg',    '13800000002', 'zhangsan@qq.com',     'user'),
('lisi',     '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '李四',       '/images/avatar/u4.svg',    '13800000003', 'lisi@163.com',        'user'),
('wangwu',   '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '王五',       '/images/avatar/u5.svg',    '13800000004', 'wangwu@gmail.com',    'user'),
('zhaoliu',  '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '赵六',       '/images/avatar/u6.svg',    '13800000005', 'zhaoliu@qq.com',      'user'),
('sunqi',    '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '孙七',       '/images/avatar/u7.svg',    '13800000006', 'sunqi@163.com',       'user'),
('zhouba',   '$2a$10$9a0Qe7LyIy.6QuxiXQQsi.FnfUgDoAUvvtTe7HmtY5re8D780Pl9S', '周八',       '/images/avatar/u8.svg',    '13800000007', 'zhouba@gmail.com',    'user');

-- 2. 分类表
CREATE TABLE bzh_category (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  icon VARCHAR(255) DEFAULT NULL,
  sort INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO bzh_category (name, icon, sort) VALUES
('手机数码', '/images/category/c1.svg', 1), ('电脑办公', '/images/category/c2.svg', 2),
('家用电器', '/images/category/c3.svg', 3), ('服饰鞋包', '/images/category/c4.svg', 4),
('美妆个护', '/images/category/c5.svg', 5), ('食品生鲜', '/images/category/c6.svg', 6),
('图书文娱', '/images/category/c7.svg', 7), ('运动户外', '/images/category/c8.svg', 8);

-- 3. 商品表
CREATE TABLE bzh_product (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2) DEFAULT NULL,
  stock INT NOT NULL DEFAULT 0,
  image VARCHAR(255) DEFAULT NULL,
  images TEXT,
  description TEXT,
  category_id INT NOT NULL,
  sales INT NOT NULL DEFAULT 0,
  status TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_category (category_id),
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO bzh_product (name, price, original_price, stock, image, description, category_id, sales, status) VALUES
('Apple iPhone 16 Pro 256GB', 8999.00, 9999.00, 120, '/images/products/p1.svg',  'A18 Pro 芯片，4800 万像素主摄，钛金属设计。', 1, 3580, 1),
('华为 Mate 70 Pro',           6499.00, 6999.00, 200, '/images/products/p2.svg',  '麒麟芯片，卫星通信，超聚光 XMAGE 影像。',     1, 2100, 1),
('小米 15 Ultra',              5999.00, 6499.00, 150, '/images/products/p3.svg',  '徕卡光学镜头，骁龙 8 至尊版，2K 微曲屏。',     1, 1680, 1),
('AirPods Pro 2',              1899.00, 1999.00, 300, '/images/products/p4.svg',  '主动降噪，空间音频，续航 30 小时。',           1, 4200, 1),
('MacBook Air M3',             8999.00, 9499.00, 80,  '/images/products/p5.svg',  'M3 芯片，18 小时续航，Liquid 视网膜屏。',      2, 960,  1),
('联想小新 Pro 16',            5499.00, 5999.00, 110, '/images/products/p6.svg',  'R7 8745H，2.5K 120Hz 屏，32GB+1TB。',         2, 1340, 1),
('华为 MatePad Pro 13.2',      5199.00, 5499.00, 90,  '/images/products/p7.svg',  'OLED 柔性屏，鸿蒙系统，天生会画。',            2, 720,  1),
('罗技 MX Master 3S',          699.00,  799.00,  260, '/images/products/p8.svg',  '静音点击，8K DPI，MagSpeed 滚轮。',            2, 3100, 1),
('海尔 501 升对开门冰箱',       3299.00, 3999.00, 60,  '/images/products/p9.svg',  '风冷无霜，DEO 净味，501L 大容量。',            3, 540,  1),
('美的 1.5 匹变频空调',         2399.00, 2799.00, 180, '/images/products/p10.svg', '自清洁，30 秒速冷，低噪运行。',                3, 1820, 1),
('戴森 V12 吸尘器',            3690.00, 3990.00, 70,  '/images/products/p11.svg', '激光探测灰尘，可视化计数，强劲吸力。',          3, 880,  1),
('小米电视 S Pro 75',          5999.00, 6499.00, 45,  '/images/products/p12.svg', '1152 分区 Mini LED，144Hz，4K。',              3, 360,  1),
('耐克 Pegasus 41 跑步鞋',      899.00,  999.00,  220, '/images/products/p13.svg', 'ReactX 泡棉，Air Zoom 气垫，专业缓震。',       4, 2400, 1),
('优衣库轻型羽绒夹克',          399.00,  499.00,  340, '/images/products/p14.svg', '90% 白鸭绒，轻量保暖，防泼水面料。',            4, 1560, 1),
('COACH Tabby 26 单肩包',      3999.00, 4500.00, 50,  '/images/products/p15.svg', '经典涂层帆布，皮革饰边，多种背法。',            4, 420,  1),
('兰蔻小黑瓶精华 50ml',        1080.00, 1280.00, 160, '/images/products/p16.svg', '二裂酵母精华，修护屏障，提亮肤色。',            5, 1980, 1),
('SK-II 神仙水 230ml',         1790.00, 1990.00, 90,  '/images/products/p17.svg', 'PITERA 精华，改善肤质，晶莹剔透。',             5, 1340, 1),
('阳澄湖大闸蟹 8 只装',         388.00,  488.00,  100, '/images/products/p18.svg', '原产地直发，鲜活满黄，顺丰冷链。',              6, 760,  1),
('三只松鼠每日坚果 750g',       99.00,   129.00,  500, '/images/products/p19.svg', '9 种坚果果干，每日一包，营养均衡。',            6, 5600, 1),
('《三体》全集典藏版',          99.00,   138.00,  300, '/images/products/p20.svg', '雨果奖获奖，中国科幻里程碑，全集三册。',        7, 2800, 1),
('迪卡侬速开帐篷',              299.00,  399.00,  130, '/images/products/p21.svg', '3 秒速开，防暴雨，3-4 人家庭适用。',            8, 910,  1);

-- 4. 订单表
CREATE TABLE bzh_order (
  id INT NOT NULL AUTO_INCREMENT,
  order_no VARCHAR(50) NOT NULL,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  address VARCHAR(255) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_order_no (order_no),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO bzh_order (order_no, user_id, total_amount, status, address) VALUES
('YS2026010001', 2, 8999.00, 'done',    '辽宁省大连市甘井子区软件园东路 1 号'),
('YS2026010002', 3, 1899.00, 'paid',    '辽宁省沈阳市和平区三好街 100 号'),
('YS2026010003', 4, 2399.00, 'shipped', '北京市海淀区中关村大街 27 号'),
('YS2026010004', 5, 99.00,   'done',    '上海市浦东新区张江高科技园区'),
('YS2026010005', 6, 388.00,  'pending', '广东省深圳市南山区科技园'),
('YS2026010006', 7, 1080.00, 'done',    '浙江省杭州市西湖区文三路 90 号'),
('YS2026010007', 8, 699.00,  'paid',    '江苏省南京市鼓楼区中山路 18 号'),
('YS2026010008', 2, 5999.00, 'shipped', '辽宁省大连市甘井子区软件园东路 1 号');

-- 5. 评论表
CREATE TABLE bzh_comment (
  id INT NOT NULL AUTO_INCREMENT,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  rating TINYINT NOT NULL DEFAULT 5,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO bzh_comment (product_id, user_id, content, rating) VALUES
(1, 2, '钛金属手感很好，拍照清晰，A18 Pro 性能强劲。', 5),
(1, 3, '屏幕显示细腻，续航比上一代强，充电稍慢。', 4),
(2, 4, '华为信号好，系统流畅，卫星通信有安全感。', 5),
(4, 5, '降噪效果惊艳，地铁上基本听不到外界声音。', 5),
(9, 6, '冰箱容量大，静音效果好，一级能效省电。', 5),
(13, 7, '跑鞋缓震不错，跑半马膝盖没以前累。', 4),
(18, 8, '大闸蟹新鲜，蟹黄满满，下次还回购。', 5),
(20, 2, '三体全集值得收藏，印刷质量不错。', 5);
```

> 完整可执行脚本见同目录 `bzh_database.sql`。

## 命名规范变更（2026-12-15 22:27）

> 按项目规则，库名与全部表名统一使用 bzh_ 前缀（旧库 yuan_shop、旧表 yuan_user / yuan_category / yuan_product / yuan_order / yuan_comment）。
> 下列 SQL 为本次迁移在本机实际执行语句，按执行顺序记录；新机器直接执行本文件最前面的完整 SQL 即可，无需执行本节。

```sql
-- 6. 新建 bzh_shop 库并整表迁移
CREATE DATABASE IF NOT EXISTS bzh_shop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

RENAME TABLE
  yuan_shop.yuan_user     TO bzh_shop.bzh_user,
  yuan_shop.yuan_category TO bzh_shop.bzh_category,
  yuan_shop.yuan_product  TO bzh_shop.bzh_product,
  yuan_shop.yuan_order    TO bzh_shop.bzh_order,
  yuan_shop.yuan_comment  TO bzh_shop.bzh_comment;

USE bzh_shop;

-- 7. 测试数据邮箱域名同步为新命名
UPDATE bzh_user SET email = REPLACE(email, 'yuanshop', 'bzhshop') WHERE email LIKE '%yuanshop%';

-- 8. 删除已迁移完成的旧空库
DROP DATABASE yuan_shop;
```

迁移后数据量：bzh_user 8 条、bzh_category 8 条、bzh_product 21 条、bzh_order 8 条、bzh_comment 8 条。
