import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function buildCard(i) {
  const card = document.createElement("div");
  card.className = "card";
  card.id = "card-" + (i + 1);
  card.innerHTML =
    '<div class="card-img"><img src="/team-cards/futbol-pelota.png" alt="" loading="lazy" /></div>';
  return card;
}

// ============================================================
// BOUNCE CONFIG — tweak these numbers a mano para cambiar el efecto
// ============================================================
const BOUNCE = {
  squashMax: 0.18,     // máx aplane en impacto (0 = nada, 0.3 = muy exagerado)
  stretchMax: 0.08,    // máx estiramiento en el aire
  scaleEnter: 0.85,    // escala al aparecer
  scaleFullAt: 0.15,   // qué tan rápido llega a escala completa (0-1)
  settleReduction: 0.4, // reduce squash/stretch en el segmento final
};

// ============================================================
// TRAJECTORIES: [[y1, y2, y3, y4], [r1, r2, r3, r4]]
//   y% = vertical position (positive = down, negative = up)
//   r  = rotation in degrees
//
//   y1 / r1 → entrada (cp=0)
//   y2 / r2 → impacto del primer bote (cp=0.33) ← squash
//   y3 / r3 → pico del rebote (cp=0.67) ← stretch
//   y4 / r4 → asentamiento (cp=1.0)
// ============================================================
const transforms = [
  // Card 1: caída grande, rebote marcado, asentamiento rápido
  [[-50, 40, -20, 8], [180, 30, -45, 5]],
  // Card 2: bote suave y corto
  [[-30, 30, -10, 5], [150, 25, -30, 10]],
  // Card 3: caída muy alta, gran rebote
  [[-70, 45, -30, 3], [200, 40, -60, 0]],
  // Card 4: entrada lateral, bote chico
  [[0, 25, -8, 12], [90, 15, -20, 8]],
  // Card 5: rebote errático con contra-rotación
  [[-40, 35, -25, 15], [-160, -20, 35, -5]],
  // Card 6: energía baja, bote suave
  [[-20, 28, -12, 8], [120, 20, -25, 5]],
  // Card 7: entrada tardía, rebote medio
  [[-45, 38, -18, 6], [170, 35, -50, 10]],
  // Card 8: finale dramático
  [[-60, 42, -35, 2], [-190, -30, 55, -8]],
];

const timing = [
  { delay: 0 * 0.1125, mult: 2 },
  { delay: 1 * 0.1125, mult: 2 },
  { delay: 2 * 0.1125, mult: 2 },
  { delay: 3 * 0.1125, mult: 2 },
  { delay: 4 * 0.1125, mult: 2 },
  { delay: 0.475 + 0 * 0.075, mult: 2.5 },
  { delay: 0.475 + 1 * 0.075, mult: 2.5 },
  { delay: 0.475 + 2 * 0.075, mult: 2.5 },
];

let desktop, header, cardEls;

const mount = document.getElementById("team-cards");
const isCombined = mount?.closest(".scroll-track") && window.innerWidth >= 1000;

