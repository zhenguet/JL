import HomePageClient from './HomePageClient'
import { getLessonAvailability } from '@/lib/lessonAvailability'

export default function HomePage() {
  return <HomePageClient lessons={getLessonAvailability()} />
}
