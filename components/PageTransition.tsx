"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import gsap from "gsap";

export default function PageTransition() {
  const pathname = usePathname();
  const lenis = useLenis();
  const curtainRef = useRef<HTMLDivElement | null>(null);

  // 1. Create the curtain dynamically on mount to isolate it from React's virtual DOM tree
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if it already exists to prevent duplicate mounts in dev mode
    let curtain = document.getElementById("transition-curtain") as HTMLDivElement;
    if (!curtain) {
      curtain = document.createElement("div");
      curtain.id = "transition-curtain";
      curtain.className = "fixed inset-x-0 bottom-0 h-screen w-screen bg-[#f5f5f5] dark:bg-[#1a1a1a] z-[9999] pointer-events-none";
      document.body.appendChild(curtain);
      gsap.set(curtain, { yPercent: 100, y: 0 });
    }

    curtainRef.current = curtain;

    return () => {
      // Clean up curtain on unmount
      if (curtain && curtain.parentNode) {
        curtain.parentNode.removeChild(curtain);
      }
    };
  }, []);

  // 2. Entry transition (Curtain opening) triggered on route/pathname updates
  useEffect(() => {
    const curtain = curtainRef.current || document.getElementById("transition-curtain");
    if (!curtain) return;

    // Reset scroll offset immediately while page is fully covered
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true }); // force: it is stopped during the transition

    // Wait a frame and add a micro-delay to let Next.js fully mount and paint the new page tree
    requestAnimationFrame(() => {
      gsap.killTweensOf(curtain);
      gsap.fromTo(
        curtain,
        { yPercent: 0, y: 0 },
        {
          yPercent: -100,
          y: 0,
          duration: 0.6,
          delay: 0.1, // Gives Next.js sufficient time to complete mounting the new page
          ease: "power3.inOut",
          onComplete: () => {
            // Reset curtain back below the viewport off-screen for the next transition
            gsap.set(curtain, { yPercent: 100, y: 0 });
            curtain.style.backgroundColor = "";
            // Resume scrolling momentum
            lenis?.start();
          },
        }
      );
    });
  }, [pathname, lenis]);

  return null; // Keep React tree completely empty of this element
}
