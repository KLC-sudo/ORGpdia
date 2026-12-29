import React from 'react';
import { useContent } from '../ContentContext';

const iconMap: Record<string, string> = {
  AcademicCapIcon: 'school',
  GlobeIcon: 'public',
  UserGroupIcon: 'groups',
  HeartIcon: 'favorite',
  StarIcon: 'star',
  LightBulbIcon: 'lightbulb',
  SparklesIcon: 'auto_awesome',
  BookOpenIcon: 'menu_book',
  BeakerIcon: 'science'
};

const PartnersSection: React.FC = () => {
  const { content } = useContent();

  if (!content.partners || content.partners.length === 0) return null;

  return (
    <section id="partners" className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
      <div className="text-center flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.partnersTitle}</h2>
        <p className="font-body text-body-lg text-pdi-on-surface-variant whitespace-pre-line">{content.partnersSubtitle}</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-lg">
        {content.partners.map((partner, index) => (
          <div key={index} className="bg-pdi-surface-container-lowest p-gutter-lg rounded-lg shadow-sm border border-pdi-outline-variant/40 text-center flex flex-col items-center gap-gutter-md hover:shadow-md hover:border-pdi-primary-container/30 transition-all duration-300">
            <span className="material-symbols-outlined text-display-md text-pdi-primary" aria-hidden="true">
              {iconMap[partner.icon] || partner.icon || 'groups'}
            </span>
            <h4 className="font-label text-label-md text-pdi-on-surface">{partner.name}</h4>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PartnersSection;