if (mount) {
  desktop = document.createElement("section");
  desktop.className = "sticky team-desktop";
  desktop.id = "team-desktop";

  header = document.createElement("div");
  header.className = "sticky-header";
  header.innerHTML = "<h1>Objetos Rebotines</h1>";
  desktop.appendChild(header);

  cardEls = Array.from({ length: 8 }, function(_, i) {
    var c = buildCard(i);
    desktop.appendChild(c);
    return c;
  });

  const mobile = document.createElement("section");
  mobile.className = "team-mobile";

  var mobileHeader = document.createElement("div");
  mobileHeader.className = "mobile-header";
  mobileHeader.innerHTML = "<h1>Objetos Rebotines</h1>";
  mobile.appendChild(mobileHeader);

  for (var i = 0; i < 8; i++) {
    var c = buildCard(i);
    c.id = "m-card-" + (i + 1);
    mobile.appendChild(c);
  }

  mount.appendChild(desktop);
  mount.appendChild(mobile);

  var mm = gsap.matchMedia();

  if (!isCombined) {
    mm.add("(min-width: 1000px)", function () {
      let stickyHeight, maxTranslate, cardWidth, cardStartX, cardEndX;

      function measure() {
        stickyHeight = window.innerHeight * 8;
        maxTranslate = Math.max(0, header.offsetWidth - window.innerWidth);
        cardWidth = cardEls[0] ? cardEls[0].getBoundingClientRect().width : 325;
        var viewportWidth = window.innerWidth;
        var standardTravelPixels = Math.abs((-650 / 100) * cardWidth);
        var viewportScale = viewportWidth / 1920;
        var requiredTravelPixels = standardTravelPixels * 1.25 * Math.max(1, viewportScale);
        cardStartX = 25;
        cardEndX = -(requiredTravelPixels / cardWidth) * 100;
      }

      measure();

      var st = ScrollTrigger.create({
        trigger: desktop,
        start: "top top",
        end: function () { return "+=" + stickyHeight + "px"; },
        invalidateOnRefresh: true,
        pin: true,
        pinSpacing: true,
        onUpdate: function (self) {
          var p = self.progress;
          if (p > 0 && p < 1) {
            document.documentElement.classList.add('is-h-scroll');
          } else {
            document.documentElement.classList.remove('is-h-scroll');
          }
          gsap.set(header, { x: -p * maxTranslate });

          cardEls.forEach(function (card, idx) {
            var t = timing[idx];
            var raw = (p - t.delay) * t.mult;
            var cp = Math.max(0, Math.min(raw, 1));

            var fadeIn = Math.min(cp / 0.08, 1);
            var fadeOut = Math.min((1 - cp) / 0.08, 1);
            var opacity = Math.min(fadeIn, fadeOut);
            opacity = Math.max(0, opacity);

            if (opacity > 0.001) {
              var yPos = transforms[idx][0];
              var rots = transforms[idx][1];
              var easeCp = cp < 0.5 ? 2 * cp * cp : 1 - Math.pow(-2 * cp + 2, 2) / 2;
              var cx = gsap.utils.interpolate(cardStartX, cardEndX, easeCp);
              var yp = cp * 3;
              var yi = Math.min(Math.floor(yp), yPos.length - 2);
              var yi2 = yp - yi;
              var cy = gsap.utils.interpolate(yPos[yi], yPos[yi + 1], yi2);
              var cr = gsap.utils.interpolate(rots[yi], rots[yi + 1], yi2);

              // Escala base: aparece desde 0.85 hasta 1
              var baseScale = BOUNCE.scaleEnter + (1 - BOUNCE.scaleEnter) * Math.min(cp / BOUNCE.scaleFullAt, 1);

              // Squash & stretch: se aplana en impacto, se estira en el aire
              var y1 = yPos[yi];
              var y2 = yPos[yi + 1];
              var falling = y2 > y1;
              var sa = 0;

              if (falling) {
                // Cayendo: estira al medio, aplana fuerte al impactar
                var t = yi2;
                sa = -BOUNCE.stretchMax * Math.sin(t * Math.PI) + BOUNCE.squashMax * Math.pow(t, 6);
              } else {
                // Subiendo: aplana post-impacto se disipa, estira al medio
                var t = yi2;
                sa = BOUNCE.squashMax * 0.7 * Math.pow(1 - t, 3) - BOUNCE.stretchMax * 0.75 * Math.sin(t * Math.PI);
              }

              // Reduce efecto en el último segmento (asentamiento)
              if (yi === 2) sa *= BOUNCE.settleReduction;

              gsap.set(card, {
                xPercent: cx,
                yPercent: cy,
                rotation: cr,
                opacity: opacity,
                scaleX: baseScale + sa,
                scaleY: baseScale - sa,
              });
            } else {
              gsap.set(card, { opacity: 0 });
            }
          });
        },
      });

      ScrollTrigger.addEventListener("refreshInit", measure);
      window.addEventListener("resize", function () {
        measure();
        ScrollTrigger.refresh();
      });
      ScrollTrigger.refresh();
    });
  }

  mm.add("(max-width: 999px)", function () {
    gsap.set(desktop, { clearProps: "all" });
    gsap.set(header, { clearProps: "all" });
    cardEls.forEach(function (c) {
      if (c) gsap.set(c, { clearProps: "all", opacity: 1 });
    });

    var mobileCards = mobile.querySelectorAll(".card");
    mobileCards.forEach(function (c, i) {
      gsap.fromTo(c,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: i * 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: c,
            start: "top bottom-=60",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    ScrollTrigger.refresh();
  });
}

export function updateTeamCards(p) {
  if (!desktop || window.innerWidth < 1000) return;

  var maxTranslate = Math.max(0, header.offsetWidth - window.innerWidth);
  var cardWidth = cardEls[0] ? cardEls[0].getBoundingClientRect().width : 325;
  var viewportWidth = window.innerWidth;
  var standardTravelPixels = Math.abs((-650 / 100) * cardWidth);
  var viewportScale = viewportWidth / 1920;
  var requiredTravelPixels = standardTravelPixels * 1.25 * Math.max(1, viewportScale);
  var cardStartX = 25;
  var cardEndX = -(requiredTravelPixels / cardWidth) * 100;

  gsap.set(header, { x: -p * maxTranslate });

  cardEls.forEach(function (card, idx) {
    var t = timing[idx];
    var raw = (p - t.delay) * t.mult;
    var cp = Math.max(0, Math.min(raw, 1));

    var fadeIn = Math.min(cp / 0.08, 1);
    var fadeOut = Math.min((1 - cp) / 0.08, 1);
    var opacity = Math.min(fadeIn, fadeOut);
    opacity = Math.max(0, opacity);

    if (opacity > 0.001) {
      var yPos = transforms[idx][0];
      var rots = transforms[idx][1];
      var easeCp = cp < 0.5 ? 2 * cp * cp : 1 - Math.pow(-2 * cp + 2, 2) / 2;
      var cx = gsap.utils.interpolate(cardStartX, cardEndX, easeCp);
      var yp = cp * 3;
      var yi = Math.min(Math.floor(yp), yPos.length - 2);
      var yi2 = yp - yi;
      var cy = gsap.utils.interpolate(yPos[yi], yPos[yi + 1], yi2);
      var cr = gsap.utils.interpolate(rots[yi], rots[yi + 1], yi2);

      var baseScale = BOUNCE.scaleEnter + (1 - BOUNCE.scaleEnter) * Math.min(cp / BOUNCE.scaleFullAt, 1);

      var y1 = yPos[yi];
      var y2 = yPos[yi + 1];
      var falling = y2 > y1;
      var sa = 0;

      if (falling) {
        var t = yi2;
        sa = -BOUNCE.stretchMax * Math.sin(t * Math.PI) + BOUNCE.squashMax * Math.pow(t, 6);
      } else {
        var t = yi2;
        sa = BOUNCE.squashMax * 0.7 * Math.pow(1 - t, 3) - BOUNCE.stretchMax * 0.75 * Math.sin(t * Math.PI);
      }

      if (yi === 2) sa *= BOUNCE.settleReduction;

      gsap.set(card, {
        xPercent: cx,
        yPercent: cy,
        rotation: cr,
        opacity: opacity,
        scaleX: baseScale + sa,
        scaleY: baseScale - sa,
      });
    } else {
      gsap.set(card, { opacity: 0 });
    }
  });
}
