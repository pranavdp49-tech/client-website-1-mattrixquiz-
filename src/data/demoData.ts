export interface FlashcardItem {
  id: number;
  subject: string;
  question: string;
  answer: string;
  hint: string;
}

export const HERO_FLASHCARDS: FlashcardItem[] = [
  {
    id: 1,
    subject: 'Modern Physics',
    question: 'What is the formula for the energy of a single photon?',
    answer: 'E = h × ν = h × c / λ',
    hint: 'Planck constant h ≈ 6.626 × 10⁻³⁴ J·s',
  },
  {
    id: 2,
    subject: 'Organic Chemistry',
    question: "What is Hückel's rule for aromaticity?",
    answer: '4n + 2 π electrons in a cyclic, planar, fully conjugated ring',
    hint: 'n is a non-negative integer (0, 1, 2, …)',
  },
  {
    id: 3,
    subject: 'Modern Physics',
    question: 'What is de Broglie wavelength for a particle of momentum p?',
    answer: 'λ = h / p = h / (m × v)',
    hint: 'Connects wave-particle duality for matter waves',
  },
  {
    id: 4,
    subject: 'Modern Physics',
    question: 'What is the work function (φ₀) of a metal?',
    answer: 'Minimum energy needed to eject an electron from its surface',
    hint: 'Measured in electron-volts (eV) in the photoelectric effect',
  },
  {
    id: 5,
    subject: 'Modern Physics',
    question: "What is Heisenberg's uncertainty principle?",
    answer: 'Position and momentum cannot both be known exactly simultaneously',
    hint: 'Δx · Δp ≥ h / (4π)',
  },
];

export interface QuickQuestion {
  id: number;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
}

export const QUICK_PRACTICE_QUESTIONS: QuickQuestion[] = [
  {
    id: 1,
    subject: 'ORGANIC CHEMISTRY',
    question: 'What is the stereochemical outcome of an Sₙ2 reaction?',
    options: [
      'Complete retention of original configuration',
      'Elimination forming the most substituted alkene',
      'Racemic mixture with equal R and S isomers',
      'Complete Walden inversion of configuration',
    ],
    correctIndex: 3,
    explanation: 'Backside nucleophilic attack in a single concerted step flips the stereocenter like an umbrella in the wind (Walden inversion).',
    hint: 'Think about the angle from which the nucleophile attacks the leaving group.',
  },
  {
    id: 2,
    subject: 'ORGANIC CHEMISTRY',
    question: 'Which functional group defines a carboxylic acid?',
    options: ['–COOH', '–CO–', '–OH', '–CHO'],
    correctIndex: 0,
    explanation: 'A carboxylic acid combines a carbonyl (C=O) and a hydroxyl (–OH) group on the same carbon: –COOH.',
    hint: 'It pairs a ketone-like C=O with an alcohol-like –OH.',
  },
  {
    id: 3,
    subject: 'MODERN PHYSICS',
    question: 'What is the radioactive half-life (T₁/₂) formula?',
    options: [
      'T₁/₂ = λ / ln(2)',
      'T₁/₂ = ln(2) / λ',
      'T₁/₂ = 2 × λ',
      'T₁/₂ = h / (m × v)',
    ],
    correctIndex: 1,
    explanation: 'Since N(t) = N₀e^(−λt), setting N(t) = N₀/2 gives T₁/₂ = ln(2) / λ ≈ 0.693 / λ.',
    hint: 'Larger decay constant λ means a shorter half-life.',
  },
];

export interface ImportModeDemo {
  id: 'scan' | 'image' | 'docx' | 'paste';
  label: string;
  inputTitle: string;
  inputSubtitle: string;
  rawSnippet: string;
  flashcard: { front: string; back: string };
  quiz: { q: string; a: string; options: string[] };
  smartNotes: string[];
}

