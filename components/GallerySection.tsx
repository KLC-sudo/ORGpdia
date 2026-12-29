import React, { useState, useEffect } from 'react';
import { useContent } from '../ContentContext';
import type { GalleryImage } from '../types';

const GallerySection: React.FC = () => {
    const { content } = useContent();
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const openLightbox = (index: number) => {
        setCurrentImageIndex(index);
        setLightboxOpen(true);
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
        document.body.style.overflow = 'auto';
    };

    const goToNext = () => {
        setCurrentImageIndex((prev) => (prev + 1) % content.gallery.length);
    };

    const goToPrevious = () => {
        setCurrentImageIndex((prev) => (prev - 1 + content.gallery.length) % content.gallery.length);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!lightboxOpen) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') goToNext();
            if (e.key === 'ArrowLeft') goToPrevious();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxOpen, currentImageIndex]);

    if (!content.gallery || content.gallery.length === 0) return null;

    return (
        <section id="gallery" className="max-w-7xl mx-auto px-page-margin py-section">
            <div className="flex flex-col gap-gutter-xl">
                <div className="text-center flex flex-col gap-gutter-sm">
                    <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.galleryTitle}</h2>
                    <p className="font-body text-body-lg text-pdi-on-surface-variant whitespace-pre-line">{content.gallerySubtitle}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg max-w-5xl mx-auto w-full">
                    {content.gallery.map((item, index) => (
                        <GalleryCard key={index} image={item} onClick={() => openLightbox(index)} />
                    ))}
                </div>
            </div>

            {lightboxOpen && (
                <LightboxModal
                    image={content.gallery[currentImageIndex]}
                    onClose={closeLightbox}
                    onNext={goToNext}
                    onPrevious={goToPrevious}
                    currentIndex={currentImageIndex}
                    totalImages={content.gallery.length}
                />
            )}
        </section>
    );
};

const GalleryCard: React.FC<{ image: GalleryImage; onClick: () => void }> = ({ image, onClick }) => (
    <div
        onClick={onClick}
        className="group relative aspect-square overflow-hidden rounded-lg cursor-pointer bg-pdi-surface-container shadow-sm border border-pdi-outline-variant/40 hover:shadow-md transition-all duration-300"
    >
        <img
            src={image.image}
            alt={image.alt}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
            onError={(e) => {
                e.currentTarget.style.display = 'none';
                const parent = e.currentTarget.parentElement;
                if (parent) {
                    const icon = document.createElement('span');
                    icon.className = 'material-symbols-outlined text-display-md text-pdi-outline-variant flex items-center justify-center w-full h-full';
                    icon.textContent = 'image';
                    parent.appendChild(icon);
                }
            }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {image.caption && (
                <div className="absolute bottom-0 left-0 right-0 p-gutter-md">
                    <p className="text-white text-body-sm font-medium line-clamp-2">{image.caption}</p>
                </div>
            )}
        </div>
    </div>
);

const LightboxModal: React.FC<{
    image: GalleryImage;
    onClose: () => void;
    onNext: () => void;
    onPrevious: () => void;
    currentIndex: number;
    totalImages: number;
}> = ({ image, onClose, onNext, onPrevious, currentIndex, totalImages }) => (
    <div className="fixed inset-0 z-50 bg-pdi-on-surface/95 flex items-center justify-center p-page-margin" onClick={onClose}>
        <button onClick={onClose} className="absolute top-4 right-4 text-white hover:text-pdi-outline-variant transition-colors z-10" aria-label="Close lightbox">
            <span className="material-symbols-outlined text-title-lg">close</span>
        </button>

        {totalImages > 1 && (
            <>
                <button onClick={(e) => { e.stopPropagation(); onPrevious(); }} className="absolute left-4 text-white hover:text-pdi-outline-variant transition-colors z-10" aria-label="Previous image">
                    <span className="material-symbols-outlined text-display-md">chevron_left</span>
                </button>
                <button onClick={(e) => { e.stopPropagation(); onNext(); }} className="absolute right-4 text-white hover:text-pdi-outline-variant transition-colors z-10" aria-label="Next image">
                    <span className="material-symbols-outlined text-display-md">chevron_right</span>
                </button>
            </>
        )}

        <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img src={image.image} alt={image.alt} className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl" />
            <div className="mt-gutter-md text-center">
                {image.caption && <p className="text-white text-body-lg mb-gutter-sm">{image.caption}</p>}
                <p className="text-white/60 text-body-sm">{currentIndex + 1} / {totalImages}</p>
            </div>
        </div>
    </div>
);

export default GallerySection;