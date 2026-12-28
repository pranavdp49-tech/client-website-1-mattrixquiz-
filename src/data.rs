use serde::Serialize;

#[derive(Serialize)]
pub struct FlashcardItem {
    pub id: u8,
    pub subject: &'static str,
    pub question: &'static str,
    pub answer: &'static str,
    pub hint: &'static str,
}

pub const HERO_FLASHCARDS: &[FlashcardItem] = &[
    FlashcardItem {
        id: 1,
        subject: "Modern Physics",
        question: "What is the formula for the energy of a single photon?",
        answer: "E = h × ν = h × c / λ",
        hint: "Planck constant h ≈ 6.626 × 10⁻³⁴ J·s",
    },
    FlashcardItem {
        id: 2,
        subject: "Organic Chemistry",
        question: "What is Hückel's rule for aromaticity?",
        answer: "4n + 2 π electrons in a cyclic, planar, fully conjugated ring",
        hint: "n is a non-negative integer (0, 1, 2, …)",
    },
    FlashcardItem {
        id: 3,
        subject: "Modern Physics",
        question: "What is de Broglie wavelength for a particle of momentum p?",
        answer: "λ = h / p = h / (m × v)",
        hint: "Connects wave-particle duality for matter waves",
    },
    FlashcardItem {
        id: 4,
        subject: "Modern Physics",
        question: "What is the work function (φ₀) of a metal?",
        answer: "Minimum energy needed to eject an electron from its surface",
        hint: "Measured in electron-volts (eV) in the photoelectric effect",
    },
    FlashcardItem {
        id: 5,
        subject: "Modern Physics",
        question: "What is Heisenberg's uncertainty principle?",
        answer: "Position and momentum cannot both be known exactly simultaneously",
        hint: "Δx · Δp ≥ h / (4π)",
    },
];

pub struct CarouselFeature {
    pub name: &'static str,
    pub icon: &'static str,
    pub tone: &'static str,
}

pub const CAROUSEL_COLUMNS: &[&[CarouselFeature]] = &[
    &[
        CarouselFeature { name: "Scan Pages", icon: "scan", tone: "mint" },
        CarouselFeature { name: "AI Quizzes", icon: "sparkles", tone: "amber" },
        CarouselFeature { name: "Docx Import", icon: "file", tone: "mint" },
    ],
    &[
        CarouselFeature { name: "Flashcards", icon: "layers", tone: "mint" },
        CarouselFeature { name: "Focus Areas", icon: "target", tone: "coral" },
        CarouselFeature { name: "Offline Decks", icon: "wifi-off", tone: "amber" },
    ],
    &[
        CarouselFeature { name: "Smart Notes", icon: "book", tone: "amber" },
        CarouselFeature { name: "Voice Input", icon: "mic", tone: "mint" },
        CarouselFeature { name: "Folders", icon: "folder", tone: "mint" },
    ],
];

pub struct ImportMode {
    pub id: &'static str,
    pub label: &'static str,
    pub icon: &'static str,
    pub input_title: &'static str,
    pub input_subtitle: &'static str,
    pub raw_snippet: &'static str,
    pub flashcard_front: &'static str,
    pub flashcard_back: &'static str,
    pub quiz_question: &'static str,
    pub quiz_answer: &'static str,
    pub quiz_options: &'static [&'static str],
    pub smart_notes: &'static [&'static str],
}

