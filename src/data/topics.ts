export const fields = ['physics', 'maths', 'cs', 'astro', 'particle'] as const;
export type Field = (typeof fields)[number];

export const topics = {
  motion: {
    field: 'physics',
    title: 'Time reversal and hidden dynamics',
    introduction: 'A particle trajectory can look identical in either direction of time. Which hidden coordinates must nevertheless change sign, and how many can a finite, noisy recording reveal?',
  },
  ising: {
    field: 'physics',
    title: 'Ising models and complex zeros',
    introduction: 'In a complex field the zeros of a partition function carry information about phase transitions. These studies connect the first zero with variance and susceptibility, then follow the motion of later zeros as the couplings change.',
  },
  geometry: {
    field: 'maths',
    title: 'Geometric transversals and navigation',
    introduction: 'One point may hit many ranges. One edge may bring many destinations closer. How small a selection suffices depends on the geometry of the ranges and the dimension of the space.',
  },
  fourier: {
    field: 'maths',
    title: 'Fourier analysis and extrema',
    introduction: 'With frequencies restricted, how sharply can a function concentrate? Moving from circles and tori to high-dimensional Euclidean spaces, these papers study extremizers and the limiting behavior of sharp constants.',
  },
  orders: {
    field: 'maths',
    title: 'Permutations and additive combinatorics',
    introduction: 'Different choices can give the same outcome. These studies examine how multiplicity affects permutation orders, subsequences, sums in finite groups and the behavior of threshold decisions.',
  },
  recovery: {
    field: 'maths',
    title: 'Moments and optimal recovery',
    introduction: 'Sparse readings and a handful of moments can be consistent with many different models. These papers ask how wide the range of possible answers is and where an additional observation would help most.',
  },
  graphs: {
    field: 'maths',
    title: 'Graph theory and enumeration',
    introduction: 'How many rows can extend a Latin rectangle? Put columns on one side of a bipartite graph and symbols on the other. Each valid row gives a perfect matching. A different counting question asks how long a walk that never immediately reverses an edge can avoid revisiting a vertex.',
  },
  logic: {
    field: 'cs',
    title: 'Decidability and finite memory',
    introduction: 'Do recent observations suffice for a decision? From hidden Markov models to matrix products, these works narrow the assumptions to locate the boundary of algorithmic decidability.',
  },
  systems: {
    field: 'cs',
    title: 'Data systems and retrieval',
    introduction: 'A retrieval system must know when it has read enough. From graph indexes and shared reads to transactional snapshots, these studies follow a query through to a verifiable answer.',
  },
  regret: {
    field: 'cs',
    title: 'Minimax regret',
    introduction: 'Knowing every preference or boundary flux would allow a different optimum in each case. When the choice must come first, how small can the worst shortfall be?',
  },
  quant: {
    field: 'cs',
    title: 'Quantization and retrieval decisions',
    introduction: 'Compression can improve an average error measure while reversing a close decision. These papers connect changes in representation to rankings, retrieval and model outputs.',
  },
  astro: {
    field: 'astro',
    title: 'Observational limits in astrophysics',
    introduction: 'Which signals can escape a pulsar timing array? Can two distinct stellar interiors produce the same observable curves? These studies explore what astronomers can infer from spectra, orbital timing and the motions of stars.',
  },
  correspondence: {
    field: 'cs',
    title: 'Post correspondence',
    introduction: 'Choose a pair of words at each step and append one word to each of two rows. Can the rows ever match? Going from two pairs to three changes the cost of finding and counting matches. For rows extending infinitely in both directions, the choice of alignment matters too.',
  },
  groups: {
    field: 'maths',
    title: 'Group structure and decidability',
    introduction: 'The elements on which two free-group embeddings agree form a subgroup called the equalizer. How large can its rank be? Can we decide whether it contains a nonidentity element? This collection also covers conjugacy classes and self-similar groups.',
  },
  symbolic: {
    field: 'maths',
    title: 'Symbolic dynamics and coding',
    introduction: 'A bi-infinite sequence can have two readings that never agree on a word boundary. Which codes allow this? At the scale of a whole shift space, passing from a discrete shift to a continuous flow raises a related question. Which symmetries remember where one step ends and the next begins?',
  },
  adic: {
    field: 'maths',
    title: 'p-adic analysis and fractal geometry',
    introduction: 'In the 2-adic integers, a sum of two sets can have full dimension and still have Haar measure zero. For self-similar sets, which polynomials vanish on the whole set? How much energy can a redistribution of mass save near the critical exponent?',
  },
  rare: {
    field: 'physics',
    title: 'Disordered ferromagnets and rare zeros',
    introduction: 'Where do the first Lee–Yang zeros in a sample of a disordered ferromagnet come from? A rare local arrangement of bonds can put zeros below the bulk edge. A single vertex of high degree can generate a whole sequence of them.',
  },
  fk: {
    field: 'physics',
    title: 'Percolation and FK–Ising connectivity',
    introduction: 'How likely is a connection from the center of a box to its boundary? How many clusters span the box? For three specified sites, the pairwise connection probabilities constrain the chance that all three belong to one cluster.',
  },
  potts: {
    field: 'physics',
    title: 'Potts models and phase transitions',
    introduction: 'Can a magnet jump between two ordered states as it cools? In a Potts model on a random graph, even two different vertex weights can produce a second abrupt change in magnetization.',
  },
  probability: {
    field: 'maths',
    title: 'Probability and random processes',
    introduction: 'How long can a Gaussian process stay above a barrier? How often does a quadratic form in random signs fall below its mean? When the threshold itself comes from a sample, how many extreme events can a detector find?',
  },
  video: {
    field: 'cs',
    title: 'Video generation and evaluation',
    introduction: 'Two files can show the same picture at every instant and still lead a model to choose different videos. How does the choice depend on the moments sampled and the number of candidates?',
  },
  neutrinos: {
    field: 'particle',
    title: 'Neutrino beams and detector design',
    introduction: 'How much can an electron recoil in a near detector tell us about a neutrino beam at a distant detector? These measurements let us compare the value of recording an angle with the value of collecting more events.',
  },
} as const satisfies Record<string, { field: Field; title: string; introduction: string }>;

export type Topic = keyof typeof topics;
export const categories = Object.keys(topics) as Topic[];
