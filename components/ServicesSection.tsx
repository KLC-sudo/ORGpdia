import React from 'react';
import { useContent } from '../ContentContext';

const iconMap: Record<string, string> = {
  school: 'school',
  child_care: 'child_care',
  favorite: 'favorite',
  BookOpenIcon: 'menu_book',
  BeakerIcon: 'science',
  AcademicCapIcon: 'school',
  GlobeIcon: 'public',
  LightBulbIcon: 'lightbulb',
  HeartIcon: 'favorite',
  UserGroupIcon: 'groups',
  SparklesIcon: 'auto_awesome'
};

const ServicesSection: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="what-we-do" className="bg-pdi-surface-container-lowest border-y border-pdi-outline-variant/40">
      <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
        <div className="text-center flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.servicesTitle}</h2>
          <p className="font-body text-body-lg text-pdi-on-surface-variant whitespace-pre-line">{content.servicesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {content.services.map((service, index) => (
            <article
              key={index}
              className="group relative overflow-hidden bg-pdi-surface rounded-lg p-gutter-xl border border-pdi-outline-variant/40 flex flex-col gap-gutter-md h-full transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-md hover:border-pdi-primary-container/45 hover:bg-pdi-surface-container-lowest motion-reduce:hover:translate-y-0"
            >
              {/* Hover accent bar */}
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-pdi-primary-container origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out motion-reduce:transition-none" />

              {/* Icon */}
              <div className="w-12 h-12 rounded-md bg-pdi-surface-variant flex items-center justify-center text-pdi-primary-container shrink-0 transition-all duration-300 ease-out group-hover:bg-pdi-primary-container group-hover:text-pdi-on-primary-container group-hover:scale-105 motion-reduce:group-hover:scale-100">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {iconMap[service.icon] || service.icon || 'school'}
                </span>
              </div>

              <h3 className="font-headline text-title-lg text-pdi-on-surface text-balance transition-colors duration-300 ease-out group-hover:text-pdi-primary-container">
                {service.title}
              </h3>
              <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty flex-1">
                {service.description}
              </p>

              {/* Decorative corner SVG */}
              <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className="w-24 h-24 absolute -bottom-4 -right-4 pointer-events-none opacity-0 scale-90 group-hover:opacity-20 group-hover:scale-100 transition-all duration-500 ease-out motion-reduce:transition-none">
                <circle cx="64" cy="64" r="28" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" strokeDasharray="5 5" />
                <rect x="46" y="46" width="36" height="36" rx="8" stroke="var(--color-pdi-primary)" strokeWidth="1.5" />
              </svg>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;