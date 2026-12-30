import type { ReactNode } from 'react'
import LessonLayoutClient from './LessonLayoutClient'
import { getLessonAvailability } from '@/lib/lessonAvailability'

export default function LessonLayout({
  children,
  params,
}: {
  children: ReactNode
  params: { lessonNumber: string }
}) {
  const availableLessons = getLessonAvailability().filter((lesson) => lesson.startPath)

  return (
    <LessonLayoutClient params={params} availableLessons={availableLessons}>
      {children}
    </LessonLayoutClient>
  )
}
