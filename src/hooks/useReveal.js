import { useEffect } from 'react';

// Scroll reveals are only switched on when the visitor allows motion and the browser
// supports IntersectionObserver. Without the `tc-motion` class everything stays visible.
export const motionAllowed = typeof window !== 'undefined' && 'IntersectionObserver' in window
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motionAllowed) document.documentElement.classList.add('tc-motion');

// Adds `is-in` to every [data-reveal] element the first time it scrolls into view.
// `refreshKey` re-scans the page when the rendered content changes (language, route or filters).
export function useReveal(refreshKey) {
  useEffect(() => {
    if (!motionAllowed) return undefined;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [refreshKey]);
}
