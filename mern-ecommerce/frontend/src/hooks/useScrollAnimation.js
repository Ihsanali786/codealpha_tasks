import { useEffect, useRef } from "react";

export const useScrollAnimation = (options = {}) => {
  const ref = useRef(null);
  const { threshold = 0.15, once = true } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in-view");
          if (once) observer.disconnect();
        } else if (!once) {
          el.classList.remove("in-view");
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  return ref;
};