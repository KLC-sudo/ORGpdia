import React from 'react';
import { useContent } from '../ContentContext';
import type { TeamMember } from '../types';

const TeamMemberCard: React.FC<{ member: TeamMember }> = ({ member }) => (
  <article className="group relative overflow-hidden bg-pdi-surface-container-lowest rounded-lg p-gutter-xl shadow-sm border border-pdi-outline-variant/40 flex flex-col items-center text-center gap-gutter-md h-full transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-md hover:border-pdi-primary-container/45 motion-reduce:hover:translate-y-0">
    {/* Top accent */}
    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-pdi-primary-container origin-center scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out motion-reduce:transition-none" />

    {/* Avatar */}
    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-pdi-outline-variant/50 shrink-0 transition-all duration-300 ease-out group-hover:scale-105 group-hover:border-pdi-primary-container/60 group-hover:ring-4 group-hover:ring-pdi-surface-variant motion-reduce:group-hover:scale-100">
      {member.image ? (
        <img
          src={member.image}
          alt={member.name}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const el = e.currentTarget.parentElement;
            if (el) {
              const initials = member.name.split(' ').map(n => n[0]).slice(0, 2).join('');
              const span = document.createElement('span');
              span.className = 'text-pdi-primary font-bold text-2xl';
              span.textContent = initials;
              el.appendChild(span);
            }
          }}
        />
      ) : (
        <span className="text-pdi-primary font-bold text-2xl flex items-center justify-center w-full h-full">
          {member.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
        </span>
      )}
    </div>

    <div className="flex flex-col gap-gutter-xs relative z-10">
      <h3 className="font-headline text-title-lg text-pdi-on-surface transition-colors duration-300 ease-out group-hover:text-pdi-primary-container">{member.name}</h3>
      <p className="font-body text-body-md text-pdi-on-surface-variant whitespace-pre-line">{member.role}</p>
    </div>

    {/* Decorative corner */}
    <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" className="w-20 h-20 absolute -bottom-4 -right-4 pointer-events-none opacity-0 scale-90 group-hover:opacity-15 group-hover:scale-100 transition-all duration-500 ease-out motion-reduce:transition-none">
      <circle cx="52" cy="52" r="24" stroke="var(--color-pdi-primary-container)" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="52" cy="52" r="14" stroke="var(--color-pdi-primary)" strokeWidth="1.5" />
    </svg>
  </article>
);

const TeamSection: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="team" className="bg-pdi-surface-container-lowest">
      <div className="max-w-4xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
        <div className="text-center flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.teamTitle}</h2>
          <p className="font-body text-body-lg text-pdi-on-surface-variant max-w-xl mx-auto text-pretty whitespace-pre-line">{content.teamSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {content.team.map((member, index) => (
            <TeamMemberCard key={index} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;