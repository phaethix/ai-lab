# 微信封面比例

核对日期：2026-12-20。只记官方写明的比例。微信没有公布这些封面的像素尺寸。

宽高都写成「宽:高」。

## 视频号

来源：微信开放社区《[视频号分享图尺寸？](https://developers.weixin.qq.com/community/develop/doc/000ac0bdb54470be8b5c41de65bc00)》（2021-06-25）。答复人是社区技术运营专员-channels。这是社区答复，不是带版本号的接口文档。

| 用途 | 比例 |
|---|---|
| 视频画面 | 9:16 ～ 16:9 |
| 视频号封面（主页） | 6:7 |
| 分享到朋友圈的封面 | 3:4 或 4:3 |

原话：

1. 视频号里面的推荐比例 9:16～16:9
2. 视频号封面 6:7
3. 分享朋友圈封面 3:4 或 4:3

## 小程序分享卡片

这是另一套规格。会话里的卡片是 5:4，发到朋友圈是 1:1。

| 用途 | 比例 | 出处 |
|---|---|---|
| 转发给朋友 | 5:4 | [Page.onShareAppMessage](https://developers.weixin.qq.com/miniprogram/dev/reference/api/Page.html) 的 `imageUrl`：「显示图片长宽比是 5:4」。页面最后编辑于 2026-08-11 |
| App 分享小程序卡片 | 5:4，不超过 128KB | [iOS 分享与收藏](https://developers.weixin.qq.com/doc/oplatform/Mobile_App/Share_and_Favorites/iOS.html) 的 `WXMiniProgramObject.hdImageData`：「自定义图片建议长宽比是 5:4」 |
| 分享到朋友圈 | 1:1 | 同一页 `Page.onShareTimeline` 的 `imageUrl`：「显示图片长宽比是 1:1」 |

网页和视频类型的分享缩略图，同一份 iOS 文档只限制 `thumbData` 不超过 32KB，没有写比例。

## 四维空间已导出的图

| 文件 | 像素 | 比例 | 对应上面哪一条 |
|---|---|---|---|
| `guides/fourth-dimension/wechat-cover.png` | 2160×2880 | 3:4 | 分享朋友圈的竖版。主页封面的官方比例是 6:7 |
| `guides/fourth-dimension/wechat-share-card.png` | 2880×2160 | 4:3 | 分享朋友圈的横版 |
