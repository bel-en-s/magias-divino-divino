import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { updateCurtain } from "./curtain.js";
import { updateTeamCards } from "./team-cards.js";

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
  duration: 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});
window.lenis = lenis;

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

const CURTAIN_VH = 3;
const CARDS_VH = 8;
const TOTAL_VH = CURTAIN_VH + CARDS_VH;
const revealEnd = CURTAIN_VH / TOTAL_VH;

const track = document.querySelector(".scroll-track");
if (!track) throw new Error("Missing .scroll-track");

const curtain = track.querySelector(".curtain");
const cardsSection = track.querySelector("#team-cards");

const img = curtain?.querySelector(".curtain-img img");
function refreshSoon() {
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

const mm = gsap.matchMedia();

mm.add("(min-width: 1000px)", () => {
  if (img) {
    if (img.complete) refreshSoon();
    else {
      img.addEventListener("load", refreshSoon, { once: true });
      img.addEventListener("error", refreshSoon, { once: true });
    }
    img.decode?.().then(refreshSoon).catch(() => {});
  }
  document.fonts?.ready?.then(refreshSoon).catch(() => {});

  const st = ScrollTrigger.create({
    trigger: track,
    start: "top top",
    end: `+=${window.innerHeight * TOTAL_VH}px`,
    pin: true,
    pinSpacing: true,
    scrub: true,
    invalidateOnRefresh: true,
    refreshPriority: 10,
    onUpdate: (self) => {
      const p = self.progress;
      const revealP = p / revealEnd;
      const afterReveal = Math.max(0, (p - revealEnd) / (1 - revealEnd));

      gsap.set(cardsSection, { x: "0vw", pointerEvents: "auto" });

      if (p < revealEnd) {
        document.documentElement.classList.remove('is-h-scroll');
        gsap.set(curtain, { x: "0vw" });
        updateCurtain(revealP);

        if (revealP > 0.05) {
          updateTeamCards(Math.min((revealP - 0.05) / 0.95, 1) * 0.08);
        }
      } else {
        document.documentElement.classList.add('is-h-scroll');
        gsap.set(curtain, { x: -afterReveal * 120 + "vw" });
        updateCurtain(1);
        updateTeamCards(0.08 + afterReveal * 0.92);
      }
    },
  });

  ScrollTrigger.refresh();

  return () => {
    st.kill();
  };
});
