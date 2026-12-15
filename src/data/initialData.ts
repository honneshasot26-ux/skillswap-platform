import {
  Member,
  SkillCategory,
  SkillOffer,
  SkillSwapDatabase,
  TimeSlot,
} from '../types';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Languages',
  'Music',
  'Academics',
  'Communication',
  'Business',
  'Productivity',
];

export const INITIAL_CREDITS = 10;

export const DEMO_MEMBERS: Member[] = [
  {
    id: 'mem-aarav',
    name: 'Aarav Sharma',
    initials: 'AS',
    avatarUrl: '/src/assets/images/avatar_aarav_1797325747472.jpg',
    role: 'CS Senior & Python Mentor',
    bio: 'Final-year computer science student specializing in Python automation, algorithmic problem solving, and backend systems.',
    skills: ['Python', 'Data Structures', 'Algorithms', 'REST APIs'],
    initialCredits: INITIAL_CREDITS,
    walletBalance: INITIAL_CREDITS,
  },
  {
    id: 'mem-priya',
    name: 'Priya Verma',
    initials: 'PV',
    avatarUrl: '/src/assets/images/avatar_priya_1797325747342.jpg',
    role: 'Product & UI/UX Designer',
    bio: 'Product designer focused on accessible design systems, Figma prototyping workflows, and user research critiques.',
    skills: ['UI/UX Design', 'Figma', 'Design Systems', 'Wireframing'],
    initialCredits: INITIAL_CREDITS,
    walletBalance: INITIAL_CREDITS,
  },
  {
    id: 'mem-rohan',
    name: 'Rohan Mehta',
    initials: 'RM',
    avatarUrl: '/src/assets/images/avatar_rohan_1797325747432.jpg',
    role: 'Quant Analyst & Guitarist',
    bio: 'Analytical consultant teaching spreadsheet modeling, applied mathematics, and acoustic fingerstyle guitar basics.',
    skills: ['Excel & Data Analysis', 'Mathematics', 'Acoustic Guitar', 'Statistics'],
    initialCredits: INITIAL_CREDITS,
    walletBalance: INITIAL_CREDITS,
  },
  {
    id: 'mem-ananya',
    name: 'Ananya Singh',
    initials: 'AN',
    avatarUrl: '/src/assets/images/avatar_ananya_1797325748008.jpg',
    role: 'Communication & Language Coach',
    bio: 'Debate society lead and DELF-certified French tutor helping peers sharpen spoken fluency and stage confidence.',
    skills: ['Spoken English', 'French Language', 'Public Speaking', 'Presentation Design'],
    initialCredits: INITIAL_CREDITS,
    walletBalance: INITIAL_CREDITS,
  },
  {
    id: 'mem-kabir',
    name: 'Kabir Malhotra',
    initials: 'KM',
    avatarUrl: '/src/assets/images/avatar_kabir_1797325748995.jpg',
    role: 'Frontend Architect & Growth Lead',
    bio: 'Builds modern React interfaces and leads growth experiments, SEO audits, and launch campaigns for student startups.',
    skills: ['React JS', 'TypeScript', 'Digital Marketing', 'Product Analytics'],
    initialCredits: INITIAL_CREDITS,
    walletBalance: INITIAL_CREDITS,
  },
];

function createSlot(
  offerId: string,
  slotIndex: number,
  baseMs: number,
  offsetMinutes: number,
  durationMinutes: 30 | 60,
  isBooked = false,
  bookedByLabel?: string
): TimeSlot {
  const startMs = baseMs + offsetMinutes * 60 * 1000;
  const endMs = startMs + durationMinutes * 60 * 1000;
  return {
    id: `${offerId}-slot-${slotIndex}`,
    startTime: new Date(startMs).toISOString(),
    endTime: new Date(endMs).toISOString(),
    isBooked,
    ...(isBooked ? { bookedByBookingId: `SEED-${offerId}-${slotIndex}`, bookedByLabel } : {}),
  };
}

