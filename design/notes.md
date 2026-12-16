# 星芒学社官网维护

网站由 Astro 生成静态页面。日常修改内容只需更新 [src/data](../src/data) 中的资料。运行 `npm run dev` 在本机预览。正式输出位于 `dist/`，目录中不包含本文件、插画脚本和设计过程稿。

## 书库

[Binding.astro](../src/components/Binding.astro) 让所有研究使用同一套封面、书脊、封板、扉页和书芯。[library.css](../src/styles/library.css) 控制装帧和翻页。打开一本书后可以点击内页左上角的导读，或从右上角访问原文。再次点击或按 Esc 合上。

每篇研究只需一份原理示意图。现有六份由 [figures.cjs](figures.cjs) 绘制，运行 `node design/figures.cjs` 可重新生成。图示帮助说明概念，文库记录中保留预印本原始题名、版本 DOI 和完整署名。

若添加独立的插图，在 [public/figures](../public/figures) 下放置自有的 SVG 文件，推荐画幅 240 × 150。在研究资料中填写不带扩展名的 `figure`，省略时使用通用图。也可以直接使用不含动画的 SVG。

- 默认状态用于浅色纸面。书封使用 `#cover` 标识。图中的 `prefers-color-scheme` 跟随页面设定的 `color-scheme`，在浅色书封上用深色线条，在暗色书封上用浅色线条。
- 书封悬停使用 `?hover#preview`，沿用封面配色。翻开书和阅读详情时使用 `?motion#play`，动画在图中自行循环。查询参数让浏览器能区分静帧和动画资源。使用系统减少动态效果时显示静帧。
- 研究资料的 `brief` 是内页短导读，`question` 和 `findings` 构成独立的研究页面。上传前请核对原文和图示的适用范围。

## 视觉素材

- 研究星图的[底纹](sky.cjs)由坐标噪声和细小光点绘成，运行 `node design/sky.cjs` 可生成日间与夜间两版。专题和论文由 [StarChart.astro](../src/components/StarChart.astro) 单独绘制。图上的距离只用于排版，[连线](../src/data/sky.ts)依据论文记录的关联 DOI 生成，同一对论文只连一次。

- 首页由 [folio.cjs](folio.cjs) 绘制。脚本同时导出静态插画与 `folio-light.webp`，后者记录纸页透光率、底图的冷暖辉光和到银河中心线的距离。[星云着色器](../src/scripts/illustrations/nebula.frag) 使用这张图，只改变星云。缺少 WebGL 2 时保留原插画。
- 关于页的跨页星图由 [atlas.cjs](atlas.cjs) 绘制。[动画](../src/scripts/illustrations/atlas.ts) 沿用原图的曲面投影，在 `atlas-motion*` 底图上绘制左页曲线、跨页光迹和星点。修改书页弯曲或图案坐标时两处应同步更新。
- 两幅动图在离开视口、标签页隐藏或系统要求减少动态效果时暂停。仅更新动效素材可分别运行 `node design/folio.cjs --motion-only` 和 `node design/atlas.cjs --motion-only`。
- 加入页的星图、信封和火漆印由 [correspondence.cjs](correspondence.cjs) 绘制。火漆印用[学社标志](astrmira-society-avatar-full.svg)生成浮雕，明暗两版共用印模。
- 运行 `npm run art` 重新生成整组插画，也可单独运行有关的脚本。仓库已包含生成后的资源，构建站点时不需要重画。
- 默认跟随浏览器的明暗偏好。用页眉按钮切换后，当前浏览器会记住选择 30 天，期间访问不续期。到期后自动恢复跟随系统。`?theme=light` 和 `?theme=dark` 只预览当前页面，不改写偏好。

## 字体

西文使用 Newsreader 和 Inter，中文使用 Noto Serif SC 与 Noto Sans SC 的本地字形子集。授权文件在 [public/assets/fonts](../public/assets/fonts)。新增汉字会由系统字体补充。如要更新子集，在本地准备 Python、`fonttools[woff]` 和对应的 Noto 可变字体文件，然后运行以下命令。

```sh
python design/fonts.py /path/to/NotoSansSC-VF.ttf /path/to/NotoSerifSC-VF.ttf
```

[字体脚本](fonts.py) 会保留原有字形，并从源码中补齐新增汉字。
