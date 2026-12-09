import { useEffect } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function useScrollReveal(rootRef, refreshKey) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.utils
        .toArray("[data-scroll-reveal]", rootRef.current)
        .forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0.78, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: element,
              start: "top 92%",
              once: true,
            },
          }
        );
        });
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion, rootRef, refreshKey]);
}

export default useScrollReveal;
