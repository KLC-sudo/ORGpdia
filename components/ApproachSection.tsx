import React from 'react';
import { useContent } from '../ContentContext';
import IconRenderer from './IconRenderer';

const ApproachSection: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="strategic-approach">
      <div className="max-w-4xl mx-auto px-page-margin py-section text-center flex flex-col items-center gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.approachTitle}</h2>
          <p className="font-body text-body-lg text-pdi-on-surface-variant whitespace-pre-line">{content.approachSubtitle}</p>
        </div>

        {content.approach.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-gutter-sm max-w-2xl">
            <div className="w-16 h-16 rounded-full bg-pdi-surface-variant border border-pdi-outline-variant/50 shadow-sm flex items-center justify-center text-pdi-primary-container shrink-0">
              <IconRenderer iconName={item.icon} className="w-8 h-8" />
            </div>
            <div className="text-center">
              <h3 className="font-headline text-title-lg text-pdi-on-surface mb-gutter-xs">{item.title}</h3>
              <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty whitespace-pre-line">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ApproachSection;