export const IMPORT_MODES: ImportModeDemo[] = [
  {
    id: 'scan',
    label: 'Scan',
    inputTitle: 'Handwritten Notebook Page',
    inputSubtitle: 'Point your camera at textbook pages or class notes.',
    rawSnippet: '“Photoelectric effect: E = hν. Threshold freq ν₀ = min freq to eject e⁻. Work function φ₀ = hν₀. Einstein: Kmax = hν − φ₀...”',
    flashcard: {
      front: 'What is the threshold frequency in the photoelectric effect?',
      back: 'Minimum frequency needed to eject electrons from a metal surface',
    },
    quiz: {
      q: 'What happens if light frequency is below threshold frequency ν₀?',
      a: 'No electrons are ejected regardless of intensity',
      options: [
        'No electrons are ejected regardless of intensity',
        'Electrons eject with double energy',
        'Work function drops to zero',
      ],
    },
    smartNotes: [
      'Photon Energy: E = h × ν = h × c / λ',
      'Threshold Frequency: Minimum ν needed to eject electrons',
      'Work Function (φ₀): Minimum energy to free an electron',
    ],
  },
  {
    id: 'image',
    label: 'Image',
    inputTitle: 'Whiteboard Photo / Screenshot',
    inputSubtitle: 'Drop a gallery photo or slide screenshot from lecture.',
    rawSnippet: '“IMG_4821.jpg detected: Sₙ2 reaction — concerted 1-step mechanism, rate = k[RX][Nu⁻], polar aprotic solvent, Walden inversion.”',
    flashcard: {
      front: 'Which type of solvent favors an Sₙ2 reaction?',
      back: 'Polar aprotic solvents (e.g., DMSO, acetone, DMF)',
    },
    quiz: {
      q: 'What is the rate law for an Sₙ2 reaction?',
      a: 'Rate = k[substrate][nucleophile]',
      options: [
        'Rate = k[substrate]',
        'Rate = k[substrate][nucleophile]',
        'Rate = k[nucleophile]²',
      ],
    },
    smartNotes: [
      'Sₙ2 Mechanism: Single concerted step with backside attack',
      'Stereochemistry: Complete Walden inversion of configuration',
      'Rate Order: Second-order (bimolecular)',
    ],
  },
  {
    id: 'docx',
    label: 'Docx',
    inputTitle: 'Lecture_04_Modern_Physics.docx',
    inputSubtitle: 'Upload full chapter notes, handouts, or assignment docs.',
    rawSnippet: '“Parsed 6 sections from Docx: Photon Energy, de Broglie Wavelength, Einstein Mass-Energy, Half-Life, Binding Energy, Fission.”',
    flashcard: {
      front: 'What is nuclear binding energy?',
      back: 'Energy required to separate a nucleus into individual nucleons',
    },
    quiz: {
      q: 'Which equation expresses mass–energy equivalence?',
      a: 'E = mc²',
      options: ['E = mc²', 'λ = h / p', 'PV = nRT'],
    },
    smartNotes: [
      'de Broglie Wavelength: λ = h / (m × v)',
      'Einstein Mass-Energy: E = mc²',
      'Half-Life: T₁/₂ = ln(2) / λ',
    ],
  },
  {
    id: 'paste',
    label: 'Paste',
    inputTitle: 'Raw Syllabus or Pasted Text',
    inputSubtitle: 'Paste any messy text block — MatrixQuiz structures it automatically.',
    rawSnippet: '“Alpha particle = He-4 nucleus (2p + 2n). Beta-minus decay converts a neutron into a proton, electron, and antineutrino.”',
    flashcard: {
      front: 'What is an alpha (α) particle?',
      back: 'A helium-4 nucleus consisting of 2 protons and 2 neutrons',
      },
    quiz: {
      q: 'What does beta-minus (β⁻) decay convert a neutron into?',
      a: 'A proton, an electron, and an antineutrino',
      options: [
        'A proton, an electron, and an antineutrino',
        'Two protons and a photon',
        'A helium-4 nucleus',
      ],
    },
    smartNotes: [
      'Alpha (α) Particle: Helium-4 nucleus (2 protons + 2 neutrons)',
      'Beta-minus (β⁻): Neutron → Proton + Electron + Antineutrino',
      'Nuclear Fission: Splitting a heavy nucleus to release energy',
    ],
  },
];

export const APP_GALLERY = [
  {
    src: '/screenshots/home.jpg',
    title: 'Home Dashboard',
    subtitle: 'Import notes, track progress rings, and review Focus Areas.',
  },
  {
    src: '/screenshots/flashcards.jpg',
    title: 'Tap & Swipe Flashcards',
    subtitle: 'Flip cards, swipe Learn vs Know, shuffle, and listen via audio.',
  },
  {
    src: '/screenshots/quiz-mode.jpg',
    title: 'Adaptive Learn Quiz',
    subtitle: 'Clean 1–4 MCQ practice with "Not sure?" reinforcement.',
  },
  {
    src: '/screenshots/smart-notes.jpg',
    title: 'Smart Notes Summary',
    subtitle: 'Structured bullet takeaways paired directly with each deck.',
  },
  {
    src: '/screenshots/library-folders.jpg',
    title: 'Color-Coded Folders',
    subtitle: 'Organize Chemistry, Physics, Mathematics, and more.',
  },
  {
    src: '/screenshots/notes-editor.jpg',
    title: 'Focused Notes Editor',
    subtitle: 'Rich formatting, voice dictation, and distraction-free dark UI.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'When does MatrixQuiz launch on the Google Play Store?',
    a: 'MatrixQuiz launches on Google Play in 3 days. Join the waitlist with your email and we will send you the Play Store link the moment it goes live—along with Founding Member early-bird perks.',
  },
  {
    q: 'What file types can I turn into an AI study kit?',
    a: 'You can scan handwritten notes with your camera, upload gallery images or screenshots, import Docx documents, paste raw text, or create sets manually card by card.',
  },
  {
    q: 'How much will MatrixQuiz Pro cost?',
    a: 'The core app will always have a free Starter tier with 3 AI study kits per day and unlimited manual flashcard sets. Final Pro and Exam Pass prices will be announced right before launch—waitlist members get early access first.',
  },
  {
    q: 'Does MatrixQuiz work offline?',
    a: 'Yes, once your decks and Smart Notes are saved in your library, you can review them anywhere. Pro members get seamless full offline access and an ad-free sanctuary.',
  },
  {
    q: 'Are my uploaded notes and documents private?',
    a: 'Absolutely. Study sets default to Private, and you can delete your account or exported data at any time. See our Privacy Policy and Data Deletion page below for full details.',
  },
];
