import { useState, useEffect, useCallback, useRef } from 'react';
import { useLenis } from '../components/common/SmoothScroll';

/**
 * Custom hook to track scroll progress.
 * @param {Object} options Configuration options.
 * @param {React.RefObject} options.target Optional element to track. If not provided, track whole page.
 * @param {string} options.offset Start/End offset e.g. 'top 80%', 'center center'.
 * @returns {number} The scroll progress (0 to 1).
 */
export function useScrollProgress({ target = null, offset = 'top bottom' } = {}) {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const lenis = useLenis();

  const calculateProgress = useCallback((scrollPos) => {
    if (!target?.current) {
      // Global page progress
      const winHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = docHeight - winHeight;
      return scrollPos / (maxScroll || 1);
    }

    // Element internal progress
    const rect = target.current.getBoundingClientRect();
    const winHeight = window.innerHeight;
    
    // Simplistic progress based on when element is in view
    // 0 = just entering, 1 = just leaving viewport
    const start = rect.top - winHeight; 
    const end = rect.height;
    const scrollOffset = -start;
    const elProgress = Math.max(0, Math.min(1, scrollOffset / (winHeight + end)));
    
    return elProgress;
  }, [target]);

  useEffect(() => {
    if (!lenis) return;

    const onScroll = ({ scroll }) => {
      const p = calculateProgress(scroll);
      progressRef.current = p;
      setProgress(p);
    };

    // Register Lenis scroll listener
    lenis.on('scroll', onScroll);

    // Initial check
    const initialProgress = calculateProgress(lenis.scroll);
    progressRef.current = initialProgress;
    setProgress(initialProgress);

    return () => {
      lenis.off('scroll', onScroll);
    };
  }, [lenis, calculateProgress]);

  return { progress, progressRef };
}

/**
 * Variation of useScrollProgress that uses requestAnimationFrame for smoother 
 * sync if needed, though Lenis scroll event is already in RAF.
 */
export function useScrollSync(callback) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    
    const onScroll = (e) => {
      if (callback) callback(e);
    };

    lenis.on('scroll', onScroll);
    return () => lenis.off('scroll', onScroll);
  }, [lenis, callback]);
}
