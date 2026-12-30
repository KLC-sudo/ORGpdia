import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useContent } from '../ContentContext';

/* ─── Background Pattern Components ──────────────────────────────── */
const Pattern1: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <pattern id="hp1" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M 0 5 L 80 5 M 0 15 L 80 15 M 0 25 L 80 25 M 0 35 L 80 35 M 0 45 L 80 45 M 0 55 L 80 55 M 0 65 L 80 65 M 0 75 L 80 75" stroke="var(--color-pdi-primary-container)" strokeWidth="1" opacity="0.5" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="url(#hp1)" />
  </svg>
);

const Pattern2: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <pattern id="hp2" x="10" y="10" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="10" cy="10" r="2" fill="var(--color-pdi-primary-container)" opacity="0.4" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="url(#hp2)" />
  </svg>
);

const Pattern3: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <pattern id="hp3" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 0,10 L 10,0 M 10,20 L 20,10" stroke="var(--color-pdi-primary-container)" strokeWidth="1" opacity="0.5" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#hp3)" />
  </svg>
);

const Pattern4: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <pattern id="hp4" width="50" height="50" patternUnits="userSpaceOnUse">
        <circle cx="25" cy="25" r="10" stroke="var(--color-pdi-primary-container)" strokeWidth="1" fill="none" opacity="0.4" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#hp4)" />
  </svg>
);

const Pattern5: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <pattern id="hp5" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
        <path d="M 0 0 L 15 30 L 30 0 Z" fill="var(--color-pdi-primary-container)" opacity="0.3" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="url(#hp5)" />
  </svg>
);

const Pattern6: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <pattern id="hp6" width="25" height="25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M 12.5 0 L 12.5 25 M 0 12.5 L 25 12.5" stroke="var(--color-pdi-primary-container)" strokeWidth="1" opacity="0.4" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="url(#hp6)" />
  </svg>
);

const backgroundPatterns = [
  Pattern1, Pattern2, Pattern3, Pattern4, Pattern5, Pattern6
];

/* ─── Fallback slide data ─────────────────────────────────────────── */
const fallbackSlides = [
  { title: 'Teacher Training & Capacity Development', description: 'Equipping educators, school leaders, and policy stakeholders with continuous professional development, learner-centred pedagogy, and sustainable systems support.' },
  { title: 'Early Childhood Development', description: 'Advancing inclusive, play-based early years curricula, caregiver engagement, and nurturing learning environments that build lifelong foundations.' },
  { title: 'Maternal Health', description: 'Strengthening community maternal health literacy, frontline health worker capacity, and evidence-led advocacy for safe, equitable maternal care.' }
];

/* ─── HeroSection ─────────────────────────────────────────────────── */
const HeroSection: React.FC = () => {
  const { content } = useContent();
  const [currentIndex, setCurrentIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const slides = content.services.length >= 3 ? content.services : fallbackSlides;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
  }, [slides.length, stopTimer]);

  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [startTimer, stopTimer]);

  const handleTabClick = (index: number) => {
    setCurrentIndex(index);
    stopTimer();
    startTimer();
  };

  return (
    <section id="rolling-hero" className="bg-pdi-surface-container-lowest border-b border-pdi-outline-variant/40 relative overflow-hidden min-h-screen">
      {/* Background Patterns Slideshow — cycles through each service index */}
      {backgroundPatterns.map((PatternComponent, index) => (
        <div
          key={index}
          className="absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out"
          style={{ opacity: index === currentIndex % backgroundPatterns.length ? 1 : 0 }}
        >
          <PatternComponent className="w-full h-full" />
        </div>
      ))}

      {/* Progress bar — tied to hero only NOT scroll */}
      <div className="absolute top-0 left-0 h-1 w-full z-20">
        <div
          key={currentIndex}
          className="h-full bg-pdi-primary-container animate-slide-progress"
        />
      </div>

      <div className="max-w-4xl mx-auto px-page-margin py-20 relative z-10 flex flex-col items-center text-center gap-gutter-lg min-h-[400px] justify-center">
        {/* Slide Content */}
        <div className="grid w-full items-center">
          {slides.map((slide, index) => (
            <div
              key={index}
              className="hero-slide-layer col-start-1 row-start-1 flex flex-col items-center justify-center gap-gutter-md"
              style={{
                opacity: index === currentIndex ? 1 : 0,
                visibility: index === currentIndex ? 'visible' : 'hidden',
                pointerEvents: index === currentIndex ? 'auto' : 'none'
              }}
            >
              <h1 className="font-display text-display-lg max-sm:text-display-lg-mobile text-pdi-primary-container text-balance">
                {slide.title}
              </h1>
              <p className="font-body text-body-lg text-pdi-on-surface-variant max-w-2xl text-pretty">
                {slide.description}
              </p>
            </div>
          ))}
        </div>

        {/* CTA + Tab Controls */}
        <div className="flex flex-col items-center gap-gutter-lg pt-gutter-xs">
          <a
            href="#what-we-do"
            className="inline-flex items-center justify-center rounded-full bg-pdi-primary-container text-pdi-on-primary-container px-gutter-xl py-gutter-sm font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-pdi-primary"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('what-we-do')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Learn More
          </a>

          <div role="tablist" aria-label="Highlight focus areas" className="flex items-center justify-center gap-gutter-sm">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === currentIndex}
                aria-label={`Slide ${index + 1}`}
                onClick={() => handleTabClick(index)}
                className={`w-8 h-2 rounded-full transition-all duration-500 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdi-primary ${
                  index === currentIndex
                    ? 'bg-pdi-primary-container opacity-100 scale-x-100'
                    : 'bg-pdi-outline-variant opacity-55 scale-x-50 hover:opacity-85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;