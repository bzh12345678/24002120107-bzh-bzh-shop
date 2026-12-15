# 接口文档 - 优选商城 Yuan Shop

姓名：bzh | 学号：24002120107 | 后端：Node.js + Express | 端口：107
统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功，非 0 失败，401 未登录，403 无权限。
鉴权：需登录接口在请求头携带 `Authorization: Bearer <token>`。

---

## 一、前台公开接口

### 1. 商品列表（分页 + 分类筛选 + 排序）
- 路径：`GET /api/product/list`
- 请求参数：`page`(默认1)、`size`(默认12)、`category_id`(可选)、`sort`(可选：sales/price_asc/price_desc/newest)
- 示例：`GET /api/product/list?page=1&size=12&category_id=1&sort=sales`
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 21, "page": 1, "size": 12, "list": [
  { "id": 1, "name": "Apple iPhone 16 Pro", "price": "8999.00", "original_price": "9999.00", "stock": 120, "image": "/images/products/p1.svg", "description": "...", "category_id": 1, "category_name": "手机数码", "sales": 3580, "status": 1 }
]}}
```

### 2. 商品详情
- 路径：`GET /api/product/detail`
- 请求参数：`id`
- 示例：`GET /api/product/detail?id=1`
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "id": 1, "name": "Apple iPhone 16 Pro", "price": "8999.00", "original_price": "9999.00", "stock": 120, "image": "/images/products/p1.svg", "images": "...", "description": "A18 Pro 芯片...", "category_id": 1, "category_name": "手机数码", "sales": 3580, "status": 1 } }
```

### 3. 商品搜索
- 路径：`GET /api/product/search`
- 请求参数：`kw`、`page`、`size`
- 示例：`GET /api/product/search?kw=手机&page=1&size=12`
- 响应示例：同商品列表（含 `kw` 字段）

### 4. 分类列表
- 路径：`GET /api/category/list`
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "name": "手机数码", "icon": "/images/category/c1.svg", "sort": 1, "product_count": 4 } ] }
```

### 5. 评论列表
- 路径：`GET /api/comment/list`
- 请求参数：`product_id`
- 示例：`GET /api/comment/list?product_id=1`
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "product_id": 1, "user_id": 2, "content": "钛金属手感很好", "rating": 5, "nickname": "白泽", "avatar": "/images/avatar/bzh.svg", "created_at": "2026-12-15 10:05:03" } ] }
```

### 6. 用户注册
- 路径：`POST /api/user/register`
- 请求体：`{ "username": "test01", "password": "123456", "nickname": "测试", "phone": "13800000000", "email": "t@t.com" }`
- 响应示例：`{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "test01" } }`

### 7. 用户登录
- 路径：`POST /api/user/login`
- 请求体：`{ "username": "admin", "password": "123456" }`
- 响应示例：
```json
{ "code": 0, "msg": "登录成功", "data": { "token": "eyJhbGci...", "user": { "id": 1, "username": "admin", "nickname": "系统管理员", "avatar": "...", "role": "admin" } } }
```

### 8. AI 智能客服
- 路径：`POST /api/ai/chat`
- 请求体：`{ "message": "物流多久到？" }`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "reply": "亲，下单后 24 小时内发货...", "mode": "smart" } }`
- 说明：配置 `AI_API_KEY`/`AI_BASE_URL` 后真实调用大模型，未配置时使用内置智能回复。

---

## 二、前台需登录接口（请求头携带 token）

### 9. 获取当前用户信息
- 路径：`GET /api/user/info` | 需登录
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "id": 2, "username": "bzh", "nickname": "白泽", "phone": "...", "email": "...", "role": "user", "created_at": "..." } }`

### 10. 添加评论
- 路径：`POST /api/comment/add` | 需登录
- 请求体：`{ "product_id": 1, "content": "好评", "rating": 5 }`
- 响应示例：`{ "code": 0, "msg": "评论成功", "data": null }`

### 11. 创建订单
- 路径：`POST /api/order/create` | 需登录
- 请求体：`{ "product_id": 1, "quantity": 1, "address": "大连市..." }`
- 响应示例：`{ "code": 0, "msg": "下单成功", "data": { "order_no": "YS...", "total_amount": "8999.00" } }`

### 12. 我的订单
- 路径：`GET /api/order/list` | 需登录
- 请求参数：`page`、`size`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "total": 2, "list": [ { "id": 1, "order_no": "YS2026010001", "total_amount": "8999.00", "status": "done", "address": "...", "created_at": "..." } ] } }`

---

## 三、后台管理接口（需登录 + 管理员角色）

> 所有 `/api/admin/*` 接口均需 `Authorization` token 且用户 role=admin，否则返回 401/403。

### 13. 商品列表（搜索 + 分页）
- `GET /api/admin/product/list?page=1&size=10&kw=手机`
- 响应：`{ total, list:[{...商品含 category_name}], page, size }`

### 14. 新增商品
- `POST /api/admin/product/add`
- 请求体：`{ "name": "新商品", "price": 99, "original_price": 199, "stock": 100, "image": "...", "description": "...", "category_id": 1, "sales": 0, "status": 1 }`
- 响应：`{ "code": 0, "msg": "新增成功", "data": { "id": 22 } }`

### 15. 修改商品
- `PUT /api/admin/product/update`
- 请求体：同新增，含 `id`
- 响应：`{ "code": 0, "msg": "修改成功", "data": null }`

### 16. 删除商品
- `DELETE /api/admin/product/delete`
- 请求体：`{ "id": 22 }`
- 响应：`{ "code": 0, "msg": "删除成功", "data": null }`

### 17-20. 分类管理
- `GET /api/admin/category/list` → `{ list:[{id,name,icon,sort,product_count}] }`
- `POST /api/admin/category/add` → `{ name, icon, sort }`
- `PUT /api/admin/category/update` → `{ id, name, icon, sort }`
- `DELETE /api/admin/category/delete` → `{ id }`

### 21-24. 用户管理
- `GET /api/admin/user/list?page=1&size=10&kw=` → 分页用户列表（不含密码）
- `POST /api/admin/user/add` → `{ username, password, nickname, phone, email, role }`
- `PUT /api/admin/user/update` → 同上含 `id`（password 留空不改密码）
- `DELETE /api/admin/user/delete` → `{ id }`（不能删除当前登录账号）

### 25-26. 评论管理
- `GET /api/admin/comment/list?page=1&size=10` → 分页评论列表（含用户昵称、商品名）
- `DELETE /api/admin/comment/delete` → `{ id }`

### 27. 仪表盘统计
- `GET /api/admin/stat/overview`
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": {
  "user_count": 8, "product_count": 21, "order_count": 8, "comment_count": 8,
  "category_sales": [ { "name": "手机数码", "value": "11560" } ],
  "order_trend": [ { "date": "12-09", "count": 0 } ],
  "order_status": [ { "status": "done", "value": 3 } ]
}}
```

---

## 修改记录
- 2026-12-15：创建全部接口（前台 12 个 + 后台 15 个），统一响应格式，完成联调测试。
- 2026-12-15 22:27：接口路径与 HTTP 方法未变；按命名规范统一改为 bzh_ 前缀——控制器导出函数（bzh_list / bzh_detail / bzh_search / bzh_login / bzh_statOverview 等）、鉴权中间件（bzh_auth / bzh_admin）、响应工具（bzh_success / bzh_fail）与数据库表名（bzh_user / bzh_category / bzh_product / bzh_order / bzh_comment）同步改名，响应格式仍为 { "code": 0, "msg": "ok", "data": {...} }。
