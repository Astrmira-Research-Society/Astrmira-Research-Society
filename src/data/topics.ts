import records from './records.json';
import { text, type Language } from './site';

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
    introduction: 'How many cycles can a random permutation have when some positions are forbidden? These studies examine cycle counts, permutation orders, subsequences, sums in finite groups and the behavior of threshold decisions.',
  },
  recovery: {
    field: 'maths',
    title: 'Moments and optimal recovery',
    introduction: 'Sparse readings and a handful of moments can be consistent with many different models. These papers ask how wide the range of possible answers is and where an additional observation would help most.',
  },
  graphs: {
    field: 'maths',
    title: 'Graph theory and enumeration',
    introduction: 'A valid row extending a Latin rectangle corresponds to a perfect matching. Other counting problems ask how a turn in a snake poset changes its lattice counts, or how many edges of a Paley graph a cut can cross.',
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
    title: 'Minimax regret and sequential decisions',
    introduction: 'How small can the worst shortfall be when a choice comes before the loss is known? In online learning, a derivative and a loss value reveal different features of the same curve. When the state of the world changes, the last observation can also tell us when to look again.',
  },
  quant: {
    field: 'cs',
    title: 'Quantization and retrieval decisions',
    introduction: 'Compression can improve an average error measure while reversing a close decision. These papers connect changes in representation to rankings, retrieval and model outputs.',
  },
  astro: {
    field: 'astro',
    title: 'Observational limits in astrophysics',
    introduction: 'Which time delays determine the Hubble constant? Can two stellar interiors produce the same observable curves? These studies examine what survives the steps from a physical signal to a measurement, from averaging solar wind data to timing pulsars.',
  },
  correspondence: {
    field: 'cs',
    title: 'Post correspondence problem (PCP)',
    introduction: 'In the Post correspondence problem, each tile carries two words. Can a nonempty sequence of tiles produce the same word in both rows? For finite matches, decidability changes between two and three pairs. For rows extending infinitely in both directions, the choice of alignment matters too.',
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
  kinetics: {
    field: 'physics',
    title: 'Plasma kinetic theory',
    introduction: 'How much energy can be released by rearranging particles in velocity space? How much of the velocity distribution must we measure to predict the direction of energy transfer when Coulomb collisions begin?',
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
    title: 'Neutrino beams, detectors and event generation',
    introduction: 'How much can an electron recoil in a near detector tell us about a distant beam? How accurately can electron and muon measurements predict tau-neutrino rates? In simulated events, can the measured lepton and the listed hadrons come from the same nucleus?',
  },
  learning: {
    field: 'cs',
    title: 'Training and inference in neural networks',
    introduction: 'A model can give the same answer after an edit yet fail a follow-up question. Two networks with identical predictions can learn at different speeds. What do cached activations and optimizer states remember about the path that produced them?',
  },
  channels: {
    field: 'quantum',
    title: 'Quantum information, recovery and entanglement',
    introduction: 'What can an observer recover from part of a quantum system? In a random tensor network, two erasures of equal weight can leave different opportunities for decoding. For an ensemble of spins, a single spectral band can certify a minimum amount of entanglement.',
  },
  graphics: {
    field: 'cs',
    title: 'Geometry and light in computer graphics',
    introduction: 'A mesh edit can force changes far from the edited triangles. In a lighting rig, one shadow can rule out a whole family of lights. What can we certify about a scene before recomputing it?',
  },
  queries: {
    field: 'cs',
    title: 'Learning with queries and restricted predictions',
    introduction: 'A learner may ask for a label, a statistic or a model that fits the observations. How many questions does it save to predict freely, and what changes when the prediction must belong to a given class?',
  },
  distributions: {
    field: 'maths',
    title: 'Distribution learning and Gaussian mixtures',
    introduction: 'Which observations are worth keeping to describe a distribution? A radius can carry information that a direction loses. Even two close Gaussian mixtures can assign very different probabilities to rare events.',
  },
  polyhedra: {
    field: 'maths',
    title: 'Triangulations, complexes and unfoldings',
    introduction: 'Which cuts flatten a box without overlap? Can one triangulation be turned into another by local flips? These questions connect the combinatorics of cells to the geometry of the space they fill.',
  },
  reconstruction: {
    field: 'maths',
    title: 'Geometric reconstruction, rigidity and algorithms',
    introduction: 'Angles, rays and radii give partial views of a shape. When do they determine it, how stable is the reconstruction, and what does it cost to compare, register or partition geometric data?',
  },
  other: {
    field: 'other',
    title: 'Further research',
    introduction: 'Works outside the current subject collections, searchable by author, keywords and results.',
  },
} as const satisfies Record<string, { field: string; title: string; introduction: string }>;

export type Topic = keyof typeof topics;
export type Field = (typeof topics)[Topic]['field'];
export const topicOf = (record: { id: string; topic?: string }): Topic => {
  if (!record.topic) return 'other';
  if (!Object.hasOwn(topics, record.topic)) throw new Error('Unknown topic ' + record.topic + ' for ' + record.id);
  return record.topic as Topic;
};
const active = new Set(records.map(topicOf));
export const categories = (Object.keys(topics) as Topic[]).filter(id => active.has(id));
export const fields = [...new Set(categories.map(id => topics[id].field))];
export function fieldLabel(lang: Language, field: Field) {
  const labels: Record<string, string> = text(lang).fields;
  return labels[field] ?? field.replaceAll('-', ' ');
}
