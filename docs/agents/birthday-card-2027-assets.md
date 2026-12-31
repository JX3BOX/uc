# 2027 生日贺卡素材说明

正式 CDN 目录：`https://cdn.jx3box.com/design/card/birthday/2027/`

页面已统一使用 CDN 素材（`__cdn + "design/card/birthday/2027/"`），无需本地 `public` 副本。

## 已上传到 CDN 的素材

- 背景、音乐、提示图、鼠标指针、Logo、生日文字、结局文字素材：`bg.jpg`、`bgm.ogg`（iOS 回退需补充上传 `bgm.mp3`）、`birthday.png`、`happy.png`、`open-text.png`、`click-tip.png`、`choose-tip.png`、`cursor.png`、`jx3box_logo.svg`
- 星座 Logo：`logo/01_capricorn.png` ~ `logo/12_sagittarius.png`
- 结果牌：`result/01.jpg`、`result/01_a.jpg`（摩羯座）、`result/02.jpg`、`result/02_a.jpg`（水瓶座）、`result/card_b.jpg`、`result/uv.jpg`

## 仍缺失的结果牌素材

页面会按用户生日动态引用 `result/01.jpg` ~ `result/12.jpg` 和同编号 `_a.jpg`，目前 CDN 上只存在 01（摩羯座）和 02（水瓶座）。
以下 20 个文件缺失，需要补充上传到 CDN 同路径：

| 星座 | 编号 | 缺失文件 |
| --- | --- | --- |
| 双鱼座 | 03 | `result/03.jpg`、`result/03_a.jpg` |
| 白羊座 | 04 | `result/04.jpg`、`result/04_a.jpg` |
| 金牛座 | 05 | `result/05.jpg`、`result/05_a.jpg` |
| 双子座 | 06 | `result/06.jpg`、`result/06_a.jpg` |
| 巨蟹座 | 07 | `result/07.jpg`、`result/07_a.jpg` |
| 狮子座 | 08 | `result/08.jpg`、`result/08_a.jpg` |
| 处女座 | 09 | `result/09.jpg`、`result/09_a.jpg` |
| 天秤座 | 10 | `result/10.jpg`、`result/10_a.jpg` |
| 天蝎座 | 11 | `result/11.jpg`、`result/11_a.jpg` |
| 射手座 | 12 | `result/12.jpg`、`result/12_a.jpg` |

缺失期间：对应星座的结局文字与星座 Logo 正常显示，结果牌正面会自动回退为 `result/card_b.jpg`（不出现破图），并跳过金属/珠光蒙版层；补充上传后无需改代码即可生效。

> 注：页面生日与星座判定优先读取当前登录账号资料 `GET /api/cms/user/my/profile` 的 `birthday`，账号资料不可用时回退到贺卡详情 `detail.birthday`。

## 关于水波转场贴图

原项目 HTML 中内嵌的 `sweep` 水波转场缩略图（背景/提示/卡片/Logo）已按原实现内嵌进 `default2027.vue` 的 `SWEEP_TEX`，不依赖 CDN 额外文件。

## 本地开发预览说明

`npm run dev` 下无 `uid` / `id` 且接口返回 401/403 时，会使用本地示例数据（稻香村侠士 / `2000-05-20`）预览页面；可通过 `__preview_name`、`__preview_birthday` 临时切换预览数据。线上环境与带 `uid` / `id` 的访问严格使用真实接口及用户归属校验。

开发/预览环境额外支持隐藏参数 `__preview_date=YYYY-MM-DD`（月、日可不补零，如 `2027-1-2` 会自动规范为 `2027-01-02`）模拟当天日期，用于提前验证贺卡年份的生日解锁逻辑（例如 `&__preview_date=2027-01-01`）；生产构建会忽略该参数。

生日之前（系统日期早于贺卡年份对应的生日）锁定闪卡/结局阶段并显示“请侠士生日当天再来试试吧~”；生日当天及生日之后可正常进入闪卡/结局。线上及带 `uid` / `id` 访问时，若接口返回了非 `default2027` 的 `data.skin` 会按 `notFound` 拦截；仅本地开发无参预览允许借用旧记录预览 2027 贺卡。
