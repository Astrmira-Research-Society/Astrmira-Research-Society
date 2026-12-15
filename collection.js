// DataCite titles, author order and issued dates for the cited preprint versions.
// Chinese reading titles and both introductory texts are editorial summaries.
const society = {
  orcid: "https://orcid.org/0009-0003-3054-2054",
  fields: {
    physics: ["统计物理", "Statistical physics"],
    maths: ["数学", "Mathematics"],
    cs: ["理论计算机科学", "Theoretical computer science"]
  },
  papers: [
    {
      id: "25203424", plate: "paths", field: "physics", date: "2026-12-15",
      title: "Counting hidden velocities from a single trajectory",
      zh: ["从一条轨迹中", "估计", "隐藏速度", "的数量"],
      authors: ["Xu Cao", "Wenxuan Xiao"],
      summary: [
        "一条平稳的标量高斯轨迹，无论顺放还是倒放，统计规律都相同。只看一次运动记录，我们能否推断，描述它的平衡模型至少需要多少个像速度那样、在时间反演下变号的变量？",
        "A stationary scalar Gaussian trajectory has the same statistics when played backwards. From just one recording, can we tell how many hidden variables must behave like velocities, changing sign when time runs backwards?"
      ],
      method: [
        "作者比较每个观测时刻前后的位移增量，为这类变量的数量给出有限样本下的置信下界。相邻的观测窗口可以重叠，分析也无需预先知道系统的混合时间。",
        "The authors compare increments on either side of an observation to construct a lower confidence bound from a finite sample. The windows may overlap, and the test does not require a known mixing time."
      ]
    },
    {
      id: "25203293", plate: "window", field: "cs", date: "2026-12-15",
      title: "Forgetting Is Not Enough: The Complexity of Finite-Window Decisions in Hidden Markov Models",
      zh: ["隐马尔可夫模型中", "有限窗口", "决策的", "复杂性"],
      authors: ["Xu Cao", "Wenxuan Xiao"],
      summary: [
        "若要判断一个隐藏事件的概率是否超过给定阈值，需要记住多少次观测？一个系统很快就能忘记自己的初始状态，这是否意味着我们只需要查看最近一段记录？",
        "How much observation history must we keep to tell whether the probability of a hidden event exceeds a threshold? It is tempting to think that rapid loss of the initial state would allow a short window."
      ],
      method: [
        "研究固定隐马尔可夫模型，仅改变判定所用的有理数阈值。文中给出的构造表明，即便隐藏链在三个无观测步骤后完全忘记初始分布，判定有限窗口是否存在仍可能是不可判定问题。",
        "The model stays fixed while the rational decision threshold varies. In the constructions presented here, even a hidden chain that forgets its starting distribution after three unobserved steps can give rise to an undecidable window-existence problem."
      ]
    },
    {
      id: "25203347", plate: "time", field: "physics", date: "2026-12-15",
      title: "How many variables must change sign under time reversal?",
      zh: ["时间反演时，", "有多少变量", "必须变号？"],
      authors: ["Xu Cao", "Wenxuan Xiao"],
      summary: [
        "观测到的轨迹在时间反演下保持相同的统计规律。要让描述它的隐藏状态也具备这种对称性，需要多少个在反演时改变符号的坐标？",
        "If a recorded path looks statistically the same in both directions of time, what would it take to recover that symmetry in the hidden state? This study counts how many coordinates must reverse sign."
      ],
      method: [
        "作者用连续时间线性高斯模型重现等间隔的位置观测与速度方差，并比较精确平衡与允许观察者微弱辨认时间方向这两种条件下所需的坐标数。",
        "Continuous-time linear Gaussian models are fitted to equally spaced positions and a velocity variance. The paper compares exact equilibrium with a weaker condition allowing an observer a small advantage in telling time directions apart."
      ]
    },
    {
      id: "25203245", plate: "ranks", field: "maths", date: "2026-12-15",
      title: "Minimum Rank in Irreducible Matrix Semigroups",
      zh: ["不可约矩阵半群", "中的最小秩"],
      authors: ["Xu Cao", "Wenxuan Xiao"],
      summary: [
        "给定两个矩阵，如果允许按任意顺序反复相乘，如何确定所有可能乘积中最低的秩？研究关注生成整个矩阵代数且没有零乘积的情形。",
        "Given two matrices, what is the lowest rank of any product formed by multiplying them in any order? The study concerns generators of a full matrix algebra whose products never vanish."
      ],
      method: [
        "文中从两个四阶整数矩阵出发，证明在给定条件下，区分最小秩为一还是二是不可判定的，并将问题推广到其他正整数目标秩。",
        "For two four-by-four integer matrices under these conditions, the authors prove that deciding between minimum ranks one and two is undecidable. They extend the result to arbitrary positive target ranks."
      ]
    },
    {
      id: "25162256", plate: "graph", field: "maths", date: "2026-12-14",
      title: "Sharp LP Integrality Gaps for Euclidean Navigable Graphs",
      zh: ["欧氏可导航图的", "线性规划", "整数间隙"],
      authors: ["Xu Cao", "Wenxuan Xiao", "Wenrui Zhao"],
      summary: [
        "如果对每个出发点和目的地，总能沿一条边走到更靠近目的地的邻点，这张图就可以逐步导航。建成这样的网络需要多少条边？",
        "Imagine a network where every starting point has a neighbor closer to any chosen destination. How many edges do we need to make this step-by-step navigation possible?"
      ],
      method: [
        "将选边问题放宽为线性规划后，计算出的代价可能低于真正需要的边数。研究分析点数和空间维度共同增长时，这种低估在最坏情形下能达到多大。",
        "Allowing fractional edges in a linear program can underestimate the number actually needed. The authors study the largest possible gap as both dimension and the number of sites grow."
      ]
    },
    {
      id: "25156159", plate: "zeros", field: "physics", date: "2026-12-13",
      title: "Sharp susceptibility bounds for Lee–Yang zeros",
      zh: ["磁化率对", "李–杨零点的", "精确约束"],
      authors: ["Xu Cao", "Wenxuan Xiao"],
      summary: [
        "在有限的伊辛铁磁系统中，如果每个自旋的零场磁化率都有同一个上界，第一个李–杨零点能离原点多近？",
        "Consider a finite Ising ferromagnet with the same upper bound on each spin’s zero-field susceptibility. How close can its first Lee–Yang zero come to the origin?"
      ],
      method: [
        "论文在均匀外场下给出精确下确界，并比较约束单点最大磁化率与约束空间平均磁化率时，零点位置随系统规模变化的差异。",
        "The paper identifies the infimum in a uniform field and compares the scaling of the first zero under bounds on maximum susceptibility and on its spatial mean."
      ]
    }
  ],
  // The three example entries exercise different scripts and varying name lengths.
  members: [
    {id:"cao", name:"Xu Cao", interests:["计算几何、随机过程与数据系统","Computational geometry, stochastic processes and data systems"],
      bio:["公开研究涉及有限观测下的统计推断、可导航图的几何性质，以及向量检索中的量化与决策。","Published preprints explore statistical inference from limited observations, the geometry of navigable graphs, and the effect of quantization on vector search decisions."],
      motif:[24,0,13]},
    {id:"ito",name:"Mika Ito", sample:true, interests:["植物生态学与城市环境","Plant ecology and urban environments"],
      bio:["我在记录城市林地里植物的季节变化，想与熟悉历史地图和长期观测的同伴交换经验。","I trace seasonal change in urban woodlands and would like to compare notes with people working on historical maps and long-term observation."],
      motif:[18,29,8]},
    {id:"lin",name:"林乔",roman:"Qiao Lin",sample:true, interests:["语言学与口述史","Linguistics and oral history"],
      bio:["我在整理不同代际的方言录音，关注语言、迁徙与地方记忆的联系。欢迎交流音频标注方法。","I work with dialect recordings across generations, exploring the links between language, migration and local memory. I welcome conversations about audio annotation."],
      motif:[15,-15,18]},
    {id:"silva",name:"Clara da Silva",sample:true, interests:["建筑史、材料与修复","Architectural history, materials and conservation"],
      bio:["我关注材料如何记录一座建筑的变迁，正在学习结合实地测绘和档案资料重建建筑的使用历史。","I am interested in how materials register change, and in reading field surveys alongside archives to reconstruct the life of a building."],
      motif:[32,-32,11]}
  ]
};
