# 星芒研究社官网维护

网站由 Astro 生成静态页面。日常修改内容只需更新 [src/data](../src/data) 中的资料。运行 `npm run dev` 在本机预览。正式输出位于 `dist/`，目录中不包含本文件、插画脚本和设计过程稿。

## 书库

[Binding.astro](../src/components/Binding.astro) 让所有研究使用同一套封面、书脊、封板、扉页和书芯。[library.css](../src/styles/library.css) 控制装帧和翻页。翻开后点击内页插图或标题查看论文详情，右下角进入全文或原文。再次点击封面或按 Esc 合上。

每篇论文共用一份 SVG 作为封面图、内页和详情页插图。[plates](plates) 按专题存放绘图函数，以论文 ID 为键。[collection.cjs](collection.cjs) 提供几何图元和动画，运行 `node design/figures.cjs` 可重新生成图稿。静帧保留完整的图意，动画演示一个变化。图中的示例点和曲线用于说明原理。

也可以在 [public/figures](../public/figures) 下直接放一份独立的 SVG，推荐画幅 240 × 150。文件名默认为论文 ID，另取文件名时在 [covers.json](../src/data/covers.json) 中填写不带扩展名的 `figure`。

- 默认状态用于浅色纸面。书封使用 `#cover` 标识。图中的 `prefers-color-scheme` 跟随页面设定的 `color-scheme`，在浅色书封上用深色线条，在暗色书封上用浅色线条。
- 书封悬停使用 `?hover#preview`，沿用封面配色。翻开书和阅读详情时使用 `?motion#play`，动画在图中自行循环。查询参数让浏览器能区分静帧和动画资源。使用系统减少动态效果时显示静帧。

## 视觉素材

- 研究星图的[银河](sky.cjs)由两条旋臂、细线与星尘绘成，运行 `node design/sky.cjs` 生成日间与夜间底图。各学科从首页选读中取一篇作为入口，没有入选作品时取该学科最新一篇。
- [专题图版](../src/scripts/sky/plates.ts)根据专题和论文数绘制。星点的位置只用于排版，增补论文时会自动重排。[文献关联](../src/data/sky.ts)通过 DOI 识别同一作品的不同版本，区分引用、被引及其他关系。连线只显示当前论文在图版内的关联，跨专题的论文列在下方。用 `#ising` 定位专题，`#ising/25156159` 定位具体论文。

- 首页由 [folio.cjs](folio.cjs) 绘制。脚本同时导出静态插画与 `folio-light.webp`，后者记录纸页透光率、底图的冷暖辉光和到银河中心线的距离。[星云着色器](../src/scripts/illustrations/nebula.frag) 使用这张图，只改变星云。缺少 WebGL 2 时保留原插画。
- 关于页的跨页星图由 [atlas.cjs](atlas.cjs) 绘制。[动画](../src/scripts/illustrations/atlas.ts) 沿用原图的曲面投影，在 `atlas-motion*` 底图上绘制左页曲线、跨页光迹和星点。修改书页弯曲或图案坐标时两处应同步更新。
- 两幅动图在离开视口、标签页隐藏或系统要求减少动态效果时暂停。仅更新动效素材可分别运行 `node design/folio.cjs --motion-only` 和 `node design/atlas.cjs --motion-only`。
- 加入页的星图、信封和火漆印由 [correspondence.cjs](correspondence.cjs) 绘制。火漆印用[研究社标志](astrmira-society-avatar-full.svg)生成浮雕，明暗两版共用印模。
- 运行 `npm run art` 重新生成整组插画，也可单独运行有关的脚本。仓库已包含生成后的资源，构建站点时不需要重画。
- 默认跟随浏览器的明暗偏好。用页眉按钮切换后，当前浏览器会记住选择 30 天，期间访问不续期。到期后自动恢复跟随系统。`?theme=light` 和 `?theme=dark` 只预览当前页面，不改写偏好。

## 字体

西文使用 Newsreader 和 Inter，中文使用 Noto Serif SC 与 Noto Sans SC 的本地字形子集。授权文件在 [public/assets/fonts](../public/assets/fonts)。新增汉字会由系统字体补充。如要更新子集，在本地准备 Python、`fonttools[woff]` 和对应的 Noto 可变字体文件，然后运行以下命令。

```sh
python design/fonts.py /path/to/NotoSansSC-VF.ttf /path/to/NotoSerifSC-VF.ttf
```

[字体脚本](fonts.py) 会保留原有字形，并从源码中补齐新增汉字。
