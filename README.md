# egern-module

姚先生的 Egern 模块仓库。Egern 直接兼容 Surge `.sgmodule`，Loon 插件机械转换为 sgmodule，Quantumult X 脚本套适配层转换为原生模块。每个模块一个文件夹，模块链接为 raw 地址，Egern → 模块 → 添加粘贴即可。

## 自制模块

| 模块 | 说明 |
|---|---|
| [jtc/](jtc/) | 捷停车签到（抓包 + 每日 08:30 定时） |
| [eastmoney/](eastmoney/) | 东方财富去广告 |

## Egern 模块转换源网站 — 原 Loon 插件

以下三个网站为 Loon 插件来源，转换后的 sgmodule 分别存放在对应目录，原作者见各模块头部：

| 源网站 | 作者 | 转换目录 | 同步 |
|---|---|---|---|
| [xingjiu29.github.io/XinG9](https://xingjiu29.github.io/XinG9/)（[GitHub](https://github.com/xingjiu29/XinG9)） | 杏九 | [xing9/](xing9/)（35 个） | 每周自动同步 |
| [xiang-0925.github.io/Loon-Plugins](https://xiang-0925.github.io/Loon-Plugins/)（[GitHub](https://github.com/xiang-0925/Loon-Plugins)） | xiang-0925 | [xiang/](xiang/)（20 个） | 每周自动同步 |
| [github.com/devchristian1337/loon-plugins](https://github.com/devchristian1337/loon-plugins) | devchristian1337 | [devchristian/](devchristian/)（6 个） | 一次性转换，不自动同步 |

## Egern 模块转换源 — 原 Quantumult X 脚本

| 源网站 | 作者 | 转换目录 | 同步 |
|---|---|---|---|
| [zenmofeishi.github.io/Qx](https://zenmofeishi.github.io/Qx/)（[GitHub](https://github.com/ZenmoFeiShi/Qx)） | ZenmoFeiShi | [zenmofeishi/](zenmofeishi/)（62 个） | 每周自动同步 |

转换脚本在各目录的 `_tools/` 下，生成文件勿手改；各目录 README 有全部模块链接索引。模块内容版权归原作者，本仓库只做格式转换供自用。
