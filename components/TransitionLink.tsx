"use client";

import React from "react";
import { usePathname, useRouter } from "@/i18n/routing";
import { useLenis } from "lenis/react";
import gsap from "gsap";

interface TransitionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export default function TransitionLink({ href, children, onClick, ...props }: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Execute custom onClick behavior (e.g. closing the mobile menu) first
    if (onClick) {
      onClick(e);
    }

    // Check if the click is internal, standard, and not target="_blank" / download
    const isInternal = href.startsWith("/") && !href.startsWith("//");
    const isDownload = e.currentTarget.hasAttribute("download");
    const isHash = href.includes("#");
    const isNewTab = e.currentTarget.getAttribute("target") === "_blank";

    // Preserve native browser special clicks (middle-click, cmd/ctrl-click)
    const isSpecialClick = e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0;

    if (isInternal && !isDownload && !isHash && !isNewTab && !isSpecialClick) {
      e.preventDefault();

      // Stopped means a transition is already running: a second one would leave the curtain closed.
      if (lenis?.isStopped) return;

      // The curtain only opens when the path changes, so the current page just goes back to the top.
      if (href === pathname) {
        lenis?.scrollTo(0);
        return;
      }

      const curtain = document.getElementById("transition-curtain");
      
      if (!curtain) {
        router.push(href);
        return;
      }

      // Freeze Lenis scroll momentum
      lenis?.stop();

      // Slide the curtain up to cover the viewport
      curtain.style.backgroundColor = "";
      gsap.killTweensOf(curtain);
      gsap.fromTo(
        curtain,
        { yPercent: 100, y: 0 },
        {
          yPercent: 0,
          y: 0,
          duration: 0.6,
          ease: "power3.inOut",
          onComplete: () => {
            // Trigger actual navigation only after curtain covers screen
            router.push(href);
          },
        }
      );
    }
  };

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
