import type {
  BookHotspot,
  DiscoverCard,
  GameConfig,
  InlineCheckQuestion,
  Lesson,
  QuizQuestion,
  WorkedExample,
} from '../../types/curriculum';

export interface QuickLessonInput {
  id: string;
  subjectId: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  pdfPage: number;
  pdfEndPage?: number;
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
  rewardXp?: number;
  badgeId?: string;
  badgeTitle?: string;
  hotspots?: BookHotspot[];
  scienceMoleculeId?: string;
}

export function makeQuiz(
  prefix: string,
  skillTag: string,
  items: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    hint: string;
    audioText?: string;
  }>
): QuizQuestion[] {
  return items.map((it, idx) => ({
    id: `${prefix}-q${idx + 1}`,
    question: it.question,
    audioText: it.audioText || it.question,
    options: it.options,
    correctAnswer: it.correctAnswer,
    hint: it.hint,
    skillTag,
  }));
}

export function buildLesson(input: QuickLessonInput): Lesson {
  const defaultHotspots: BookHotspot[] =
    input.hotspots && input.hotspots.length > 0
      ? input.hotspots
      : [
          {
            id: `${input.id}-hs-word`,
            x: 72,
            y: 26,
            kind: 'word',
            label: input.vocabulary[0]?.word || input.title,
            speechText: `${input.vocabulary[0]?.word || input.title}. ${
              input.vocabulary[0]?.meaning || input.subtitle
            }`,
            explanation: input.vocabulary[0]?.meaning || input.subtitle,
            linkedLessonId: input.id,
          },
          {
            id: `${input.id}-hs-explain`,
            x: 32,
            y: 52,
            kind: 'explain',
            label: 'شرح فصيح المبسط',
            speechText: input.explanation.paragraphs[0] || input.subtitle,
            explanation: input.explanation.paragraphs.join(' '),
            linkedLessonId: input.id,
          },
          {
            id: `${input.id}-hs-game`,
            x: 50,
            y: 80,
            kind: 'game',
            label: `العب: ${input.game.title}`,
            speechText: `هيا نلعب لعبة ${input.game.title}!`,
            explanation: input.game.educationalGoal,
            linkedLessonId: input.id,
          },
        ];

  return {
    id: input.id,
    subjectId: input.subjectId,
    unitId: input.unitId,
    order: input.order,
    title: input.title,
    subtitle: input.subtitle,
    pdfPage: input.pdfPage,
    pdfEndPage: input.pdfEndPage ?? input.pdfPage + 1,
    bookPage: input.bookPage,
    objectives: input.objectives,
    keyConcepts: input.keyConcepts,
    vocabulary: input.vocabulary,
    discoverCards: input.discoverCards,
    listenPassage: input.listenPassage,
    explanation: input.explanation,
    examples: input.examples,
    game: input.game,
    quiz: input.quiz,
    reward: {
      xp: input.rewardXp ?? 50,
      maxStars: 3,
      badgeId: input.badgeId,
      badgeTitle: input.badgeTitle,
    },
    hotspots: defaultHotspots,
    scienceMoleculeId: input.scienceMoleculeId,
    isPublished: true,
    versionTag: '2026.1',
  };
}
