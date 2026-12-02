import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getChapterNavOffset, scrollToTarget } from '../lib/embedScroll';
import styles from './TableOfContents.module.css';

type ChapterId = 'chapter-1' | 'chapter-2' | 'chapter-3';

interface Section {
  id: string;
  label: string;
  number: string;
}

interface Chapter {
  id: ChapterId;
  title: string;
  subtitle: string;
  sections: Section[];
}

interface TableOfContentsProps {
  chapters: Chapter[];
  currentChapter: ChapterId;
  setCurrentChapter: (chapter: ChapterId) => void;
  activeSection: string;
  setActiveSection: (id: string) => void;
  visibleSections: Section[];
  currentView: 'portal' | 'resources' | 'glossary';
  onNavigatePortal: () => void;
  onNavigateResources: () => void;
  onNavigateGlossary: () => void;
}

export function TableOfContents({
  chapters,
  currentChapter,
  setCurrentChapter,
  activeSection,
  setActiveSection,
  visibleSections,
  currentView,
  onNavigatePortal,
  onNavigateResources,
  onNavigateGlossary
}: TableOfContentsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const activeChapter = chapters.find((chapter) => chapter.id === currentChapter);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentChapter, currentView]);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  };

  const chooseFromMenu = (action: () => void) => {
    closeMenu();
    action();
  };

  const scrollToSection = (id: string, behavior: ScrollBehavior = 'smooth') => {
    const element = document.getElementById(id);
    if (!element) {
      return;
    }

    // Full-height embeds may leave scrolling to the host page.
    setActiveSection(id);
    scrollToTarget(element, getChapterNavOffset(), behavior);
  };

  const navButtonClass = (isActive: boolean) =>
    currentView !== 'portal'
      ? `rounded-full px-5 py-3 text-sm font-semibold transition-all ${
          isActive
            ? 'shadow-sm'
            : 'shadow-sm hover:bg-slate-50'
        }`
      : `rounded-full px-5 py-3 text-sm font-semibold transition-all ${
          isActive
            ? 'border border-cyan-300/80 bg-gradient-to-r from-cyan-200 to-blue-200 text-slate-950 shadow-md shadow-cyan-200/60'
            : 'border border-slate-400/70 bg-slate-900 text-slate-100 shadow-sm hover:bg-slate-800'
        }`;

  return (
    <section
      id="chapter-nav"
      className={`${styles.bar} sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 shadow-md backdrop-blur`}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) closeMenu();
      }}
    >
      <div className={`${styles.desktop} mx-auto max-w-7xl px-4 py-4 sm:px-6`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <a
                href="https://renewable-energy.mit.edu/geothermal-energy-networks"
                target="_top"
                className="inline-block rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700 hover:bg-cyan-100"
              >
                GEN Homepage
              </a>
              <h2 className="text-lg font-bold text-slate-950 sm:text-xl">
                {currentView === 'resources' ? (
                  <>
                    Resource Library <span className="text-slate-500">/ Browse all portal materials</span>
                  </>
                ) : currentView === 'glossary' ? (
                  <>
                    Glossary <span className="text-slate-500">/ Key geothermal terms</span>
                  </>
                ) : (
                  <>
                    {activeChapter?.title} <span className="text-slate-600">/ {activeChapter?.subtitle}</span>
                  </>
                )}
              </h2>
            </div>

            <nav className="flex items-center gap-3" aria-label="Chapters and portal pages">
              {currentView === 'portal' ? (
                <>
                  {chapters.map((chapter) => {
                    const isActive = chapter.id === currentChapter;

                    return (
                      <motion.button
                        key={chapter.id}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setCurrentChapter(chapter.id)}
                        className={navButtonClass(isActive)}
                      >
                        {chapter.title}
                      </motion.button>
                    );
                  })}

                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onNavigateResources}
                    className={navButtonClass(false)}
                  >
                    Resources
                  </motion.button>

                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onNavigateGlossary}
                    className={navButtonClass(false)}
                  >
                    Glossary
                  </motion.button>
                </>
              ) : (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onNavigatePortal}
                  className={navButtonClass(true)}
                  style={{
                    backgroundColor: '#0b5f22',
                    color: '#ffffff',
                    border: '1px solid #0b5f22',
                    boxShadow: '0 8px 20px -14px rgba(11, 95, 34, 0.65)',
                  }}
                >
                  Back To Portal
                </motion.button>
              )}
            </nav>
          </div>

          {currentView === 'portal' ? (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
              {visibleSections.map((section) => {
                const isActive = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`rounded-full border px-3.5 py-2 text-sm font-medium shadow-sm transition ${
                      isActive
                        ? 'border-cyan-300/70 bg-cyan-100 text-slate-950 shadow-cyan-950/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-semibold">{section.number}</span> {section.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-600">
              {currentView === 'resources'
                ? 'Browse the full research library by chapter or keyword.'
                : 'Browse glossary terms and definitions from the shared Airtable glossary.'}
            </div>
          )}
      </div>

      <div className={styles.compact}>
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="chapter-menu"
          onClick={() => {
            if (!menuOpen && (menuButton.current?.getBoundingClientRect().top ?? 0) > 8) {
              const start = document.getElementById('chapter-nav-start');
              if (start) scrollToTarget(start, 0, 'auto');
            }
            setMenuOpen(!menuOpen);
          }}
        >
          <span className={styles.menuTitle}>
            {currentView === 'portal' ? `${activeChapter?.title} / ${activeChapter?.subtitle}` : currentView === 'resources' ? 'Resource Library' : 'Glossary'}
          </span>
          <span className={styles.menuLabel}>Browse <ChevronDown size={16} aria-hidden="true" /></span>
        </button>

        <nav
          className={styles.menu}
          id="chapter-menu"
          aria-label="Portal navigation"
          hidden={!menuOpen}
        >
          {currentView === 'portal' && (
            <>
              <h3>Sections</h3>
              <ul>
                {visibleSections.map(({ id, number, label }) => (
                  <li key={id}>
                    <button type="button" aria-current={id === activeSection ? 'location' : undefined}
                      onClick={() => chooseFromMenu(() => scrollToSection(id, 'auto'))}>
                      <span>{number}</span> {label}
                    </button>
                  </li>
                ))}
              </ul>
              <h3>Chapters</h3>
              <ul>
                {chapters.map(({ id, title, subtitle }) => (
                  <li key={id}>
                    <button type="button" aria-current={id === currentChapter ? 'true' : undefined}
                      onClick={() => chooseFromMenu(() => setCurrentChapter(id))}>
                      <span>{title}</span> {subtitle}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <ul className={styles.portalLinks}>
            {currentView === 'portal' ? (
              <>
                <li><button type="button" onClick={() => chooseFromMenu(onNavigateResources)}>Resources</button></li>
                <li><button type="button" onClick={() => chooseFromMenu(onNavigateGlossary)}>Glossary</button></li>
              </>
            ) : (
              <li><button type="button" onClick={() => chooseFromMenu(onNavigatePortal)}>Back To Portal</button></li>
            )}
            <li><a href="https://renewable-energy.mit.edu/geothermal-energy-networks" target="_top">GEN Homepage</a></li>
          </ul>
        </nav>
      </div>
    </section>
  );
}
