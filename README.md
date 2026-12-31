# 芒种之前 · 都江堰灌区美术素材

玩家是当代都江堰灌区的一名女性水利调度员。从秋季分水、冬季派工到春季开闸，三幕共用同一位主角和一套水彩手绘界面。

**[下载整套素材 ZIP](https://github.com/yuxin907/mangzhong-winter/archive/refs/heads/art-kit.zip)**　·　**[下载人物立绘 ZIP](https://github.com/yuxin907/mangzhong-winter/raw/refs/heads/art-kit/downloads/Characters.zip)**　·　**[下载离线图册与交互样机](https://github.com/yuxin907/mangzhong-winter/raw/refs/heads/art-kit/downloads/Mangzhong.html)**

| 秋水之争 | 春水告急 |
| --- | --- |
| ![秋季分水](preview/01-autumn.jpg) | ![春季开闸](preview/04-flow.jpg) |

## 组员怎么用

- **先看效果**　下载上方的单文件离线图册，用浏览器打开，点「试用交互样机」。可以给两地分水、比较冬修方案、拖动木杆开闸，也可以在「情境试用」里处理订单和求水请求。
- **提取原图**　下载整套 ZIP 后解压，在 `art/` 中按类别取图。单独的人物包沿用 `art/cast/` 路径和文件名，适合替换旧版角色。
- **分工和接入**　用 [美术清单](美术清单.csv) 分工，查阅 [接入说明](接入说明.md)、[文件与尺寸索引](design/manifest.json) 和 [场景热点坐标](design/hotspots.json)。解压后打开 `美术图册.html` 可查看本地原图，打开 `index.html` 可直接试用样机。

## 角色

| 我 · 水利调度员 | 平原农户 | 丘陵农户 | 支渠农户 |
| :---: | :---: | :---: | :---: |
| <img src="art/cast/dispatcher.png" alt="女性水利调度员" width="170"> | <img src="art/cast/plain_smile.png" alt="平原农户" width="170"> | <img src="art/cast/hill_worry.png" alt="丘陵农户" width="170"> | <img src="art/cast/neighbor_plead.png" alt="支渠农户" width="170"> |

## 147 个独立素材

| 目录 | 文件数 | 内容 |
| --- | ---: | --- |
| [地图](art/maps/) | 4 | 秋、冬、春与开场长卷 |
| [局部场景](art/scene/) | 13 | 渠首、渠道、农田、水闸、工厂、调度室 |
| [人物立绘](art/cast/) | 12 | 透明背景角色和表情 |
| [道具](art/props/) | 16 | 水滴、批件、法典、工程道具 |
| [可操作图层](art/controls/) | 49 | 田块状态与蒙版、管件、木闸杆、闸板 |
| [界面](art/ui/) | 45 | 界面面板、按钮、图标、法典印章 |
| [特效](art/fx/) | 8 | 水流序列帧、光晕、涟漪与落叶 |

[全部画面预览](preview/) · [水情推演](design/水情推演.csv)

本分支是独立的美术交付包。交互样机用于检查画面与操作反馈，完整关卡和存档尚待接入。地图为玩法示意。原有第二幕工程仍在 [main 分支](https://github.com/yuxin907/mangzhong-winter/tree/main)。
