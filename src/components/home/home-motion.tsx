"use client";

import { useEffect } from "react";
import { motionTiming } from "@/lib/home-motion";

const revealVariants = {
  photo: { transform: ["scale(1.04)", "scale(1)"] },
  rule: { transform: ["scaleX(0.08)", "scaleX(1)"] },
};

type Playback = ReturnType<typeof import("motion/mini").animate>;
type MotionModule = typeof import("motion/mini");

export function HomeMotion() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".home-hero");
    const light = hero?.querySelector<HTMLElement>(".masterpiece-inspection-light");
    if (!hero || !light) return;

    const desktop = window.matchMedia("(min-width: 64rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let point: PointerEvent | undefined;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      light.removeAttribute("data-active");
      light.style.removeProperty("translate");
    };
    const move = (event: PointerEvent) => {
      if (!desktop.matches || event.pointerType !== "mouse") return;
      point = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!point) return;
        const rect = hero.getBoundingClientRect();
        light.style.translate = `${point.clientX - rect.left}px ${point.clientY - rect.top}px`;
        light.setAttribute("data-active", "");
      });
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    desktop.addEventListener("change", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      desktop.removeEventListener("change", reset);
      reset();
    };
  }, []);

  useEffect(() => {
    const page = document.getElementById("top");
    if (!page || !("IntersectionObserver" in window) || !("animate" in Element.prototype)) return;

    const media = window.matchMedia("(min-width: 48rem) and (prefers-reduced-motion: no-preference)");
    const played = new WeakSet<Element>();
    const active = new Set<Playback>();
    let moduleRequest: Promise<MotionModule | null> | undefined;
    let observer: IntersectionObserver | undefined;
    let generation = 0;

    async function reveal(target: Element, current: number) {
      moduleRequest ??= import("motion/mini").catch(() => null);
      const motion = await moduleRequest;
      if (!motion || current !== generation || !media.matches) return;

      played.add(target);
      target.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element, index) => {
        const variant = element.dataset.reveal === "rule" ? revealVariants.rule : revealVariants.photo;
        const animation = motion.animate(element, variant, {
          duration: motionTiming.scene / 1000,
          delay: (index * motionTiming.stagger) / 1000,
          ease: motionTiming.ease,
        });
        active.add(animation);
        void animation.then(() => {
          element.style.removeProperty("transform");
          active.delete(animation);
        });
      });
    }

    function syncMotion() {
      const current = ++generation;
      observer?.disconnect();
      active.forEach((animation) => animation.cancel());
      active.clear();
      if (!media.matches || !page) return;

      observer = new IntersectionObserver((entries, currentObserver) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || current !== generation) continue;
          currentObserver.unobserve(target);
          void reveal(target, current);
        }
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

      for (const group of page.querySelectorAll("[data-motion-group]")) {
        if (!played.has(group)) observer.observe(group);
      }
    }

    syncMotion();
    media.addEventListener("change", syncMotion);

    return () => {
      generation += 1;
      media.removeEventListener("change", syncMotion);
      observer?.disconnect();
      active.forEach((animation) => animation.cancel());
    };
  }, []);

  return <div className="home-scroll-progress" aria-hidden="true" />;
}
