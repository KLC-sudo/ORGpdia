import React from 'react';
import { useContent } from '../ContentContext';

const ApproachSection: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="strategic-approach" className="relative overflow-hidden">
      {/* Subtle Background Ripples */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden" aria-hidden="true">
        <div className="relative w-72 h-72 flex items-center justify-center translate-y-4">
          <span className="absolute inset-0 rounded-full border border-pdi-primary-container/25 anim-strategic-ripple" />
          <span className="absolute inset-0 rounded-full border border-pdi-primary-container/20 anim-strategic-ripple" style={{ animationDelay: '1.6s' }} />
          <span className="absolute inset-0 rounded-full border border-pdi-outline-variant/45 anim-strategic-ripple" style={{ animationDelay: '3.2s' }} />
          <span className="absolute w-44 h-44 rounded-full border border-dashed border-pdi-outline-variant/35" />
          <span className="absolute w-64 h-64 rounded-full border border-pdi-outline-variant/20" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-page-margin py-section text-center flex flex-col items-center gap-gutter-lg relative z-10">
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.approachTitle}</h2>
          <p className="font-body text-body-lg text-pdi-on-surface-variant whitespace-pre-line">{content.approachSubtitle}</p>
        </div>

        {content.approach.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-gutter-sm max-w-md">
            <div className="w-24 h-24 rounded-full bg-pdi-surface-variant border border-pdi-outline-variant/50 shadow-sm flex items-center justify-center text-pdi-primary-container anim-strategic-pulse">
              <span className="material-symbols-outlined text-display-md" aria-hidden="true">
                {item.icon === 'BeakerIcon' ? 'hub' : item.icon === 'AcademicCapIcon' ? 'school' : item.icon === 'LightBulbIcon' ? 'lightbulb' : item.icon || 'hub'}
              </span>
            </div>
            <h3 className="font-headline text-title-lg text-pdi-on-surface">{item.title}</h3>
            <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ApproachSection;