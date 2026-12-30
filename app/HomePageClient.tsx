'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import type { LessonAvailability } from '@/lib/lessonAvailability'
import { AlphabetButton } from '@/components'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import { useI18n } from '@/i18n/context'
import './home.css'

interface HomePageClientProps {
  lessons: LessonAvailability[]
}

type LevelFilter = 'all' | LessonAvailability['level']

const LEVELS: Array<{ value: LevelFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'N5', label: 'N5' },
  { value: 'N4', label: 'N4' },
  { value: 'N3', label: 'N3' },
  { value: 'N2', label: 'N2' },
]

const LEVEL_ORDER: LessonAvailability['level'][] = ['N5', 'N4', 'N3', 'N2']

export default function HomePageClient({ lessons }: HomePageClientProps) {
  const { t } = useI18n()
  const [search, setSearch] = useState('')
  const [activeLevel, setActiveLevel] = useState<LevelFilter>('all')
  const [lastVisitedLesson, setLastVisitedLesson] = useState<number | null>(null)

  useEffect(() => {
    try {
      const storedLesson = Number(window.localStorage.getItem('jl:lastLesson'))
      if (
        Number.isInteger(storedLesson) &&
        lessons.some((lesson) => lesson.lessonNumber === storedLesson && lesson.startPath)
      ) {
        setLastVisitedLesson(storedLesson)
      }
    } catch {
      // The lesson catalog remains usable when browser storage is unavailable.
    }
  }, [lessons])

  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredLessons = useMemo(
    () =>
      lessons.filter((lesson) => {
        const matchesLevel = activeLevel === 'all' || lesson.level === activeLevel
        const searchTarget = [
          lesson.level,
          String(lesson.lessonNumber),
          `${t.home.lesson} ${lesson.lessonNumber}`,
        ]
          .join(' ')
          .toLocaleLowerCase()

        return matchesLevel && (!normalizedSearch || searchTarget.includes(normalizedSearch))
      }),
    [activeLevel, lessons, normalizedSearch, t.home.lesson]
  )

  const availableCount = lessons.filter((lesson) => lesson.startPath).length
  const lastVisited = lessons.find(
    (lesson) => lesson.lessonNumber === lastVisitedLesson && lesson.startPath
  )

  return (
    <main className="home-page">
      <div className="home-container">
        <header className="home-topbar">
          <Link href="/" className="home-brand" aria-label="Minna no Nihongo home">
            <img src="/JL/logo.png" alt="" className="app-logo" />
            <span>JL Study</span>
          </Link>
          <div className="home-language-switcher">
            <LanguageSwitcher />
          </div>
        </header>

        <section className="home-hero">
          <p className="home-eyebrow">JAPANESE LEARNING</p>
          <h1>Minna no Nihongo</h1>
          <p className="subtitle">{t.home.selectLesson}</p>
          <div className="home-catalog-summary">
            <strong>{availableCount} / {lessons.length}</strong>
            <span>{t.home.availableSummary}</span>
          </div>
        </section>

        {lastVisited?.startPath && (
          <Link href={lastVisited.startPath} className="continue-learning-card">
            <span className="continue-learning-label">{t.home.continueLearning}</span>
            <span className="continue-learning-lesson">
              {t.common.lesson} {lastVisited.lessonNumber}
            </span>
            <span className="continue-learning-action">{t.common.continue} →</span>
          </Link>
        )}

        <section className="home-catalog" aria-label={t.home.filterByLevel}>
          <div className="home-catalog-toolbar">
            <label className="home-search">
              <span className="home-search-label">{t.home.searchLabel}</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.home.searchPlaceholder}
                aria-label={t.home.searchLabel}
              />
            </label>

            <div className="home-level-filters" role="group" aria-label={t.home.filterByLevel}>
              {LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  className={`home-filter-button ${activeLevel === level.value ? 'active' : ''}`}
                  onClick={() => setActiveLevel(level.value)}
                  aria-pressed={activeLevel === level.value}
                >
                  {level.value === 'all' ? t.home.allLevels : level.label}
                </button>
              ))}
            </div>
          </div>

          {filteredLessons.length === 0 ? (
            <p className="home-empty-state" role="status">{t.home.noResults}</p>
          ) : (
            LEVEL_ORDER.filter((level) => activeLevel === 'all' || activeLevel === level).map((level) => {
              const levelLessons = filteredLessons.filter((lesson) => lesson.level === level)
              if (levelLessons.length === 0) return null

              const readyInLevel = levelLessons.filter((lesson) => lesson.startPath).length

              return (
                <section className="level-section" key={level}>
                  <div className="level-heading">
                    <h2 className="level-title">{level}</h2>
                    <span className="level-count">
                      {readyInLevel} / {levelLessons.length} {t.home.available}
                    </span>
                  </div>

                  <div className="lessons-grid">
                    {levelLessons.map((lesson) => {
                      const cardContent = (
                        <>
                          <div className="lesson-card-heading">
                            <span className="lesson-card-number">
                              {t.home.lesson} {lesson.lessonNumber}
                            </span>
                            <span className={`lesson-status ${lesson.startPath ? 'ready' : 'pending'}`}>
                              {lesson.startPath ? t.home.available : t.home.comingSoon}
                            </span>
                          </div>
                          <p className="lesson-card-meta">
                            {lesson.sections.length > 0
                              ? lesson.sections.map((section) => t.navigation[section]).join(' · ')
                              : t.home.notAvailableYet}
                          </p>
                        </>
                      )

                      return lesson.startPath ? (
                        <Link
                          key={lesson.lessonNumber}
                          href={lesson.startPath}
                          className="lesson-card"
                        >
                          {cardContent}
                        </Link>
                      ) : (
                        <div
                          key={lesson.lessonNumber}
                          className="lesson-card unavailable"
                          aria-disabled="true"
                        >
                          {cardContent}
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })
          )}
        </section>
      </div>
      <AlphabetButton />
    </main>
  )
}
