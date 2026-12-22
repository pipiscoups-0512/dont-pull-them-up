# 别拉上来 · 百鬼夜渡

海上有 12 个人等你救援。可电台里，传来了第 13 个人的求救声。

一款中式恐怖海上搜救游戏。绞盘会自动收线，你只有一个决定，什么时候切绳？

## 开始游戏

用支持 WebGL 的浏览器打开 `index.html` 即可离线游玩。若仓库已启用 GitHub Pages，也可以直接打开站点游玩，无需登录。

游戏含突然出现的恐怖画面和音效。建议先调低音量。

## 搜救手册

每局收线 18 次。普通模式至少救回 10 人即可返航，错过 3 人或让鬼上船则任务失败。暴风夜需要全员生还。

- **正常落水者**　等人爬上船。双人同圈时，注意第二个人的动作。
- **身后有鬼**　等绿色「已上船」亮起，在 0.58 秒内切绳。
- **变脸或鬼手**　看见异变就立即切绳。

按空格键或点击「切断绳索」操作。按 P、Esc 或右上角暂停按钮可暂停游戏。

## 源码与构建

仓库根目录的 `index.html` 内嵌了游戏代码、画面和声音。修改源码后，在仓库根目录使用 Python 3 重新生成它。

```sh
python3 src/build.py
```

- `src/game.js` 包含事件安排、计时、切绳与结算逻辑。
- `src/scene.js` 负责海面、人物、鬼怪和追击动作。
- `src/audio.js` 管理环境音、配乐与鬼怪音效。
- `src/gallery12.js` 控制百鬼图鉴。
- `src/page.html`、`src/style.css` 和 `src/gallery12.css` 定义界面。
- `src/sets/` 及 `src/` 下的音频、字体和图像文件供构建脚本使用。

如用 GitHub Pages 从根目录发布，更新时请一并提交重新生成的 `index.html`。

## 素材说明

Three.js 与字体的许可文本分别保留在 `src/license` 和 `src/fontlicense`。游戏使用了 MakeHuman 资源、[Luftrum 的海浪录音](https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg)（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，经剪辑、降调、滤波和循环处理）及 [wjauch 的割绳录音](https://freesound.org/people/wjauch/sounds/853124/)（CC0）。更多声音素材的署名见 `src/page.html` 和打包后的 `index.html`。
