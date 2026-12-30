# 东方财富去广告 Egern 模块

2026-12-30 从旧仓库 `littker/egern-modules` 整体迁移至此，内容不变。旧链接已删除，请改用下面新链接。

## 文件

- `eastmoney.yaml` — 完整模块：广告下发域拦截（`emdcadvertise` + `emdcadvertisepj`）+ 广告素材图 `swdlcdn.eastmoney.com/app/adimg/` 路径拦截（需 MITM `swdlcdn.eastmoney.com`）+ 埋点上报拦截
- `eastmoney-ad.yaml` — 无 MITM 规则集版：只有域级 REJECT，装完即用；与完整模块二选一，不要叠加
- `东财-普查结论.md` — 公开源普查记录（来源与取舍）

## 安装（二选一）

### A. 完整模块（推荐，素材图也拦）

Egern → 模块 → 添加，粘贴：

```
https://raw.githubusercontent.com/littker/egern-module/main/eastmoney/eastmoney.yaml
```

启用后断开重连 VPN，杀掉东方财富重开；横幅还在先在东财设置里清缓存再重开（2026-12-30 真机验证：清缓存后首页横幅消失、无空位）。

### B. 规则集（无 MITM）

主配置 `rules:` 里引用：

```yaml
rules:
  - rule_set:
      match: "https://raw.githubusercontent.com/littker/egern-module/main/eastmoney/eastmoney-ad.yaml"
      policy: REJECT
      update_interval: 86400
```

## 说明

- 只拦广告下发与埋点上报，不碰 `eastmoney.com` 主域（行情/交易/基金/股吧）。
- `js4.eastmoney.com` 名字像静态 JS CDN，出现白屏/H5 异常先注释那一条。
- 以后再冒新横幅：先清缓存排除残留，还在说明下发端点又换了，截图反馈再查。
