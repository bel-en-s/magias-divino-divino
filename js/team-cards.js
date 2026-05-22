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

const transforms = [
  [[10, 50, -10, 10], [20, -10, -45, 20]],
  [[0, 47.5, -10, 15], [-25, 15, -45, 30]],
  [[0, 52.5, -10, 5], [15, -5, -40, 60]],
  [[0, 50, 30, -80], [20, -10, 60, 5]],
  [[0, 55, -15, 30], [25, -15, 60, 95]],
  [[5, 45, -5, 20], [30, -20, 50, 10]],
  [[-5, 52, 10, -10], [-15, 25, -30, 70]],
  [[10, 48, -20, 25], [35, -5, 55, 40]],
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

              var scale = 0.85 + 0.15 * Math.min(cp / 0.15, 1);

              gsap.set(card, {
                xPercent: cx,
                yPercent: cy,
                rotation: cr,
                opacity: opacity,
                scale: scale,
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

      var scale = 0.85 + 0.15 * Math.min(cp / 0.15, 1);

      gsap.set(card, {
        xPercent: cx,
        yPercent: cy,
        rotation: cr,
        opacity: opacity,
        scale: scale,
      });
    } else {
      gsap.set(card, { opacity: 0 });
    }
  });
}
