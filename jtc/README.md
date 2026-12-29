# 捷停车 Egern 模块

由 Loon/QX/Surge 版 `jtc.js` 转换。业务逻辑（签到 / 浏览找优惠 / 浏览车位优选 / 埋点上报）原样保留，只把平台层换成 Egern 的 `ctx` API（`ctx.http` / `ctx.storage` / `ctx.notify`）。

## 文件

- `jtc.yaml` — Egern 模块
- `jtc.js` — Egern 版脚本（抓包 + 定时 + 手动共用一份，靠有没有 `ctx.response` 区分）

## 安装

1. 在 Egern → 模块 → 添加，粘贴模块链接：`https://raw.githubusercontent.com/littker/egern-module/main/jtc/jtc.yaml`（脚本由模块自动拉取，不用手动加）。
2. 启用模块，并确保 MITM 已开启、CA 证书已信任。
3. 断开重连 VPN。
4. 用微信打开一次「捷停车」小程序，收到「登录态已保存 ✅」通知即抓包成功（有效期约 30 天，过期重新打开小程序即可刷新）。
5. 之后每天 **08:30** 自动执行并推送结果通知；想立刻测，去脚本页手动运行「捷停车-手动执行」。

## 可调项（jtc.yaml 的 env，schedule 和 generic 两处同步改）

| 变量 | 默认 | 说明 |
|---|---|---|
| `JTC_DO_BROWSE` | `true` | 浏览找优惠 + 浏览车位优选 |
| `JTC_VIDEO_MAX` | `0` | 看视频次数，0=关闭（原脚本标注有封号风险） |
| `JTC_ENABLE_REPORT` | `true` | 埋点上报 |
| `JTC_NOTIFY` | `true` | 结束通知 |
| `JTC_DEBUG_TASKS` | `false` | 打印任务明细 |

改执行时间：改 schedule 的 `cron`（如 `'0 9 * * *'` = 每天 09:00）。

## 说明

- 登录态存在 Egern 本地存储键 `jtc_data`（多账号 JSON 数组），不进模块文件。
- MITM 只加了抓包域名 `www.jslife.com.cn`；签到接口由脚本用 `ctx.http` 直连，不需要 MITM。
- 转换未在真机验证：抓包是否命中、签到接口在 Egern 网络下是否正常，要以手机上实际运行结果为准。