pub const IMPORT_MODES: &[ImportMode] = &[
    ImportMode {
        id: "scan",
        label: "Scan",
        icon: "scan",
        input_title: "Handwritten Notebook Page",
        input_subtitle: "Point your camera at textbook pages or class notes.",
        raw_snippet: "“Photoelectric effect: E = hν. Threshold freq ν₀ = min freq to eject e⁻. Work function φ₀ = hν₀. Einstein: Kmax = hν − φ₀...”",
        flashcard_front: "What is the threshold frequency in the photoelectric effect?",
        flashcard_back: "Minimum frequency needed to eject electrons from a metal surface",
        quiz_question: "What happens if light frequency is below threshold frequency ν₀?",
        quiz_answer: "No electrons are ejected regardless of intensity",
        quiz_options: &[
            "No electrons are ejected regardless of intensity",
            "Electrons eject with double energy",
            "Work function drops to zero",
        ],
        smart_notes: &[
            "Photon Energy: E = h × ν = h × c / λ",
            "Threshold Frequency: Minimum ν needed to eject electrons",
            "Work Function (φ₀): Minimum energy to free an electron",
        ],
    },
    ImportMode {
        id: "image",
        label: "Image",
        icon: "image",
        input_title: "Whiteboard Photo / Screenshot",
        input_subtitle: "Drop a gallery photo or slide screenshot from lecture.",
        raw_snippet: "“IMG_4821.jpg detected: Sₙ2 reaction — concerted 1-step mechanism, rate = k[RX][Nu⁻], polar aprotic solvent, Walden inversion.”",
        flashcard_front: "Which type of solvent favors an Sₙ2 reaction?",
        flashcard_back: "Polar aprotic solvents (e.g., DMSO, acetone, DMF)",
        quiz_question: "What is the rate law for an Sₙ2 reaction?",
        quiz_answer: "Rate = k[substrate][nucleophile]",
        quiz_options: &[
            "Rate = k[substrate]",
            "Rate = k[substrate][nucleophile]",
            "Rate = k[nucleophile]²",
        ],
        smart_notes: &[
            "Sₙ2 Mechanism: Single concerted step with backside attack",
            "Stereochemistry: Complete Walden inversion of configuration",
            "Rate Order: Second-order (bimolecular)",
        ],
    },
    ImportMode {
        id: "docx",
        label: "Docx",
        icon: "file",
        input_title: "Lecture_04_Modern_Physics.docx",
        input_subtitle: "Upload full chapter notes, handouts, or assignment docs.",
        raw_snippet: "“Parsed 6 sections from Docx: Photon Energy, de Broglie Wavelength, Einstein Mass-Energy, Half-Life, Binding Energy, Fission.”",
        flashcard_front: "What is nuclear binding energy?",
        flashcard_back: "Energy required to separate a nucleus into individual nucleons",
        quiz_question: "Which equation expresses mass–energy equivalence?",
        quiz_answer: "E = mc²",
        quiz_options: &["E = mc²", "λ = h / p", "PV = nRT"],
        smart_notes: &[
            "de Broglie Wavelength: λ = h / (m × v)",
            "Einstein Mass-Energy: E = mc²",
            "Half-Life: T₁/₂ = ln(2) / λ",
        ],
    },
    ImportMode {
        id: "paste",
        label: "Paste",
        icon: "paste",
        input_title: "Raw Syllabus or Pasted Text",
        input_subtitle: "Paste any messy text block — MatrixQuiz structures it automatically.",
        raw_snippet: "“Alpha particle = He-4 nucleus (2p + 2n). Beta-minus decay converts a neutron into a proton, electron, and antineutrino.”",
        flashcard_front: "What is an alpha (α) particle?",
        flashcard_back: "A helium-4 nucleus consisting of 2 protons and 2 neutrons",
        quiz_question: "What does beta-minus (β⁻) decay convert a neutron into?",
        quiz_answer: "A proton, an electron, and an antineutrino",
        quiz_options: &[
            "A proton, an electron, and an antineutrino",
            "Two protons and a photon",
            "A helium-4 nucleus",
        ],
        smart_notes: &[
            "Alpha (α) Particle: Helium-4 nucleus (2 protons + 2 neutrons)",
            "Beta-minus (β⁻): Neutron → Proton + Electron + Antineutrino",
            "Nuclear Fission: Splitting a heavy nucleus to release energy",
        ],
    },
];

pub struct GalleryShot {
    pub src: &'static str,
    pub title: &'static str,
    pub subtitle: &'static str,
    pub width: u32,
    pub height: u32,
}