export function createInitialOffers(nowMs: number = Date.now()): SkillOffer[] {
  // Align a rounded base timestamp to the next 5-minute boundary for crisp UI times
  const fiveMin = 5 * 60 * 1000;
  const baseMs = Math.ceil(nowMs / fiveMin) * fiveMin;
  const createdAt = new Date(nowMs - 3 * 24 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'offer-01',
      title: 'Python Programming Basics',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Sharma',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      averageRating: 4.8,
      ratingCount: 24,
      description:
        'Hands-on walkthrough of Python syntax, control flow, functions, and writing clean scripts to automate daily study workflows.',
      createdAt,
      slots: [
        createSlot('offer-01', 1, baseMs, 75, 60),        // +1h 15m (< 2h refund window)
        createSlot('offer-01', 2, baseMs, 315, 60),       // +5h 15m (>= 2h full refund window)
        createSlot('offer-01', 3, baseMs, 24 * 60, 60),   // +24h (shared overlap window)
        createSlot('offer-01', 4, baseMs, 52 * 60, 60),   // +2d 4h
        createSlot('offer-01', 5, baseMs, 102 * 60, 60),  // +4d 6h
      ],
    },
    {
      id: 'offer-02',
      title: 'React JS for Beginners',
      mentorId: 'mem-kabir',
      mentorName: 'Kabir Malhotra',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      averageRating: 4.7,
      ratingCount: 19,
      description:
        'Learn component architecture, state hooks, props, and practical debugging by building an interactive mini web widget together.',
      createdAt,
      slots: [
        createSlot('offer-02', 1, baseMs, 75, 60),        // +1h 15m (< 2h refund window, overlaps offer-01/03)
        createSlot('offer-02', 2, baseMs, 315, 60),       // +5h 15m (>= 2h full refund window)
        createSlot('offer-02', 3, baseMs, 24 * 60, 60),   // +24h (overlaps offer-03/05)
        createSlot('offer-02', 4, baseMs, 74 * 60, 60),   // +3d 2h
        createSlot('offer-02', 5, baseMs, 122 * 60, 60),  // +5d 2h
      ],
    },
    {
      id: 'offer-03',
      title: 'UI/UX Design Fundamentals',
      mentorId: 'mem-priya',
      mentorName: 'Priya Verma',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      averageRating: 4.9,
      ratingCount: 31,
      description:
        'Master visual hierarchy, spacing grids, typography pairing, and user-flow critique using real product case studies.',
      createdAt,
      slots: [
        createSlot('offer-03', 1, baseMs, 80, 60),        // +1h 20m (overlaps offer-02)
        createSlot('offer-03', 2, baseMs, 330, 60),       // +5h 30m
        createSlot('offer-03', 3, baseMs, 24 * 60 + 30, 60), // +24h 30m (partial overlap with 24h)
        createSlot('offer-03', 4, baseMs, 78 * 60, 60),
        createSlot('offer-03', 5, baseMs, 130 * 60, 60),
      ],
    },
    {
      id: 'offer-04',
      title: 'Figma Masterclass',
      mentorId: 'mem-priya',
      mentorName: 'Priya Verma',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      averageRating: 4.8,
      ratingCount: 16,
      description:
        'Deep dive into Auto Layout, component variants, design tokens, and interactive micro-prototype handoffs for engineers.',
      createdAt,
      slots: [
        createSlot('offer-04', 1, baseMs, 95, 60, true, 'Demo Peer'), // Pre-occupied slot
        createSlot('offer-04', 2, baseMs, 345, 60),
        createSlot('offer-04', 3, baseMs, 30 * 60, 60),
        createSlot('offer-04', 4, baseMs, 84 * 60, 60),
        createSlot('offer-04', 5, baseMs, 136 * 60, 60),
      ],
    },
    {
      id: 'offer-05',
      title: 'Spoken English Practice',
      mentorId: 'mem-ananya',
      mentorName: 'Ananya Singh',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.6,
      ratingCount: 22,
      description:
        'Focused conversational fluency drill covering pronunciation, structured answers for interviews, and natural phrasing.',
      createdAt,
      slots: [
        createSlot('offer-05', 1, baseMs, 85, 30),        // +1h 25m
        createSlot('offer-05', 2, baseMs, 320, 30),       // +5h 20m
        createSlot('offer-05', 3, baseMs, 24 * 60 + 15, 30), // Overlaps 24h slot
        createSlot('offer-05', 4, baseMs, 56 * 60, 30),
        createSlot('offer-05', 5, baseMs, 110 * 60, 30),
      ],
    },
    {
      id: 'offer-06',
      title: 'French Language Basics',
      mentorId: 'mem-ananya',
      mentorName: 'Ananya Singh',
      category: 'Languages',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      averageRating: 4.5,
      ratingCount: 14,
      description:
        'Build confidence with everyday French greetings, essential verb conjugations, listening comprehension, and travel dialogues.',
      createdAt,
      slots: [
        createSlot('offer-06', 1, baseMs, 190, 60),
        createSlot('offer-06', 2, baseMs, 390, 60),
        createSlot('offer-06', 3, baseMs, 42 * 60, 60),
        createSlot('offer-06', 4, baseMs, 92 * 60, 60),
      ],
    },
    {
      id: 'offer-07',
      title: 'Guitar for Beginners',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Mehta',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.9,
      ratingCount: 27,
      description:
        'Learn open chord transitions, strumming rhythm patterns, and play your first complete acoustic song in 30 minutes.',
      createdAt,
      slots: [
        createSlot('offer-07', 1, baseMs, 75, 30),
        createSlot('offer-07', 2, baseMs, 315, 30),
        createSlot('offer-07', 3, baseMs, 24 * 60, 30),
        createSlot('offer-07', 4, baseMs, 66 * 60, 30),
        createSlot('offer-07', 5, baseMs, 118 * 60, 30),
      ],
    },
    {
      id: 'offer-08',
      title: 'Mathematics Problem Solving',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Mehta',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      averageRating: 4.7,
      ratingCount: 18,
      description:
        'Sharpen intuition in calculus, linear algebra, and probability through structured problem decomposition techniques.',
      createdAt,
      slots: [
        createSlot('offer-08', 1, baseMs, 240, 60),
        createSlot('offer-08', 2, baseMs, 450, 60),
        createSlot('offer-08', 3, baseMs, 48 * 60, 60),
        createSlot('offer-08', 4, baseMs, 98 * 60, 60),
      ],
    },
    {
      id: 'offer-09',
      title: 'Data Structures and Algorithms',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Sharma',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      averageRating: 4.9,
      ratingCount: 35,
      description:
        'Intensive technical interview preparation covering trees, graphs, dynamic programming patterns, and time-space tradeoffs.',
      createdAt,
      slots: [
        createSlot('offer-09', 1, baseMs, 90, 60),
        createSlot('offer-09', 2, baseMs, 360, 60),
        createSlot('offer-09', 3, baseMs, 34 * 60, 60),
        createSlot('offer-09', 4, baseMs, 86 * 60, 60),
        createSlot('offer-09', 5, baseMs, 144 * 60, 60),
      ],
    },
    {
      id: 'offer-10',
      title: 'Excel and Data Analysis',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Mehta',
      category: 'Productivity',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.6,
      ratingCount: 15,
      description:
        'Build dynamic pivot tables, XLOOKUP pipelines, conditional summaries, and executive-ready charts from raw CSV datasets.',
      createdAt,
      slots: [
        createSlot('offer-10', 1, baseMs, 150, 60),
        createSlot('offer-10', 2, baseMs, 375, 60),
        createSlot('offer-10', 3, baseMs, 38 * 60, 60),
        createSlot('offer-10', 4, baseMs, 90 * 60, 60),
      ],
    },
    {
      id: 'offer-11',
      title: 'Public Speaking Skills',
      mentorId: 'mem-ananya',
      mentorName: 'Ananya Singh',
      category: 'Communication',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      averageRating: 4.8,
      ratingCount: 21,
      description:
        'Practice vocal pacing, story framing, and handling live Q&A under pressure for pitch decks and project demos.',
      createdAt,
      slots: [
        createSlot('offer-11', 1, baseMs, 110, 30),
        createSlot('offer-11', 2, baseMs, 330, 30),
        createSlot('offer-11', 3, baseMs, 44 * 60, 30),
        createSlot('offer-11', 4, baseMs, 108 * 60, 30),
      ],
    },
    {
      id: 'offer-12',
      title: 'Digital Marketing Basics',
      mentorId: 'mem-kabir',
      mentorName: 'Kabir Malhotra',
      category: 'Business',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      averageRating: 4.4,
      ratingCount: 12,
      description:
        'Practical breakdown of positioning, organic SEO fundamentals, landing-page conversion funnels, and campaign attribution.',
      createdAt,
      slots: [
        createSlot('offer-12', 1, baseMs, 130, 30),
        createSlot('offer-12', 2, baseMs, 350, 30),
        createSlot('offer-12', 3, baseMs, 50 * 60, 30),
        createSlot('offer-12', 4, baseMs, 120 * 60, 30),
      ],
    },
    {
      id: 'offer-13',
      title: 'Design Systems Architecture',
      mentorId: 'mem-priya',
      mentorName: 'Priya Verma',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      averageRating: 4.9,
      ratingCount: 11,
      description:
        'Scaling multi-brand token architectures, documentation governance, and accessibility contrast audits across product teams.',
      createdAt,
      slots: [
        createSlot('offer-13', 1, baseMs, 26 * 60, 60, true, 'Demo Peer'),
        createSlot('offer-13', 2, baseMs, 72 * 60, 60, true, 'Demo Peer'),
      ],
    },
  ];
}

export function createInitialDatabase(nowMs: number = Date.now()): SkillSwapDatabase {
  return {
    version: 1,
    activeMemberId: DEMO_MEMBERS[0].id,
    nextBookingSeq: 1,
    nextTransactionSeq: 1,
    nextOfferSeq: 14,
    clockOffsetMs: 0,
    members: DEMO_MEMBERS.map((m) => ({ ...m, skills: [...m.skills] })),
    offers: createInitialOffers(nowMs),
    bookings: [],
    transactions: [],
    notifications: [
      {
        id: 'notif-welcome',
        memberId: 'all',
        title: 'Welcome to SkillSwap',
        message: 'Every member starts with 10 time credits. Explore the marketplace or publish your first skill offer.',
        type: 'info',
        timestamp: new Date(nowMs).toISOString(),
        read: false,
      },
    ],
  };
}
