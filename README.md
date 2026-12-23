# 别拉上来

七月十四，望归号沉在雾港外。名单上，十二个人。每根绳子，只能拉上来一个。有的不是人。

一款中式恐怖的海上搜救游戏。你有一盏灯、一口钟、一台绞盘和一根绳子。人是不是人，要你自己照、自己听、自己数。一夜大约十分钟。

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

- 一夜十二根绳子，至少要六个人摇橹，船才回得了岸。谁是人、谁是鬼，次序每一局都不一样。
- 用灯找到喊话的人，把绳子绞回来。拉近了看清楚：是活人就拉上船，是鬼就割断绳子。
- 每一更开始时，会告诉你活人该是什么样。左边只留下这几样的名字，指一下能再看一遍；看没看出不对，由你自己判断，游戏不会替你说。有一样不对就是鬼，不用样样都查。
- 有浪的时候，下方会画出正在过来的浪。红的浪头过船时松手，写着「能绞」的时候再绞；硬绞的话，绳子会一股一股地绷断，三股断光，人就没了。
- 画面上方偏右吊着一碗香，水里的人只撑得过这一炷香。烧完了，活人会沉下去，鬼会自己爬过来。
- 人到了船边，按住不放就能拉上来。松手，他会滑回去。这是最后一次反悔的机会。
- 船上只有三盏灯。拉错一个鬼，灭一盏，它还会把一个已经救上来的人拖下水，做它的替身（第一次玩，头一回只灭灯）。
- 每根绳子收完，都会告诉你他是人是鬼，破绽在哪里。
- 灯全灭了，或者救的人不够，可以从中途重来。
- 每一夜都从头算：今晚船上有几个人，最后就有几双手，不够六双，拉不动你。名册另外记着历来救过的人，十二个都记满以后，今晚又救够了六个，结局才不一样。

一夜分五更，一更是两个钟头：一更是晚上七点，四更是凌晨一点。前四更每更三个人，越往后，鬼学得越像。守过四更，天就亮了。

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
| `src/sea.js` `src/boat.js` `src/joss.js` `src/folk.js` | 海、雨、天；船、绞盘、绳索；头顶那炷香；水里的人 |
| `src/wraith.js` `src/plate.js` | 鬼、整幅版画、从水里看到的船 |
| `src/stage.js` | 镜头、灯、人和绳子怎样互相牵动 |
| `src/audio.js` | 所有声音，大部分由代码实时合成。没有配音，只有哨声、喘气、敲击和低语。绞绳的时候没有配乐，好让人听清水里的动静；童谣、锣和唢呐只在菜单、故事、更与更之间和结局里响起。鬼每次现身都等着那一声响，声音和画面同时到 |
| `src/ui.js` `src/book.js` `src/main.js` | 字幕与提示；名册、水鬼谱、结算；键鼠与触摸 |
| `src/people.js` `src/wright.js` | 生成的模型数据：手臂和衣袖、船上的器物 |
| `src/assets/` | 版画、贴图和配乐 |
| `tools/` | 生成模型数据的脚本，以及自动试玩脚本 `bot.js`（用法写在文件开头） |

旧版的 `src/game.js`、`src/scene.js`、`src/loading.*`、`src/gallery12.*`、`src/boat.webp`、`src/title.ttf` 和 `src/sets/` 里的图片还留在仓库里，新版没有用到；`src/sets/` 里的声音仍在使用，`src/score.mp3` 重新压缩成了 `src/assets/air.mp3`。

## 一起改

大家都在 `pipiscoups-0512/dont-pull-them-up` 这一个仓库里改。`main` 就是[线上能玩的那一版](https://pipiscoups-0512.github.io/dont-pull-them-up/)，合并进去，网页马上跟着更新，所以不直接往 `main` 推。

1. 每件事开一个新分支：

   ```sh
   git switch main && git pull
   git switch -c 这次要做的事
   ```

2. 改 `src/` 里的源码，用 `python3 src/build.py` 重新生成，打开 `index.html` 试玩。
3. 改好了，把源码和 `index.html` 一起提交，推上去：

   ```sh
   git add -A && git commit -m "改了什么"
   git push -u origin HEAD
   ```

4. 在 GitHub 上开合并请求，让另一个人玩一遍，没问题再合并。

几个约定：

- `index.html` 是生成的，不要手改。每提交一次，仓库就大一截（约 11 MB），所以等改好了再提交它。
- 两个人都改过的话，`index.html` 会冲突，不用手工去合。先把 `main` 合进自己的分支，重新生成，再提交：

  ```sh
  git fetch && git merge origin/main
  python3 src/build.py
  git add -A && git commit --no-edit
  ```

  如果源码也冲突了，先改好源码，再重新生成。
- 尽量按文件分工，少改同一个文件：文字和剧情在 `src/story.js`，流程和手感在 `src/night.js`，声音在 `src/audio.js`，版式在 `src/style.css`。

## 素材与许可

- [Three.js](https://threejs.org/) r160，MIT，全文见 `src/license`。
- 手臂、手和衣袖改自 [MakeHuman](https://www.makehumancommunity.org/about/license.html)（CC0）。
- 海浪：[Luftrum, Oceanwavescrushing.ogg](https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，经剪辑、降调、滤波和循环处理。
- 割绳：[wjauch, Rope_cutting](https://freesound.org/people/wjauch/sounds/853124/)，CC0。
- 其余鬼怪声音均为 CC0，逐条署名写在 `src/page.html` 的注释里，也随成品一起打包。
- 配乐（`night`、`far`、`dawn`）和三声锣（`gong1`–`gong3`）用 Suno V6 为本游戏生成，再剪辑、降速、滤波和加混响。童谣的词是为本游戏写的。如果要商用，请先确认生成时所用平台的授权条款。
- 人物肖像、水鬼、故事页和结局版画由 AI 生成，再统一处理成同一套黑、白、朱红三色印版。
- 船、绞盘、马灯、铜钟和电台为本游戏建模，生成脚本见 `tools/boat.py`。
