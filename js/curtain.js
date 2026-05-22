import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function updateCurtain(p) {
  gsap.set(".curtain-header:nth-child(1)", {
    x: -innerWidth * 3 * p,
    y: innerHeight * 0.5 * p,
    scale: 1 + 9 * p,
  });
  gsap.set(".curtain-header:nth-child(2)", {
    x: innerWidth * 3 * p,
    y: innerHeight * 0.5 * p,
    scale: 1 + 9 * p,
  });

  const eased = gsap.parseEase("power3.out")(p);
  gsap.set(".curtain-img", {
    rotation: 30 * (1 - eased),
    scale: 0.75 + 0.25 * eased,
  });
}

const section = document.querySelector(".curtain");
const isCombined = section?.closest(".scroll-track") && window.innerWidth >= 1000;

if (section && !isCombined) {
  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: () => `+=${window.innerHeight * 3}px`,
    pin: true,
    pinSpacing: true,
    scrub: true,
    invalidateOnRefresh: true,
    refreshPriority: 10,
    onUpdate: (self) => {
      updateCurtain(self.progress);
    },
  });

  const img = section.querySelector(".curtain-img img");
  const refreshSoon = () =>
    requestAnimationFrame(() => ScrollTrigger.refresh());

  refreshSoon();
  window.addEventListener("load", refreshSoon, { once: true });

  if (img) {
    if (img.complete) {
      refreshSoon();
    } else {
      img.addEventListener("load", refreshSoon, { once: true });
      img.addEventListener("error", refreshSoon, { once: true });
    }
    img.decode?.().then(refreshSoon).catch(() => {});
  }

  document.fonts?.ready?.then(refreshSoon).catch(() => {});
}
