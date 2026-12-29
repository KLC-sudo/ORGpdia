import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useContent } from '../ContentContext';

/* ─── Animated SVG Backgrounds ────────────────────────────────────── */

const HeroBgTeacher: React.FC = () => (
  <svg className="w-full h-full" viewBox="0 0 1280 520" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g className="anim-orbit-slow" opacity="0.22">
      <circle cx="190" cy="260" r="140" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" strokeDasharray="8 8" />
      <circle cx="190" cy="260" r="95" stroke="var(--color-pdi-outline-variant)" strokeWidth="1.5" />
    </g>
    <g className="anim-float-slow" opacity="0.28">
      <circle cx="190" cy="120" r="8" fill="var(--color-pdi-primary-container)" />
      <circle cx="310" cy="210" r="6" fill="var(--color-pdi-primary)" />
      <circle cx="110" cy="340" r="10" stroke="var(--color-pdi-primary-container)" strokeWidth="2" fill="var(--color-pdi-surface-variant)" />
      <path d="M190 120 L310 210 L110 340 Z" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" strokeDasharray="4 4" />
    </g>
    <g className="anim-float-reverse" opacity="0.25">
      <path d="M980 140 C1020 120, 1060 120, 1090 145 L1090 250 C1060 230, 1020 230, 980 250 Z" stroke="var(--color-pdi-primary-container)" strokeWidth="2" fill="var(--color-pdi-surface-variant)" fillOpacity="0.35" />
      <path d="M1090 145 C1120 120, 1160 120, 1200 140 L1200 250 C1160 230, 1120 230, 1090 250 Z" stroke="var(--color-pdi-primary-container)" strokeWidth="2" fill="var(--color-pdi-surface-variant)" fillOpacity="0.2" />
      <circle cx="1090" cy="105" r="16" stroke="var(--color-pdi-primary)" strokeWidth="2" />
    </g>
    <g className="anim-pulse-gentle" opacity="0.2">
      <circle cx="1040" cy="370" r="56" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" />
      <circle cx="1130" cy="390" r="34" stroke="var(--color-pdi-outline-variant)" strokeWidth="2" />
    </g>
  </svg>
);

const HeroBgECD: React.FC = () => (
  <svg className="w-full h-full" viewBox="0 0 1280 520" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g className="anim-float-slow" opacity="0.26">
      <rect x="110" y="130" width="68" height="68" rx="14" stroke="var(--color-pdi-primary-container)" strokeWidth="2" fill="var(--color-pdi-surface-variant)" fillOpacity="0.35" />
      <rect x="195" y="185" width="54" height="54" rx="12" stroke="var(--color-pdi-primary)" strokeWidth="2" />
      <circle cx="155" cy="275" r="32" stroke="var(--color-pdi-primary-container)" strokeWidth="2" strokeDasharray="6 6" />
    </g>
    <g className="anim-float-reverse" opacity="0.26">
      <path d="M1010 350 C1010 260, 1080 220, 1090 150 C1100 220, 1170 260, 1170 350" stroke="var(--color-pdi-primary-container)" strokeWidth="2" fill="none" />
      <path d="M1090 280 C1050 250, 1010 245, 990 215 C1030 215, 1065 235, 1090 280 Z" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" fill="var(--color-pdi-surface-variant)" fillOpacity="0.4" />
      <path d="M1090 245 C1130 215, 1170 210, 1190 180 C1150 180, 1115 200, 1090 245 Z" stroke="var(--color-pdi-primary)" strokeWidth="1.5" fill="var(--color-pdi-surface-variant)" fillOpacity="0.3" />
    </g>
    <g className="anim-pulse-gentle" opacity="0.24">
      <circle cx="260" cy="360" r="46" stroke="var(--color-pdi-outline-variant)" strokeWidth="2" />
      <circle cx="960" cy="140" r="24" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" />
    </g>
  </svg>
);

