# 别拉上来

七月十四，望归号沉在雾港外。名单上，十二个人。每根绳子，只能拉上来一个。有的不是人。

一款中式恐怖的海上搜救游戏。你有一盏灯、一口钟、一台绞盘和一根绳子。人是不是人，要你自己照、自己听、自己数。一夜大约六到九分钟。

## 开始游戏

用电脑或手机浏览器打开 `index.html` 就能玩，不用安装，也不用联网。需要支持 WebGL 2 的浏览器。

> 游戏里有突然的惊吓、雷光和巨响。建议戴耳机、关灯玩；怕闪光的话，先在主菜单把「闪光」改成「减弱」。

## 怎么玩

| | 电脑 | 手机 |
| --- | --- | --- |
| 照灯 | 移动鼠标（或方向键、WASD） | 手指在海面上拖 |
| 绞绳 | 按住空格 | 按住「绞」 |
| 敲钟 | `E`、右键，或点船边的钟 | 点「钟」 |
| 割绳 | 点击鼠标或 `X`，三刀才断 | 点「割」，三下才断 |
| 暂停 | `P` 或 `Esc` | 点右上角「歇」 |

- 先用灯找到人，再慢慢把绳子绞回来。浪顶上别硬绞，绳子会一股一股地绷断。
- 每一更会教你新的规矩，写在左边。鬼至少会露出一处破绽，有的藏得深。
- 人到了船边，你还有最后一次机会：拉上来，或者割断。
- 船上只有三盏灯。拉错一次，灭一盏。割错了人，也会有代价。
- 灯全灭了，可以从中途重来，不用从头开始。

天亮过一次以后，会打开「鬼月」：每只鬼只露一处破绽。「今夜潮」每天一局，所有人遇到的都一样。

## 源码与构建

`index.html` 是打包好的成品，代码、画面和声音全在里面。改过源码以后，在仓库根目录重新生成（只需要 Python 3，不用装别的）：

```sh
python3 src/build.py
```

如果用 GitHub Pages 从根目录发布，请把重新生成的 `index.html` 一起提交。

| 文件 | 内容 |
| --- | --- |
| `src/story.js` | 所有文字：人物、规矩、台词、电台、水鬼谱（有剧透） |
| `src/night.js` | 一夜的流程、判断、手感和结局 |
| `src/ink.js` | 木刻渲染器：明暗怎样变成刀痕，黑白红三色怎样套印 |
| `src/sea.js` `src/boat.js` `src/folk.js` | 海、雨、天；船、绞盘、绳索；水里的人 |
| `src/wraith.js` `src/plate.js` | 鬼、整幅版画、从水里看到的船 |
| `src/stage.js` | 镜头、灯、人和绳子怎样互相牵动 |
| `src/audio.js` | 所有声音，大部分由代码实时合成 |
| `src/ui.js` `src/book.js` `src/main.js` | 字幕与提示；名册、水鬼谱、结算；键鼠与触摸 |
| `src/people.js` `src/wright.js` | 生成的模型数据：手臂和衣袖、船上的器物 |
| `src/assets/` | 版画和贴图 |
| `tools/` | 生成模型数据的脚本，以及自动试玩脚本 `bot.js`（用法写在文件开头） |

旧版的 `src/game.js`、`src/scene.js`、`src/loading.*`、`src/gallery12.*`、`src/boat.webp`、`src/title.ttf` 和 `src/sets/` 里的图片还留在仓库里，新版没有用到；`src/sets/` 里的声音仍在使用。

## 素材与许可

- [Three.js](https://threejs.org/) r160，MIT，全文见 `src/license`。
- 手臂、手和衣袖改自 [MakeHuman](https://www.makehumancommunity.org/about/license.html)（CC0）。
- 海浪：[Luftrum, Oceanwavescrushing.ogg](https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，经剪辑、降调、滤波和循环处理。
- 割绳：[wjauch, Rope_cutting](https://freesound.org/people/wjauch/sounds/853124/)，CC0。
- 其余人声与鬼怪声音均为 CC0，逐条署名写在 `src/page.html` 的注释里，也随成品一起打包。
- 人物肖像、水鬼和结局版画由 AI 生成，再统一处理成同一套黑、白、朱红三色印版。
- 船、绞盘、马灯、铜钟和电台为本游戏建模，生成脚本见 `tools/boat.py`。
