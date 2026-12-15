# 星芒学社 · Astrmira Research Society

这是一份可离线浏览的中英双语设计稿。在项目根目录双击 index.html 即可浏览，不依赖接口、框架或远程字体。文件需要保持当前相对位置。

## 页面与内容

- 首页 · #home　研究目录 · #research　成员名录 · #members　关于学社 · #about　加入学社 · #join
- 中文名「星芒学社」、文案与栏目由这版设计暂拟。英文名沿用项目名称。
- collection.js 收录 [Xu Cao 的 ORCID](https://orcid.org/0009-0003-3054-2054) 中的六条预印本，按 [DataCite](https://api.datacite.org/) 中对应版本的署名与日期展示。点击题名进入导读，页尾可前往原文。中英文导读及中文标题为编辑撰写，学科为浏览分类。作品归原作者，展示为成员的既有研究。
- 成员 Mika Ito、林乔、Clara da Silva 均为虚构排版样例，名录与详情已标注。示例成员不关联真实论文。Xu Cao 的研究兴趣概述根据公开成果整理。
- 加入页只在当前页面内存中起草文字。按复制会把短笺写入系统剪贴板。没有收件地址或提交接口。网页已标注不供搜索引擎索引，未发布。

## 视觉系统

- 字标、导航、正文、图注共用页面边距。内容区左栏用于标题或书目信息，右栏用于阅读，窄屏按阅读顺序排列。
- 页头和页脚沿用 Astrmira 的 A 形星轨标志。浅色页的 assets/astrmira-ink.png 取自黑色星弧字母标志，使用墨蓝 #193d56。暗色页的 assets/astrmira-silver.png 取自白色星轨 A 形标志，使用银白 #dae7f2。标签页图标按浏览器的明暗偏好选色。
- plates.js 绘制的几何纹样用于辨识文章和成员，均为装饰性图案，无研究数据含义。列表与详情共享纹样，系统要求减少动态时直接切换。
- 西文衬线字体 [Newsreader](https://fontsource.org/fonts/newsreader)，无衬线字体 [Inter](https://fontsource.org/fonts/inter)，中文为 [Noto Serif SC 与 Noto Sans SC](https://github.com/notofonts/noto-cjk) 的本地字形子集。授权随字体放在 assets/fonts。新增中文超出子集时使用系统后备字体。
- [主题切换](../theme.js) 默认跟随系统。页首的月亮或太阳可以手动切换，浏览器允许本地存储时会记住选择。可用 `?lang=en&theme=dark` 直接预览英文暗色版，或用 `?theme=light` 预览中文浅色版。
- 首页的书由 [folio.cjs](folio.cjs) 绘制。浅色图为 assets/folio.webp，暗色图为 assets/folio-night.webp，两者都导出带 -small 后缀的小尺寸副本。assets/mira.svg 绘制较亮的星芒，与书页共用 1774 × 887 的坐标系和同一裁切位置。

### 修改首页书页

在项目根目录使用 Node.js 24 和 sharp 0.35.6 可重新导出。首次准备绘制环境时运行 `npm install --prefix design --no-save --no-package-lock sharp@0.35.6`，之后运行 `node design/folio.cjs`。浏览网站无需安装依赖。

- `pages` 记录每张纸经过各横坐标时的高度，`pairs` 在部分纸页之间增加一张与两边曲率相关的薄页。修改起伏时，保持每组高度按页序递增。导出时脚本检查页边和相邻纸面的间距。
- `fly` 描述后方翻起的薄页，`finish` 调整切边、暗部和反光。修改书页曲线时，同步检查 assets/mira.svg 中的星位。
- 暗色版沿用浅色版的书页轮廓。整道银河共用一条独立的弧线 `galacticPlane`。`nightSky` 控制宽度和亮心位置，`nightPixel` 按页边与纸面的透光差异绘制星云。外围的星光由 `distantStars` 和 `featureStars` 控制。修改后运行同一条导出命令即可。
- 旧版书页和书桌底图已停用。

### 关于页 · 跨页星图

[atlas.cjs](atlas.cjs) 在平面上用坐标绘制刻度、曲线和星图，随后按书页弧长投影到摊开的书上，计算纸纹、投影和中缝的线装细节。左页图形和右页星群均为装饰插画，星位不对应观测数据。

使用和首页相同的 Node.js 环境，在项目根目录运行 `node design/atlas.cjs` 即可导出 assets/atlas.webp、assets/atlas-night.webp 及对应的小屏和高像素密度副本。明暗两版共用线稿，分别计算纸张、油墨与金线。带 -compact 的小屏版减少了曲线数量，并加粗线条。society.css 中的 .atlas 控制选图与裁切。