pub const APP_GALLERY: &[GalleryShot] = &[
    GalleryShot {
        src: "/static/img/screenshots/home.webp",
        title: "Home Dashboard",
        subtitle: "Import notes, track progress rings, and review Focus Areas.",
        width: 480,
        height: 986,
    },
    GalleryShot {
        src: "/static/img/screenshots/flashcards.webp",
        title: "Tap & Swipe Flashcards",
        subtitle: "Flip cards, swipe Learn vs Know, shuffle, and listen via audio.",
        width: 480,
        height: 986,
    },
    GalleryShot {
        src: "/static/img/screenshots/quiz-mode.webp",
        title: "Adaptive Learn Quiz",
        subtitle: "Clean 1–4 MCQ practice with \"Not sure?\" reinforcement.",
        width: 480,
        height: 986,
    },
    GalleryShot {
        src: "/static/img/screenshots/smart-notes.webp",
        title: "Smart Notes Summary",
        subtitle: "Structured bullet takeaways paired directly with each deck.",
        width: 480,
        height: 986,
    },
    GalleryShot {
        src: "/static/img/screenshots/library-folders.webp",
        title: "Color-Coded Folders",
        subtitle: "Organize Chemistry, Physics, Mathematics, and more.",
        width: 480,
        height: 986,
    },
    GalleryShot {
        src: "/static/img/screenshots/notes-editor.webp",
        title: "Focused Notes Editor",
        subtitle: "Rich formatting, voice dictation, and distraction-free dark UI.",
        width: 480,
        height: 986,
    },
];

#[derive(Serialize)]
pub struct QuickQuestion {
    pub id: u8,
    pub subject: &'static str,
    pub question: &'static str,
    pub options: &'static [&'static str],
    #[serde(rename = "correctIndex")]
    pub correct_index: usize,
    pub explanation: &'static str,
    pub hint: &'static str,
}

pub const QUICK_PRACTICE_QUESTIONS: &[QuickQuestion] = &[
    QuickQuestion {
        id: 1,
        subject: "ORGANIC CHEMISTRY",
        question: "What is the stereochemical outcome of an Sₙ2 reaction?",
        options: &[
            "Complete retention of original configuration",
            "Elimination forming the most substituted alkene",
            "Racemic mixture with equal R and S isomers",
            "Complete Walden inversion of configuration",
        ],
        correct_index: 3,
        explanation: "Backside nucleophilic attack in a single concerted step flips the stereocenter like an umbrella in the wind (Walden inversion).",
        hint: "Think about the angle from which the nucleophile attacks the leaving group.",
    },
    QuickQuestion {
        id: 2,
        subject: "ORGANIC CHEMISTRY",
        question: "Which functional group defines a carboxylic acid?",
        options: &["–COOH", "–CO–", "–OH", "–CHO"],
        correct_index: 0,
        explanation: "A carboxylic acid combines a carbonyl (C=O) and a hydroxyl (–OH) group on the same carbon: –COOH.",
        hint: "It pairs a ketone-like C=O with an alcohol-like –OH.",
    },
    QuickQuestion {
        id: 3,
        subject: "MODERN PHYSICS",
        question: "What is the radioactive half-life (T₁/₂) formula?",
        options: &[
            "T₁/₂ = λ / ln(2)",
            "T₁/₂ = ln(2) / λ",
            "T₁/₂ = 2 × λ",
            "T₁/₂ = h / (m × v)",
        ],
        correct_index: 1,
        explanation: "Since N(t) = N₀e^(−λt), setting N(t) = N₀/2 gives T₁/₂ = ln(2) / λ ≈ 0.693 / λ.",
        hint: "Larger decay constant λ means a shorter half-life.",
    },
];

pub struct FaqItem {
    pub q: &'static str,
    pub a: &'static str,
}

pub const FAQ_ITEMS: &[FaqItem] = &[
    FaqItem {
        q: "When does MatrixQuiz launch on the Google Play Store?",
        a: "MatrixQuiz launches on Google Play in 3 days. Join the waitlist with your email and we will send you the Play Store link the moment it goes live—along with Founding Member early-bird perks.",
    },
    FaqItem {
        q: "What file types can I turn into an AI study kit?",
        a: "You can scan handwritten notes with your camera, upload gallery images or screenshots, import Docx documents, paste raw text, or create sets manually card by card.",
    },
    FaqItem {
        q: "How much will MatrixQuiz Pro cost?",
        a: "The core app will always have a free Starter tier with 3 AI study kits per day and unlimited manual flashcard sets. Final Pro and Exam Pass prices will be announced right before launch—waitlist members get early access first.",
    },
    FaqItem {
        q: "Does MatrixQuiz work offline?",
        a: "Yes, once your decks and Smart Notes are saved in your library, you can review them anywhere. Pro members get seamless full offline access and an ad-free sanctuary.",
    },
    FaqItem {
        q: "Are my uploaded notes and documents private?",
        a: "Absolutely. Study sets default to Private, and you can delete your account or exported data at any time. See our Privacy Policy and Data Deletion page below for full details.",
    },
];
