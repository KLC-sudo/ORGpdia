import React, { useRef, useCallback } from 'react';
import { useContent } from '../ContentContext';

const AboutSection: React.FC = () => {
  const { content } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const layersRef = useRef<(SVGGElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const targetX = useRef(0);
  const targetY = useRef(0);

  const setLayerRef = useCallback((el: SVGGElement | null, index: number) => {
    layersRef.current[index] = el;
  }, []);

  const applyTransforms = useCallback((active: boolean) => {
    layersRef.current.forEach((layer) => {
      if (!layer) return;
      if (!active) {
        layer.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg) scale(1)';
        return;
      }
      const depth = parseFloat(layer.getAttribute('data-depth') || '16');
      const rot = parseFloat(layer.getAttribute('data-rotate') || '5');
      const tx = (targetX.current * depth).toFixed(2);
      const ty = (targetY.current * depth).toFixed(2);
      const deg = ((targetX.current - targetY.current) * rot).toFixed(2);
      layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${deg}deg) scale(1.04)`;
    });
    rafRef.current = null;
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    targetX.current = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY.current = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(() => applyTransforms(true));
    }
  }, [applyTransforms]);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    applyTransforms(false);
  }, [applyTransforms]);

  return (
    <section
      id="about"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden"
    >
      {/* Geometric Background Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <svg className="w-full h-full" viewBox="0 0 1280 760" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* Top-left */}
          <g ref={(el) => setLayerRef(el, 0)} data-depth="22" data-rotate="6" className="about-geo-layer" style={{ transform: 'translate3d(0px,0px,0px) rotate(0deg) scale(1)' }}>
            <g opacity="0.24">
              <rect x="76" y="76" width="108" height="108" rx="12" transform="rotate(45 130 130)" stroke="var(--color-pdi-primary-container)" strokeWidth="1.75" fill="var(--color-pdi-surface-variant)" fillOpacity="0.25" />
              <rect x="98" y="98" width="64" height="64" rx="8" transform="rotate(45 130 130)" stroke="var(--color-pdi-primary)" strokeWidth="1.5" />
              <circle cx="130" cy="130" r="96" stroke="var(--color-pdi-outline-variant)" strokeWidth="1.5" strokeDasharray="6 6" />
            </g>
          </g>
          {/* Top-right */}
          <g ref={(el) => setLayerRef(el, 1)} data-depth="-26" data-rotate="-8" className="about-geo-layer" style={{ transform: 'translate3d(0px,0px,0px) rotate(0deg) scale(1)' }}>
            <g opacity="0.22">
              <polygon points="1130,68 1196,106 1196,182 1130,220 1064,182 1064,106" stroke="var(--color-pdi-primary-container)" strokeWidth="1.75" fill="var(--color-pdi-surface-variant)" fillOpacity="0.2" />
              <polygon points="1130,96 1172,120 1172,168 1130,192 1088,168 1088,120" stroke="var(--color-pdi-primary)" strokeWidth="1.5" />
            </g>
          </g>
          {/* Bottom-left */}
          <g ref={(el) => setLayerRef(el, 2)} data-depth="18" data-rotate="-5" className="about-geo-layer" style={{ transform: 'translate3d(0px,0px,0px) rotate(0deg) scale(1)' }}>
            <g opacity="0.22">
              <rect x="64" y="510" width="76" height="76" rx="10" stroke="var(--color-pdi-primary-container)" strokeWidth="1.75" />
              <rect x="116" y="562" width="76" height="76" rx="10" stroke="var(--color-pdi-primary)" strokeWidth="1.5" fill="var(--color-pdi-surface-variant)" fillOpacity="0.28" />
              <polygon points="78,668 128,596 178,668" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" fill="none" />
            </g>
          </g>
          {/* Bottom-right */}
          <g ref={(el) => setLayerRef(el, 3)} data-depth="-20" data-rotate="7" className="about-geo-layer" style={{ transform: 'translate3d(0px,0px,0px) rotate(0deg) scale(1)' }}>
            <g opacity="0.24">
              <circle cx="1145" cy="590" r="104" stroke="var(--color-pdi-outline-variant)" strokeWidth="1.75" strokeDasharray="8 6" />
              <circle cx="1145" cy="590" r="68" stroke="var(--color-pdi-primary-container)" strokeWidth="1.75" fill="var(--color-pdi-surface-variant)" fillOpacity="0.2" />
              <circle cx="1145" cy="590" r="28" stroke="var(--color-pdi-primary)" strokeWidth="1.5" />
            </g>
          </g>
        </svg>
      </div>

      <div className="max-w-4xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl relative z-10">
        <div className="text-center flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.about.title}</h2>
          <p className="font-body text-body-lg text-pdi-on-surface-variant">{content.about.subtitle}</p>
        </div>

        <div className="flex flex-col gap-gutter-lg">
          <article className="bg-pdi-surface-container-lowest rounded-lg p-gutter-xl shadow-sm border border-pdi-outline-variant/40 flex flex-col gap-gutter-md">
            <h3 className="font-headline text-headline-md text-pdi-on-surface">Who We Are</h3>
            <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty whitespace-pre-line">{content.about.whoWeAre}</p>
          </article>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            <article className="bg-pdi-surface-container-lowest rounded-lg p-gutter-xl shadow-sm border border-pdi-outline-variant/40 flex flex-col gap-gutter-md">
              <h3 className="font-headline text-headline-md text-pdi-on-surface">Our Mission</h3>
              <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty whitespace-pre-line">{content.about.mission}</p>
            </article>
            <article className="bg-pdi-surface-container-lowest rounded-lg p-gutter-xl shadow-sm border border-pdi-outline-variant/40 flex flex-col gap-gutter-md">
              <h3 className="font-headline text-headline-md text-pdi-on-surface">Our Vision</h3>
              <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty whitespace-pre-line">{content.about.vision}</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;