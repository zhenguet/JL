import { vocabularyData } from '@/data/vocabulary'
import { grammarData } from '@/data/grammar'
import { getQuizData } from '@/data/quizData'

export type LessonLevel = 'N5' | 'N4' | 'N3' | 'N2'
export type LessonContentSection = 'vocabulary' | 'grammar' | 'quiz'
export type LessonRoute = LessonContentSection | 'flashcard' | 'exercise' | 'usage'

export interface LessonAvailability {
  lessonNumber: number
  level: LessonLevel
  sections: LessonContentSection[]
  routes: LessonRoute[]
  startPath: string | null
}

function getLessonLevel(lessonNumber: number): LessonLevel {
  if (lessonNumber <= 25) return 'N5'
  if (lessonNumber <= 50) return 'N4'
  if (lessonNumber <= 74) return 'N3'
  return 'N2'
}

let cachedLessonAvailability: LessonAvailability[] | null = null

/**
 * Build the catalog from the actual imported lesson data.
 * This module is used by Server Components so the full learning datasets are
 * not added to the home page's browser bundle.
 */
export function getLessonAvailability(): LessonAvailability[] {
  if (cachedLessonAvailability) return cachedLessonAvailability

  cachedLessonAvailability = Array.from({ length: 116 }, (_, index) => {
    const lessonNumber = index + 1
    const vocabulary = vocabularyData[lessonNumber] || []
    const hasVocabulary = vocabulary.length > 0
    const hasUsage = vocabulary.some((word) => (word.explanation?.content?.length ?? 0) > 0)
    const hasGrammar = (grammarData[lessonNumber] || []).length > 0
    const hasQuiz = getQuizData(lessonNumber).length > 0

    const sections: LessonContentSection[] = []
    const routes: LessonRoute[] = []

    if (hasVocabulary) {
      sections.push('vocabulary')
      routes.push('vocabulary', 'flashcard', 'exercise')
      if (hasUsage) routes.push('usage')
    }
    if (hasGrammar) {
      sections.push('grammar')
      routes.push('grammar')
    }
    if (hasQuiz) {
      sections.push('quiz')
      routes.push('quiz')
    }

    const startPath = hasVocabulary
      ? `/lesson/${lessonNumber}/vocabulary`
      : hasGrammar
        ? `/lesson/${lessonNumber}/grammar`
        : hasQuiz
          ? `/lesson/${lessonNumber}/quiz`
          : null

    return {
      lessonNumber,
      level: getLessonLevel(lessonNumber),
      sections,
      routes,
      startPath,
    }
  })

  return cachedLessonAvailability
}
