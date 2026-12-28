# 2027 生日贺卡调用说明

从已登录用户的生日贺卡列表取同一条记录的 `user_id` 和 `id`，打开
`/card?type=birthday&uid=用户ID&id=贺卡记录ID&skin=default2027`。
仅凭用户 ID 无法调用贺卡详情。不要在 URL 中传生日。

开发环境省略两个 ID 时，调用 getBirthdayCard 获取本人贺卡列表第一页（10 条），优先使用 default2027，否则以首条真实记录预览。无记录时显示提示。

## 在 default2027.vue 中使用

组件会自动加载详情，模板直接使用 `{{ name }}` 和 `{{ date }}`。
在组件方法中用 `this.birthday` 读取 YYYY-MM-DD，用 `this.date` 读取 YYYY.MM.DD。
需要月日时用 `this.birthday.slice(5)`。异步加载前或生日无效时均为空字符串。
如需在生日就绪后启动动画，监听 `birthday` 并跳过空值，无需再次请求接口。

## 数据来源

- `src/service/author/birthday.js` 的 `getBirthdayDetail(id)` 请求 `GET /api/next2/birthday-event/my/item/{id}`，使用当前登录态。
- `loadData()` 读取 `res.data.data`，通过 `isCardOwnedBy(detail, uid)` 后才赋给 `this.data`。无归属字段时沿用 my 接口的账号范围，归属冲突时隐藏内容并提示。
- 生日读取当前登录账号资料：`getProfile()` 请求 `GET /api/cms/user/my/profile`，取返回的 `birthday` 并保留日期部分。账号资料生日不可用时回退到已校验的 `detail.birthday`。不要用发卡时间 `created_at`、皮肤年份或当前日期替代。
