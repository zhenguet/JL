'use client';

import { AlphabetButton, AlphabetModal, Button } from '@/components';
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import { useI18n } from '@/i18n/context';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import type { LessonAvailability, LessonRoute } from '@/lib/lessonAvailability';
import './lesson.css';

export default function LessonLayoutClient({
  children,
  params,
  availableLessons,
}: {
  children: ReactNode;
  params: { lessonNumber: string };
  availableLessons: LessonAvailability[];
}) {
  const lessonNumber = params.lessonNumber;
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAlphabetModalOpen, setIsAlphabetModalOpen] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const checkScreenSize = () => {
      if (window.innerWidth > 768) {
        setIsMenuOpen(true);
      } else {
        setIsMenuOpen(false);
      }
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const currentLesson = Number.parseInt(lessonNumber, 10);
  const currentLessonData = availableLessons.find((lesson) => lesson.lessonNumber === currentLesson);
  const currentRoutes = new Set<LessonRoute>(currentLessonData?.routes ?? []);
  const menuItems = [
    { path: '/', label: t.navigation.home, isHome: true },
    { path: 'vocabulary', label: t.navigation.vocabulary },
    { path: 'grammar', label: t.navigation.grammar },
    { path: 'flashcard', label: t.navigation.flashcard },
    { path: 'exercise', label: t.navigation.exercise },
    { path: 'usage', label: t.navigation.usage },
    { path: 'quiz', label: t.navigation.quiz },
  ].filter((item) => item.isHome || currentRoutes.has(item.path as LessonRoute));

  const availableLessonNumbers = availableLessons.map((lesson) => lesson.lessonNumber);
  const prevLesson = [...availableLessonNumbers].reverse().find((lesson) => lesson < currentLesson) ?? null;
  const nextLesson = availableLessonNumbers.find((lesson) => lesson > currentLesson) ?? null;

  useEffect(() => {
    if (!Number.isInteger(currentLesson) || currentLesson < 1) return;
    try {
      window.localStorage.setItem('jl:lastLesson', String(currentLesson));
    } catch {
      // Remembering the last lesson is optional and must not block navigation.
    }
  }, [currentLesson]);

  const getPathForLesson = (lessonNum: number) => {
    const targetLesson = availableLessons.find((lesson) => lesson.lessonNumber === lessonNum);
    if (!targetLesson?.startPath) return '/';

    const pathParts = pathname.split('/').filter((part) => part !== '');
    const currentSection = pathParts[2] || 'vocabulary';

    if (currentSection === 'exercise' && targetLesson.routes.includes('exercise')) {
      const exerciseType = pathParts[3] || '';
      return `/lesson/${lessonNum}/exercise/${exerciseType}`;
    }

    if (targetLesson.routes.includes(currentSection as LessonRoute)) {
      return `/lesson/${lessonNum}/${currentSection}`;
    }

    return targetLesson.startPath;
  };

  return (
    <div className={`lesson-page ${isMenuOpen ? 'menu-open' : ''}`}>
      <header className="lesson-header-bar">
        <Button
          variant="primary"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          aria-controls="lesson-sidebar"
          className="lesson-menu-toggle"
        >
          {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </Button>
        <div className="lesson-header-logo-container">
          <Link href="/" className="lesson-header-logo-link">
            <img src="/JL/logo.png" alt="Home" className="lesson-logo" />
          </Link>
          <h1 className="lesson-header-title">
            {t.common.lesson} {lessonNumber}
          </h1>
        </div>
        <div className="lesson-header-language-container">
          <LanguageSwitcher />
        </div>
      </header>
      {isMenuOpen && (
        <div
          className="lesson-menu-overlay"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
      <aside id="lesson-sidebar" className={`lesson-sidebar ${isMenuOpen ? 'open' : ''}`}>
        <div className="lesson-sidebar-header">
          <Button
            variant="secondary"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Toggle menu"
            className="lesson-sidebar-menu-toggle"
          >
            <CloseIcon />
          </Button>
          <div className="lesson-sidebar-header-logo-container">
            <Link href="/" className="lesson-sidebar-header-logo-link">
              <img src="/JL/logo.png" alt="Home" className="lesson-logo" />
            </Link>
            <h2 className="lesson-sidebar-title">
              {t.common.lesson} {lessonNumber}
            </h2>
          </div>
        </div>
        <div className="lesson-sidebar-content">
          <nav className="lesson-sidebar-nav">
            {menuItems.map((item) => {
              const href = item.isHome
                ? item.path
                : `/lesson/${lessonNumber}/${item.path}`;
              const isActive = item.isHome
                ? pathname === '/'
                : item.path === 'exercise'
                ? pathname.startsWith(href)
                : pathname === href;
              return (
                <Link
                  key={item.path}
                  href={href}
                  className={`lesson-sidebar-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    if (window.innerWidth <= 768) {
                      setIsMenuOpen(false);
                    }
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              className="lesson-sidebar-item lesson-sidebar-alphabet-btn"
              onClick={() => {
                setIsAlphabetModalOpen(true);
                if (window.innerWidth <= 768) {
                  setIsMenuOpen(false);
                }
              }}
            >
              {t.alphabet.alphabet}
            </button>
          </nav>
        </div>
        <div className="lesson-sidebar-footer">
          <div className="lesson-sidebar-navigation">
            {prevLesson ? (
              <Button
                variant="nav"
                component={Link}
                href={getPathForLesson(prevLesson)}
                className="lesson-sidebar-arrow-btn"
                onClick={(e) => {
                  if (window.innerWidth <= 768) {
                    setIsMenuOpen(false);
                  }
                }}
              >
                <ChevronLeftIcon />
              </Button>
            ) : (
              <Button variant="nav" disabled className="lesson-sidebar-arrow-btn">
                <ChevronLeftIcon />
              </Button>
            )}
            <Button variant="primary" disabled className="lesson-sidebar-current-lesson-btn">
              {t.common.lesson} {lessonNumber}
            </Button>
            {nextLesson ? (
              <Button
                variant="nav"
                component={Link}
                href={getPathForLesson(nextLesson)}
                className="lesson-sidebar-arrow-btn"
                onClick={(e) => {
                  if (window.innerWidth <= 768) {
                    setIsMenuOpen(false);
                  }
                }}
              >
                <ChevronRightIcon />
              </Button>
            ) : (
              <Button variant="nav" disabled className="lesson-sidebar-arrow-btn">
                <ChevronRightIcon />
              </Button>
            )}
          </div>
        </div>
      </aside>
      <div className={`lesson-container ${isMenuOpen ? 'menu-open' : ''}`}>
        <div className="lesson-header-wrapper">
          <div className="lesson-header">
            <div className="lesson-header-logo-container">
              <Link href="/" className="lesson-header-logo-link">
                <img src="/JL/logo.png" alt="Home" className="lesson-logo" />
              </Link>
              <h1 className="lesson-title">
                {t.common.lesson} {lessonNumber}
              </h1>
            </div>
            <div className="lesson-navigation">
              {prevLesson ? (
                <Button
                  variant="nav"
                  component={Link}
                  href={getPathForLesson(prevLesson)}
                >
                  ← {t.common.lesson} {prevLesson}
                </Button>
              ) : (
                <Button variant="nav" disabled>
                  ← {t.common.prev}
                </Button>
              )}
              {nextLesson ? (
                <Button
                  variant="nav"
                  component={Link}
                  href={getPathForLesson(nextLesson)}
                >
                  {t.common.lesson} {nextLesson} →
                </Button>
              ) : (
                <Button variant="nav" disabled>
                  {t.common.next} →
                </Button>
              )}
            </div>
          </div>

          <nav className="lesson-nav">
            {menuItems.map((item) => {
              const href = item.isHome ? item.path : `/lesson/${lessonNumber}/${item.path}`;
              const isActive = item.isHome
                ? pathname === '/'
                : item.path === 'exercise'
                  ? pathname.startsWith(href)
                  : pathname === href;
              return (
                <Link
                  key={item.path}
                  href={href}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="lesson-content">{children}</div>
      </div>

      <AlphabetButton />
      <AlphabetModal
        isOpen={isAlphabetModalOpen}
        onClose={() => setIsAlphabetModalOpen(false)}
      />
    </div>
  );
}
