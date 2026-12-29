import React, { useState, useEffect } from 'react';
import { useContent } from '../ContentContext';

const Header: React.FC = () => {
  const { content } = useContent();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
      // Calculate scroll progress for the header bar
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? scrollTop / docHeight : 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
    if (isMenuOpen) setIsMenuOpen(false);
  };

  return (
    <header className="bg-pdi-surface-container-lowest sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        {/* Logo */}
        <a href="#top" onClick={(e) => handleNavClick(e, '#')} className="inline-flex items-baseline gap-0.5 font-display text-headline-md tracking-tight">
          {content.branding.logoTop ? (
            <img
              src={content.branding.logoTop}
              alt="PDIA"
              className="h-auto w-auto object-contain"
              style={{ maxHeight: `${content.branding.logoTopSize || 48}px`, maxWidth: `${content.branding.logoTopSize || 48}px` }}
            />
          ) : (
            <>
              <span className="text-pdi-on-surface">P</span>
              <span className="text-pdi-primary-container italic">DiA</span>
            </>
          )}
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xl">
          {content.navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="font-label text-label-lg text-pdi-on-surface hover:text-pdi-primary transition-colors duration-state-change ease-state-change"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 rounded-md text-pdi-on-surface"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {isMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Scroll Progress Bar */}
      <div className="h-1 w-full bg-pdi-outline-variant/25 overflow-hidden" aria-hidden="true">
        <div
          className="h-full w-full bg-pdi-primary-container origin-left transition-transform duration-150 ease-linear"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-pdi-outline-variant/30 bg-pdi-surface-container-lowest">
          <div className="px-page-margin py-gutter-md space-y-gutter-sm">
            {content.navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  handleNavClick(e, link.href);
                  setIsMenuOpen(false);
                }}
                className="block py-gutter-sm font-label text-label-lg text-pdi-on-surface hover:text-pdi-primary transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;