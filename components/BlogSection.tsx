import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useContent } from '../ContentContext';
import type { BlogPost } from '../types';

/* ─── Blog Card ───────────────────────────────────────────────────── */
const BlogCard: React.FC<{ post: BlogPost; onClick: (post: BlogPost) => void }> = ({ post, onClick }) => {
  const formattedDate = new Date(post.date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <article
      data-blog-card="0"
      onClick={() => onClick(post)}
      className="group cursor-pointer bg-pdi-surface-container-lowest rounded-lg overflow-hidden shadow-sm border border-pdi-outline-variant/40 flex flex-col justify-between h-full transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md hover:border-pdi-primary-container/40 motion-reduce:hover:translate-y-0"
    >
      <div>
        {/* Header image area */}
        {post.image ? (
          <div className="h-44 overflow-hidden">
            <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100" />
          </div>
        ) : (
          <div className="h-44 bg-gradient-to-r from-pdi-on-surface to-pdi-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-display-md text-pdi-on-primary-container/80 transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100" aria-hidden="true">menu_book</span>
          </div>
        )}

        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-gutter-sm">
              {post.tags.map((tag, i) => (
                <span key={i} className="inline-flex items-center rounded-full bg-pdi-surface-variant text-pdi-on-surface-variant px-gutter-md py-gutter-xs font-label text-label-sm">{tag}</span>
              ))}
            </div>
          )}

          <h3 className="font-headline text-title-lg text-pdi-on-surface text-balance transition-colors duration-300 ease-out group-hover:text-pdi-primary-container">
            {post.title}
          </h3>
          <p className="font-body text-body-md text-pdi-on-surface-variant text-pretty line-clamp-3">{post.excerpt}</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-gutter-lg py-gutter-md border-t border-pdi-outline-variant/30 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-label text-label-md text-pdi-on-surface">{post.author}</span>
          <span className="font-body text-body-sm text-pdi-on-surface-variant tabular-nums">{formattedDate}</span>
        </div>
        <span className="font-label text-label-md text-pdi-primary hover:underline inline-flex items-center gap-gutter-xs">
          Read more
          <span className="material-symbols-outlined text-body-md transition-transform duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0" aria-hidden="true">chevron_right</span>
        </span>
      </footer>
    </article>
  );
};

/* ─── Blog Modal ──────────────────────────────────────────────────── */
const BlogModal: React.FC<{ post: BlogPost; onClose: () => void }> = ({ post, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  const formattedDate = new Date(post.date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  useEffect(() => {
    // Trigger enter animation
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(onClose, 360); // match CSS transition
  }, [onClose]);

  // Keyboard: Escape to close
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleClose]);

  const modalClassName = `blog-modal-root fixed inset-0 z-50 flex items-center justify-center p-page-margin bg-pdi-on-surface/50 backdrop-blur-sm ${
    visible ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
  }`;

  const panelClassName = `blog-modal-panel bg-pdi-surface-container-lowest rounded-xl shadow-xl border border-pdi-outline-variant/50 max-w-2xl w-full overflow-hidden ${
    visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
  }`;

  return (
    <div ref={modalRef} className={modalClassName} role="dialog" aria-modal="true" aria-labelledby="blog-modal-title" onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
      <div ref={panelRef} className={panelClassName}>
        {/* Header */}
        <div className="h-28 bg-gradient-to-r from-pdi-on-surface to-pdi-primary-container relative flex items-center justify-between px-gutter-xl">
          <div className="flex items-center gap-gutter-md text-pdi-on-primary-container">
            <span className="material-symbols-outlined text-headline-lg opacity-90" aria-hidden="true">menu_book</span>
            <span className="font-label text-label-md opacity-90">{Math.ceil(post.content.length / 1000)} min read</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close article"
            className="w-10 h-10 rounded-full bg-pdi-on-primary-container/15 text-pdi-on-primary-container flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-pdi-on-primary-container/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdi-on-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-gutter-xl flex flex-col gap-gutter-md">
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-gutter-sm">
              {post.tags.map((tag, i) => (
                <span key={i} className="inline-flex items-center rounded-full bg-pdi-surface-variant text-pdi-on-surface-variant px-gutter-md py-gutter-xs font-label text-label-sm">{tag}</span>
              ))}
            </div>
          )}

          <h3 id="blog-modal-title" className="font-headline text-headline-md text-pdi-on-surface text-balance">{post.title}</h3>

          <div className="flex items-center gap-gutter-md text-pdi-on-surface-variant pb-gutter-xs border-b border-pdi-outline-variant/30">
            <span className="font-label text-label-md text-pdi-on-surface">{post.author}</span>
            <span aria-hidden="true">·</span>
            <span className="font-body text-body-sm tabular-nums">{formattedDate}</span>
          </div>

          {post.image && (
            <div className="rounded-lg overflow-hidden">
              <img src={post.image} alt={post.title} className="w-full h-48 object-cover" />
            </div>
          )}

          <div className="flex flex-col gap-gutter-md font-body text-body-md text-pdi-on-surface-variant text-pretty whitespace-pre-wrap">
            {post.content}
          </div>
        </div>

        {/* Footer */}
        <div className="px-gutter-xl py-gutter-md border-t border-pdi-outline-variant/30 bg-pdi-surface flex items-center justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center justify-center rounded-full bg-pdi-primary-container text-pdi-on-primary-container px-gutter-xl py-gutter-sm font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-pdi-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdi-primary"
          >
            Done reading
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Blog Section ────────────────────────────────────────────────── */
const BlogSection: React.FC = () => {
  const { content } = useContent();
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const publishedPosts = content.blog?.filter(p => p.published) ?? [];

  return (
    <>
      <section id="blog" className="bg-pdi-surface-container-lowest border-y border-pdi-outline-variant/40">
        <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
          <div className="text-center flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-pdi-on-surface">{content.blogTitle || 'Insights & Updates'}</h2>
            {content.blogSubtitle && <p className="font-body text-body-lg text-pdi-on-surface-variant whitespace-pre-line">{content.blogSubtitle}</p>}
          </div>

          {publishedPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg max-w-5xl mx-auto items-stretch">
              {publishedPosts.map((post) => (
                <BlogCard key={post.id} post={post} onClick={setSelectedPost} />
              ))}
            </div>
          ) : (
            <div className="text-center py-gutter-xl text-pdi-on-surface-variant flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-display-md opacity-40" aria-hidden="true">menu_book</span>
              <p className="font-body text-body-lg font-medium">No posts published yet.</p>
              <p className="font-body text-body-sm">Check back soon for insights and updates.</p>
            </div>
          )}
        </div>
      </section>

      {selectedPost && (
        <BlogModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </>
  );
};

export default BlogSection;