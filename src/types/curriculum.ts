export enum GameType {
  DRAG_DROP = 'drag_drop',
  MATCHING = 'matching',
  MEMORY_CARDS = 'memory_cards',
  MULTIPLE_CHOICE = 'multiple_choice',
  LETTER_TRACING = 'letter_tracing',
  NUMBER_COUNTING = 'number_counting',
  WORD_BUILDING = 'word_building',
  PUZZLE = 'puzzle',
  AUDIO_RECOGNITION = 'audio_recognition',
  ORDERING = 'ordering',
  CLASSIFICATION = 'classification',
  INTERACTIVE_STORY = 'interactive_story',
}

export enum JourneyStageId {
  DISCOVER = 1,
  LISTEN = 2,
  LEARN = 3,
  EXAMPLE = 4,
  PLAY = 5,
  QUIZ = 6,
  REWARD = 7,
}

export interface BookHotspot {
  id: string;
  /** Percentage X coordinate on page (0-100) */
  x: number;
  /** Percentage Y coordinate on page (0-100) */
  y: number;
  kind: 'word' | 'image' | 'explain' | 'game';
  label: string;
  speechText: string;
  explanation?: string;
  linkedLessonId?: string;
}

export interface DiscoverCard {
  id: string;
  frontTitle: string;
  frontVisual: string;
  revealText: string;
  speechText: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  visualSymbol: string;
  arabicText: string;
  speechText: string;
  highlightNote: string;
}

export interface InlineCheckQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  encouragement: string;
  hint: string;
}

export interface GameItemPair {
  id: string;
  left: string;
  right: string;
  speechText?: string;
}

export interface ClassificationBucket {
  id: string;
  label: string;
}

export interface ClassificationItem {
  id: string;
  label: string;
  bucketId: string;
  visual?: string;
}

export interface StoryNode {
  id: string;
  speaker: string;
  sceneVisual: string;
  narrative: string;
  question: string;
  choices: Array<{
    label: string;
    isCorrect: boolean;
    feedback: string;
  }>;
}

export interface GameConfig {
  type: GameType;
  title: string;
  instructions: string;
  educationalGoal: string;
  hintText: string;
  skillTag: string;
  pairs?: GameItemPair[];
  multipleChoiceItems?: Array<{
    id: string;
    prompt: string;
    visual?: string;
    audioPrompt?: string;
    options: string[];
    correctOption: string;
    hint: string;
  }>;
  tracingGlyph?: {
    glyph: string;
    wordExample: string;
    wordMeaning: string;
    directionHint: string;
  };
  countingChallenge?: {
    itemLabel: string;
    itemSymbol: string;
    targetCount: number;
    options: number[];
  };
  wordBuilding?: {
    targetWord: string;
    meaning: string;
    visual: string;
    syllables: string[];
    distractors: string[];
  };
  orderingItems?: {
    prompt: string;
    correctSequence: Array<{ id: string; label: string; visual?: string }>;
  };
  classification?: {
    buckets: ClassificationBucket[];
    items: ClassificationItem[];
  };
  puzzleGrid?: {
    title: string;
    gridSize: 2 | 3;
    tiles: Array<{ id: string; order: number; label: string; color: string }>;
  };
  storyNodes?: StoryNode[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  audioText?: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  skillTag: string;
}

export interface Lesson {
  id: string;
  subjectId: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  /** Exact page number in the attached PDF file (1-indexed) */
  pdfPage: number;
  /** Ending PDF page number for this lesson */
  pdfEndPage?: number;
  /** Printed textbook page number shown on the page */
  bookPage: number;
  objectives: string[];
  keyConcepts: string[];
  vocabulary: Array<{ word: string; meaning: string; phonetic?: string }>;
  discoverCards: DiscoverCard[];
  listenPassage: {
    title: string;
    text: string;
    rhythmLines?: string[];
  };
  explanation: {
    characterGreeting: string;
    paragraphs: string[];
    inlineCheck: InlineCheckQuestion;
  };
  examples: WorkedExample[];
  game: GameConfig;
  quiz: QuizQuestion[];
  reward: {
    xp: number;
    maxStars: 3;
    badgeId?: string;
    badgeTitle?: string;
  };
  hotspots?: BookHotspot[];
  scienceMoleculeId?: string;
  isPublished?: boolean;
  versionTag?: string;
  needsReviewNote?: string;
}

export interface CurriculumUnit {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  description: string;
  pdfStartPage: number;
  bookStartPage: number;
  lessons: Lesson[];
}

export interface SubjectWorld {
  id: string;
  order: number;
  name: string;
  officialBookTitle: string;
  editionYear: string;
  worldName: string;
  worldThemeDescription: string;
  helperCharacter: {
    id: string;
    name: string;
    roleTitle: string;
    greeting: string;
    primaryColor: string;
  };
  accentHex: string;
  secondaryHex: string;
  pdfPath: string;
  totalPdfPages: number;
  bookPageOffset: number;
  coverageNote?: string;
  isPublished: boolean;
  versionTag: string;
  units: CurriculumUnit[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: string;
  xpBonus: number;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  lessonId: string;
  rewardXp: number;
  rewardStars: number;
}

export interface ChildProfile {
  id: string;
  parentId: string;
  nickname: string;
  avatarId: 'explorer_boy' | 'explorer_girl' | 'inventor_boy' | 'artist_girl';
  companionId: string;
  xp: number;
  stars: number;
  level: number;
  streakDays: number;
  totalLearningSeconds: number;
  lastSubjectId?: string;
  lastLessonId?: string;
  lastBookPage?: number;
  badges: string[];
  completedLessons: string[];
  completedDailyChallenges?: string[];
  createdAtIso: string;
  updatedAtIso: string;
}

export interface LessonProgress {
  id: string;
  parentId: string;
  childId: string;
  subjectId: string;
  lessonId: string;
  completedStages: number[];
  bestScore: number;
  starsEarned: number;
  attemptsCount: number;
  timeSpentSeconds: number;
  masteryLevel: 0 | 1 | 2 | 3;
  masteredSkills: string[];
  mistakeTags: string[];
  updatedAtIso: string;
}

export interface CurriculumVersionSnapshot {
  id: string;
  versionTag: string;
  createdAtIso: string;
  notes: string;
  subjectCount: number;
  lessonCount: number;
}