const HeroBgMaternal: React.FC = () => (
  <svg className="w-full h-full" viewBox="0 0 1280 520" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g className="anim-pulse-gentle" opacity="0.25">
      <circle cx="200" cy="250" r="120" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" />
      <circle cx="200" cy="250" r="82" stroke="var(--color-pdi-outline-variant)" strokeWidth="2" />
      <circle cx="200" cy="250" r="44" fill="var(--color-pdi-surface-variant)" fillOpacity="0.5" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" />
    </g>
    <g className="anim-float-slow" opacity="0.28">
      <path d="M60 390 L220 390 L245 350 L275 425 L305 325 L335 410 L360 390 L500 390" stroke="var(--color-pdi-primary-container)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g className="anim-float-reverse" opacity="0.26">
      <path d="M1020 330 C980 260, 1020 160, 1100 150 C1180 140, 1220 230, 1170 310 C1140 355, 1070 365, 1020 330 Z" stroke="var(--color-pdi-primary-container)" strokeWidth="2" fill="var(--color-pdi-surface-variant)" fillOpacity="0.3" />
      <circle cx="1100" cy="235" r="36" stroke="var(--color-pdi-primary)" strokeWidth="2" />
      <circle cx="1005" cy="145" r="14" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" />
    </g>
  </svg>
);

const bgComponents = [HeroBgTeacher, HeroBgECD, HeroBgMaternal];

/* ─── Fallback slide data when content.services doesn't match ──────── */
const fallbackSlides = [
  { title: 'Teacher Training & Capacity Development', description: 'Equipping educators, school leaders, and policy stakeholders with continuous professional development, learner-centred pedagogy, and sustainable systems support.' },
  { title: 'Early Childhood Development', description: 'Advancing inclusive, play-based early years curricula, caregiver engagement, and nurturing learning environments that build lifelong foundations.' },
  { title: 'Maternal Health', description: 'Strengthening community maternal health literacy, frontline health worker capacity, and evidence-led advocacy for safe, equitable maternal care.' }
];

/* ─── HeroSection ─────────────────────────────────────────────────── */
const HeroSection: React.FC = () => {
  const { content } = useContent();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);

  const slides = content.services.length >= 3 ? content.services : fallbackSlides;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    progressRef.current = 0;
    setProgress(0);
    timerRef.current = setInterval(() => {
      progressRef.current += 1;
      setProgress(progressRef.current);
      if (progressRef.current >= 100) {
        progressRef.current = 0;
        setProgress(0);
        setCurrentIndex((prev) => (prev + 1) % slides.length);
      }
    }, 50); // 100 * 50ms = 5000ms total
  }, [slides.length, stopTimer]);

  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [startTimer, stopTimer]);

  const handleTabClick = (index: number) => {
    setCurrentIndex(index);
    progressRef.current = 0;
    setProgress(0);
    stopTimer();
    startTimer();
  };

  return (
    <section id="rolling-hero" className="bg-pdi-surface-container-lowest border-b border-pdi-outline-variant/40 relative overflow-hidden">
      {/* Animated Background Layers */}
      {bgComponents.map((Bg, index) => (
        <div
          key={index}
          className="hero-bg-layer absolute inset-0 pointer-events-none overflow-hidden"
          style={{ opacity: index === currentIndex ? 1 : 0 }}
        >
          <Bg />
        </div>
      ))}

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
                {'title' in slide ? slide.title : (slide as any).title}
              </h1>
              <p className="font-body text-body-lg text-pdi-on-surface-variant max-w-2xl text-pretty">
                {'description' in slide ? slide.description : ''}
              </p>
            </div>
          ))}
        </div>

        {/* CTA + Tab Controls */}
        <div className="flex flex-col items-center gap-gutter-lg pt-gutter-xs">
          <a
            href="#what-we-do"
            className="inline-flex items-center justify-center rounded-full bg-pdi-primary-container text-pdi-on-primary-container px-gutter-xl py-gutter-sm font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-pdi-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdi-primary"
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