import React from 'react';
import { useContent } from '../ContentContext';

const ContactFooter: React.FC = () => {
  const { content } = useContent();

  return (
    <footer id="contact" className="bg-pdi-surface-container-lowest border-t border-pdi-outline-variant/40">
      <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-section">
        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl text-center">
          <div className="flex flex-col items-center gap-gutter-md">
            {content.branding.logoBottom ? (
              <img
                src={content.branding.logoBottom}
                alt="PDIA"
                className="h-auto w-auto object-contain"
                style={{ maxHeight: `${content.branding.logoBottomSize || 100}px` }}
              />
            ) : (
              <span className="font-display text-title-lg text-pdi-on-surface">PDIA Ltd</span>
            )}
            <p className="font-body text-body-sm text-pdi-on-surface-variant">Redefining education through locally relevant, globally informed, and technology-enhanced solutions.</p>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-headline text-title-lg text-pdi-on-surface mb-gutter-lg text-center">Contact Us</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
              <div className="flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-lg text-pdi-primary" aria-hidden="true">mail</span>
                <h4 className="font-label text-label-md text-pdi-on-surface">Email</h4>
                <a href={`mailto:${content.contactInfo.email}`} className="font-body text-body-sm text-pdi-on-surface-variant hover:text-pdi-primary transition-colors">{content.contactInfo.email}</a>
              </div>
              <div className="flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-lg text-pdi-primary" aria-hidden="true">call</span>
                <h4 className="font-label text-label-md text-pdi-on-surface">Phone</h4>
                <a href={`tel:${content.contactInfo.phone}`} className="font-body text-body-sm text-pdi-on-surface-variant hover:text-pdi-primary transition-colors">{content.contactInfo.phone}</a>
              </div>
              <div className="flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-lg text-pdi-primary" aria-hidden="true">location_on</span>
                <h4 className="font-label text-label-md text-pdi-on-surface">Address</h4>
                <p className="font-body text-body-sm text-pdi-on-surface-variant">{content.contactInfo.address}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-pdi-outline-variant/30 py-gutter-md">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <span className="font-display text-title-lg text-pdi-on-surface">PDIA Ltd</span>
          <span className="font-body text-body-sm text-pdi-on-surface-variant">&copy; {new Date().getFullYear()} Personal Development Initiative Africa Ltd. All Rights Reserved.</span>
        </div>
      </div>
    </footer>
  );
};

export default ContactFooter;