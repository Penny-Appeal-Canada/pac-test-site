import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { $, $$, initChrome } from "@/lib/chrome";

/* Motion for /volunteer. The hero's blank pass rises from the bottom edge and settles (CSS,
   keyed off is-in) while the headline rises. Below it, the ways to help and the journey
   card rise in, and "What happens next" draws its line down through the three steps. */

export function initVolunteerEffects(): () => void {
  const hero = $(".vo-hero");
  const heroEnd = () => hero.offsetHeight - innerHeight * 0.85;
  const chrome = initChrome({ solidAt: heroEnd, barAt: heroEnd });
  const { reduced, on, lenis } = chrome;
  const ctx = gsap.context(() => {});
  chrome.reveal();

  // the journey asks to be brought into view when a step changes; on phones it lands below the sticky pass
  on(window, "vo:show", (e: CustomEvent<string>) => {
    const t = document.querySelector<HTMLElement>(e.detail);
    if (!t) return;
    const pass = $(".join__pass");
    const offset = getComputedStyle(pass).position === "sticky" ? -(parseFloat(getComputedStyle(pass).top) + pass.offsetHeight + 12) : -90;
    const top = t.getBoundingClientRect().top;
    if (top >= -offset - 4 && top < innerHeight * 0.6) return; // already in a good spot
    lenis.scrollTo(t, { offset, duration: reduced ? 0 : 1 });
  });

  ctx.add(() => {
    if (!reduced) {
      gsap.from(".vrole", { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".vways__list", start: "top 85%" } });
      gsap.from(".journey", { y: 60, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".join", start: "top 70%" } });
      gsap.from(".vmore__list li", { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".vmore__list", start: "top 88%" } });
      gsap.fromTo(".vnext__img img", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".vnext", start: "top bottom", end: "bottom top", scrub: true } });
    }
    // the pass in the journey drops in on its lanyard when the section arrives
    ScrollTrigger.create({ trigger: ".join", start: "top 65%", once: true, onEnter: () => $(".join").classList.add("is-in") });
    // the mobile donate bar steps aside while the journey is on screen, so it never covers Continue
    ScrollTrigger.create({ trigger: ".join", start: "top 80%", end: "bottom 20%", onToggle: (s) => document.body.classList.toggle("vo-joining", s.isActive) });

    /* ---------- what happens next: the line draws down, each step lights as it's reached ---------- */
    const steps = $(".vnext__steps");
    ScrollTrigger.create({ trigger: steps, start: "top 70%", end: "bottom 55%", scrub: true, onUpdate: (s) => steps.style.setProperty("--p", s.progress.toFixed(3)) });
    $$(".vnext__steps li").forEach((li) => ScrollTrigger.create({ trigger: li, start: "top 72%", onEnter: () => li.classList.add("is-on"), onLeaveBack: () => li.classList.remove("is-on") }));
  });

  let booted = false;
  const boot = () => {
    if (booted || chrome.signal.aborted) return;
    booted = true;
    ScrollTrigger.refresh();
    hero.classList.add("is-in");
    if (!reduced) {
      gsap.from(".vo-hero .reveal-line>span", { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.1, delay: 0.15 });
      gsap.from([".vo-hero__eyebrow", ".vo-hero__sub", ".vo-hero .hero__ctas"], { y: 18, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.45 });
      gsap.from(".header", { opacity: 0, duration: 1, ease: "power2.out", delay: 0.2 });
    }
  };
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]).then(boot);
  on(window, "load", () => { if (booted) ScrollTrigger.refresh(); });

  return () => {
    document.body.classList.remove("vo-joining");
    ctx.revert();
    chrome.destroy();
  };
}
