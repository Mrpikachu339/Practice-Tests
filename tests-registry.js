/* Practice Tests — shared test registry.
 *
 * Single source of truth for test metadata (identity, title, description,
 * URL and question count). Loaded before auth.js on the home page and on
 * every test page so metadata is available without duplicating it per page.
 *
 * Question arrays, answer keys, worked solutions and embedded figures stay
 * in their own test pages; this file deliberately contains no question data.
 *
 * Shape:
 *   id             stable progress/sync key used by PTProgress and Supabase
 *   subject        human-readable subject name
 *   badgeIcon      emoji shown in the subject badge
 *   motif          visual theme key: physics | biology | chemistry | math | generic
 *   title          full test title
 *   description    short home-page summary
 *   url            page filename relative to index.html
 *   totalQuestions number of questions in the test
 */

window.PT_TESTS = [
  {
    id: 'physics-equilibrium',
    subject: 'Physics 12',
    badgeIcon: '⚛️',
    motif: 'physics', // 'physics' | 'biology' | 'chemistry' | 'math' | 'generic'
    title: 'Physics 12 — Static Equilibrium Practice Test',
    description: '33 multiple choice and 11 written questions. Calculator, formula sheet and drawing pad included.',
    url: 'physics-equilibrium-test.html',
    totalQuestions: 44
  },
  {
    id: 'physics-12-energy-momentum',
    subject: 'Physics 12',
    badgeIcon: '⚛️',
    motif: 'physics',
    title: 'Physics 12 — Energy & Momentum Practice Test',
    description: '30 multiple choice and 12 written-response questions from the Energy & Momentum Provincial Examination Assignment (v2.0). Includes momentum, impulse, work, energy, power, and collision problems with step-by-step solutions.',
    url: 'physics-12-energy-momentum-test.html',
    totalQuestions: 42
  },
  {
    id: 'physics-12-momentum-collisions-2',
    subject: 'Physics 12',
    badgeIcon: '⚛️',
    motif: 'physics',
    title: 'Physics 12 — Momentum & Collisions 2 Practice Test',
    description: '23 written-response problems from the Momentum Review Package: 14 Momentum & Impulse and 9 Collisions problems with step-by-step worked solutions.',
    url: 'physics-12-momentum-collisions-2-test.html',
    totalQuestions: 23
  },
  {
    id: 'chem-12-unit1-kinetics',
    subject: 'Chemistry 12',
    badgeIcon: '🧪',
    motif: 'chemistry',
    title: 'Chemistry 12 — Unit I: Reaction Kinetics Practice Test',
    description: '40 questions • Measuring rates, collision theory, enthalpy, activation energy, mechanisms & catalysts. Calculator, data tables & drawing pad included.',
    url: 'chem-12-unit1-kinetics-test.html',
    totalQuestions: 40
  },
  {
    id: 'chem-12-unit2-equilibrium',
    subject: 'Chemistry 12',
    badgeIcon: '🧪',
    motif: 'chemistry',
    title: 'Chemistry 12 — Unit II: Equilibrium Practice Test',
    description: '40 questions • Dynamic equilibrium, spontaneity, Le Chatelier’s Principle, Keq & equilibrium calculations. Calculator, data tables & drawing pad included.',
    url: 'chem-12-unit2-equilibrium-test.html',
    totalQuestions: 40
  },
  {
    id: 'chem-12-unit3-solubility',
    subject: 'Chemistry 12',
    badgeIcon: '🧪',
    motif: 'chemistry',
    title: 'Chemistry 12 — Unit III: Solubility Equilibrium Practice Test',
    description: '40 questions • Net ionic equations, qualitative analysis, Ksp & precipitates, common ion effect & titrations. Calculator, data tables & drawing pad included.',
    url: 'chem-12-unit3-solubility-test.html',
    totalQuestions: 40
  },
  {
    id: 'chem-12-unit4-acids-bases',
    subject: 'Chemistry 12',
    badgeIcon: '🧪',
    motif: 'chemistry',
    title: 'Chemistry 12 — Unit IV: Acids, Bases & Salts Practice Test',
    description: '40 questions • Brønsted-Lowry pairs, strong/weak acids, Kw, pH/pOH, hydrolysis, Ka/Kb, titrations, indicators & buffers. Calculator, data tables & drawing pad included.',
    url: 'chem-12-unit4-acids-bases-test.html',
    totalQuestions: 40
  },
  {
    id: 'chem-12-unit5-electrochemistry',
    subject: 'Chemistry 12',
    badgeIcon: '🧪',
    motif: 'chemistry',
    title: 'Chemistry 12 — Unit V: Electrochemistry Practice Test',
    description: '40 questions • Oxidation numbers, balancing redox, cells & E° values, corrosion and electrolysis. Calculator, data tables & drawing pad included.',
    url: 'chem-12-unit5-electrochemistry-test.html',
    totalQuestions: 40
  },
  {
    id: 'biology-12-digestion-circulation-respiration',
    subject: 'Biology 12',
    badgeIcon: '🧬',
    motif: 'biology',
    title: 'Biology 12 — Digestion, Circulation & Respiration Practice Test',
    description: 'Digestion, Circulation & Respiration • 180 Questions',
    url: 'biology-12-digestion-circulation-respiration-test.html',
    totalQuestions: 180
  },
  {
    id: 'biology-12-excretory-system',
    subject: 'Biology 12',
    badgeIcon: '\uD83E\uDEC0',
    motif: 'biology',
    title: 'Biology 12 \u2014 Excretory System Practice Test',
    description: 'Excretory System (Kidney, Nephron & Urine Formation) \u2014 75 Questions (70 MC + 5 Written)',
    url: 'biology-12-excretory-system-test.html',
    totalQuestions: 75
  },
  {
    id: 'biology-12-nervous-system',
    subject: 'Biology 12',
    badgeIcon: '\uD83E\uDDE0',
    motif: 'biology',
    title: 'Biology 12 \u2014 Nervous System Practice Test',
    description: 'Nervous System (Neurons, Synapses, Brain & Reflex Arcs) \u2014 94 Questions (90 MC + 4 Written)',
    url: 'biology-12-nervous-system-test.html',
    totalQuestions: 94
  },
  {
    id: 'ap-calculus-limits-continuity',
    subject: 'AP Calculus',
    badgeIcon: '∫',
    motif: 'math',
    title: 'AP Calculus — Limits & Continuity Practice Test',
    description: '0 multiple choice and 13 written questions • Limits, One-Sided Limits, Asymptotes & Continuity. Calculator & drawing pad included.',
    url: 'ap-calculus-limits-continuity-test.html',
    totalQuestions: 13
  },
  {
    id: 'precalc-12-trig-equations',
    subject: 'Pre-Calculus 12',
    badgeIcon: '∫',
    motif: 'math',
    title: 'Pre-Calculus 12 — Trig Equations Practice Test',
    description: '26 multiple choice and 5 written questions • Equivalent expressions, solving trig equations, restrictions, approximate & general solutions. Calculator, formula sheet & drawing pad included.',
    url: 'precalc-12-trig-equations-test.html',
    totalQuestions: 31
  },
  {
    id: 'cp12-unit1-objects-classes',
    subject: 'Computer Programming 12',
    badgeIcon: '💻',
    motif: 'tech',
    title: 'CP12 — Unit 1: Objects and Classes Practice Test',
    description: '34 multiple choice (Concepts & Code Output) and 6 short answer questions.',
    url: 'cp12-unit1-objects-classes-test.html',
    totalQuestions: 40
  },
  {
    id: 'cp12-unit2-oop-thinking',
    subject: 'Computer Programming 12',
    badgeIcon: '💻',
    motif: 'tech',
    title: 'CP12 — Unit 2: Object-Oriented Thinking Practice Test',
    description: '34 multiple choice (Abstraction, Wrappers & StringBuilder) and 6 short answer questions.',
    url: 'cp12-unit2-oop-thinking-test.html',
    totalQuestions: 40
  }
];
