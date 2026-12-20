export const introductions = {
  adic: [
    '在 2 进整数中，两个集合相加，和集可以有满维数，测度却仍为零。改变其中一个集合的伸缩比例，这种现象在哪些方向上会出现？',
    'In the 2-adic integers, a sum of two sets can have full dimension and still have Haar measure zero. For which multipliers c does this happen to K + cK?',
  ],
  groups: [
    '两个自由群嵌入在哪些元素上取值相同？这些元素组成的子群叫作等化子。它可以有多大？能否判定其中有非单位元？这里也收录了关于共轭类和自相似群的研究。',
    'The elements on which two free-group embeddings agree form a subgroup called the equalizer. How large can its rank be? Can we decide whether it contains a nonidentity element? This collection also covers conjugacy classes and self-similar groups.',
  ],
  correspondence: [
    '把若干对词排成两行，每一步都在两行末尾接上同一对词。能让上下两行完全相同吗？从两对词增加到三对词，求解和计数的难度都随之改变。若允许两行无限延伸，还得考虑从哪里开始对齐。',
    'Choose a pair of words at each step and append one word to each of two rows. Can the rows ever match? Going from two pairs to three changes the cost of finding and counting matches. For rows extending infinitely in both directions, the choice of alignment matters too.',
  ],
  astro: [
    '两座星系的暗物质分布在中心相差很大，恒星的运动却能相似到什么程度？在脉冲星计时阵列中，哪些引力波背景图样很难分辨？这两项研究分别考察了样本数量与观测方向对分辨能力的影响。',
    'How different can two central dark matter profiles be while producing nearly indistinguishable stellar motions? Which patterns in a gravitational-wave sky can escape a pulsar timing array? These papers examine how sample size and observing geometry limit what we can infer.',
  ],
  motion: [
    '把一段粒子轨迹倒过来播放，有时统计规律完全相同。这里的研究从两端展开。一端追问哪些隐藏变量必须变号，另一端研究有限而嘈杂的记录究竟能辨出几个。',
    'A particle trajectory can look identical in either direction of time. Which hidden coordinates must nevertheless change sign, and how many can a finite, noisy recording reveal?',
  ],
  ising: [
    '把磁场延伸到复平面，配分函数的零点会留下相变的线索。这组论文从最近的零点出发，讨论方差和磁化率的界限，再沿着耦合变化追踪零点的运动。',
    'In a complex field the zeros of a partition function carry information about phase transitions. These studies connect the first zero with variance and susceptibility, then follow the motion of later zeros as the couplings change.',
  ],
  geometry: [
    '一个点能同时命中许多区域，一条边也能同时向许多目标靠近。点集与边集最少可以选到多小，取决于空间的维数和区域的几何形状。',
    'One point may hit many ranges. One edge may bring many destinations closer. How small a selection suffices depends on the geometry of the ranges and the dimension of the space.',
  ],
  fourier: [
    '限制频率之后，函数还能把能量集中在多窄的范围内？从圆周和环面到高维欧氏空间，这些工作考察极值函数、最佳常数和它们的渐近变化。',
    'With frequencies restricted, how sharply can a function concentrate? Moving from circles and tori to high-dimensional Euclidean spaces, these papers study extremizers and the limiting behavior of sharp constants.',
  ],
  orders: [
    '把排列分解为循环，或从数列中选出一段转向受限的子序列，都涉及同一个难点。许多不同的选择可能对应同一个结果。怎样计数，哪些极端情形可以实现？',
    'Different choices can give the same outcome. These studies examine how multiplicity affects permutation orders, subsequences, sums in finite groups and the behavior of threshold decisions.',
  ],
  recovery: [
    '当观测稀疏、读数有误差，或只能取得少数几个矩时，往往有不止一个模型符合记录。这里关心所有可能答案的范围，以及下一次观测最值得放在哪里。',
    'Sparse readings and a handful of moments can be consistent with many different models. These papers ask how wide the range of possible answers is and where an additional observation would help most.',
  ],
  logic: [
    '最近几次观测足够作出决定吗？从隐马尔可夫模型到矩阵乘积，研究者逐步收紧问题的条件，寻找算法仍能给出确定答案的边界。',
    'Do recent observations suffice for a decision? From hidden Markov models to matrix products, these works narrow the assumptions to locate the boundary of algorithmic decidability.',
  ],
  systems: [
    '检索系统既要少读数据，也要知道何时可以停止搜索。这里的研究从近邻图、共享读取到事务快照，跟踪一次查询怎样得到可以核验的答案。',
    'A retrieval system must know when it has read enough. From graph indexes and shared reads to transactional snapshots, these studies follow a query through to a verifiable answer.',
  ],
  regret: [
    '如果事先知道每个用户的偏好或每条边上的通量，就可以选出各自的最优方案。必须提前决定时，怎样让事后看来最大的损失尽量小？',
    'Knowing every preference or boundary flux would allow a different optimum in each case. When the choice must come first, how small can the worst shortfall be?',
  ],
  quant: [
    '压缩模型或向量之后，平均误差更小并不保证最靠前的几个候选保持原来的次序。这里把表示误差和最后一次检索、分类或选择联系起来。',
    'Compression can improve an average error measure while reversing a close decision. These papers connect changes in representation to rankings, retrieval and model outputs.',
  ],
  graphs: [
    '给拉丁矩形添一行，有多少种填法？把列和可填的符号分别放在二分图的两侧，每一种填法就对应一个完美匹配。图上的另一类计数问题是，一条不立即折返的路能走多远才会重访旧点？',
    'How many rows can extend a Latin rectangle? Put columns on one side of a bipartite graph and symbols on the other. Each valid row gives a perfect matching. A different counting question asks how long a walk that never immediately reverses an edge can avoid revisiting a vertex.',
  ],
} as const;
