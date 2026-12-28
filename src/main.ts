import "./styles.css";
import "./hero.css";
import "./challenges.css";
import "./portraits.css";
import "./approach.css";
import "./solutions.css";
import "./process.css";
import "./founder.css";
import "./international.css";
import "./recommendations.css";
import "./faq.css";
import "./contact.css";
import "./profiltro.css";
import "./effects.css";

type AnalyticsEvent = Record<string, string | number | boolean>;
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as
  string | undefined;
const analyticsConfigured = /^G-[A-Z0-9]+$/.test(measurementId ?? "");
const consentKey = "profiltro-analytics-consent";
let analyticsStarted = false;
let consent: string | null = null;
try {
  consent = localStorage.getItem(consentKey);
} catch {
  /* Private browsing may disable storage. */
}

function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}

function startAnalytics() {
  if (!analyticsConfigured || analyticsStarted || consent !== "granted") return;
  analyticsStarted = true;
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId!)}`;
  document.head.append(script);
}

function track(event: string, parameters: AnalyticsEvent = {}) {
  // Form values, phone numbers and e-mail addresses are never sent to analytics.
  document.dispatchEvent(
    new CustomEvent("profiltro:conversion", {
      detail: { event, ...parameters },
    }),
  );
  if (analyticsStarted && consent === "granted")
    gtag("event", event, parameters);
}

const banner = document.querySelector<HTMLElement>(".cookie-banner");
const preferences = document.querySelector<HTMLButtonElement>(
  ".privacy-preferences",
);
if (analyticsConfigured) {
  if (preferences) preferences.hidden = false;
  if (banner) banner.hidden = consent !== null;
  if (consent === "granted") startAnalytics();
}
document
  .querySelectorAll<HTMLButtonElement>("[data-consent]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      consent = button.dataset.consent ?? "denied";
      try {
        localStorage.setItem(consentKey, consent);
      } catch {
        /* Use session-only choice when storage is unavailable. */
      }
      if (banner) banner.hidden = true;
      if (consent === "granted") startAnalytics();
      else if (analyticsStarted) {
        gtag("consent", "update", { analytics_storage: "denied" });
        // Reload to stop the analytics runtime after a previously granted choice.
        const domains = [location.hostname, `.${location.hostname}`];
        const parts = location.hostname.split(".");
        if (parts.length > 2) domains.push(`.${parts.slice(-2).join(".")}`);
        for (const cookie of document.cookie.split(";")) {
          const name = cookie.split("=")[0].trim();
          if (!/^_ga(?:_|$)/.test(name)) continue;
          document.cookie = `${name}=;Max-Age=0;path=/`;
          domains.forEach((domain) => {
            document.cookie = `${name}=;Max-Age=0;path=/;domain=${domain}`;
          });
        }
        location.reload();
      }
    });
  });
preferences?.addEventListener("click", () => {
  if (banner) {
    banner.hidden = false;
    banner.querySelector<HTMLButtonElement>("button")?.focus();
  }
});

const toggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
const mobileNav = document.querySelector<HTMLElement>("#mobile-nav");
function closeMenu(restoreFocus = false) {
  if (!toggle || !mobileNav) return;
  mobileNav.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menu");
  if (restoreFocus) toggle.focus();
}
toggle?.addEventListener("click", () => {
  if (!mobileNav) return;
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  mobileNav.hidden = expanded;
  toggle.setAttribute("aria-expanded", String(!expanded));
  toggle.setAttribute("aria-label", expanded ? "Abrir menu" : "Fechar menu");
});
mobileNav
  ?.querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", () => closeMenu()));
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    toggle?.getAttribute("aria-expanded") === "true"
  )
    closeMenu(true);
});
document.addEventListener("click", (event) => {
  if (
    toggle?.getAttribute("aria-expanded") === "true" &&
    event.target instanceof Node &&
    !event.target.parentElement?.closest(".site-header")
  )
    closeMenu();
});
window.matchMedia("(min-width: 901px)").addEventListener("change", (event) => {
  if (event.matches) closeMenu();
});

document.querySelectorAll<HTMLAnchorElement>("[data-track]").forEach((link) => {
  link.addEventListener("click", () =>
    track(link.dataset.track!, {
      location: link.closest("footer") ? "footer" : "content",
    }),
  );
});
document
  .querySelectorAll<HTMLAnchorElement>('[href="#cotacao"]')
  .forEach((link) => {
    link.addEventListener("click", () => {
      const service = link.dataset.service;
      track("contact_cta_click", { service: service || "general" });
      const challenge =
        document.querySelector<HTMLTextAreaElement>("#challenge");
      if (service && challenge && !challenge.value.trim())
        challenge.value = `Gostaria de uma cotação técnica: ${service}.\nFluido:\nVazão:\nTemperatura:\nRetenção (µm):`;
    });
  });

// O envio oficial é feito pelo shortcode de formulário da agência, que substitui este <form>.
// Até a integração, o formulário só valida os campos: nada é enviado nem salvo.
const form = document.querySelector<HTMLFormElement>("#contact-form");
const feedback = document.querySelector<HTMLElement>("#form-feedback");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  track("quote_form_submit_attempt", { channel: "preview" });
  if (feedback) {
    feedback.replaceChildren(
      "Formulário em integração: os dados ainda não foram enviados. Para solicitar a cotação agora, acesse ",
    );
    const site = document.createElement("a");
    site.href = "https://www.profiltro.com.br/";
    site.target = "_blank";
    site.rel = "noopener noreferrer";
    site.textContent = "profiltro.com.br";
    feedback.append(site, ".");
  }
});

document.querySelectorAll<HTMLElement>("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

const motionHero = document.querySelector<HTMLElement>(".hero-reference");
const motionToggle = document.querySelector<HTMLButtonElement>(
  ".hero-motion-toggle",
);
if (motionHero && motionToggle) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let pausedByVisitor = false;
  let heroInView = true;
  const syncMotion = () => {
    motionHero.dataset.motionPaused = String(
      pausedByVisitor ||
        reducedMotion.matches ||
        document.hidden ||
        !heroInView,
    );
    motionToggle.hidden = reducedMotion.matches;
    motionToggle.dataset.paused = String(pausedByVisitor);
    const label = motionToggle.querySelector("span");
    if (label)
      label.textContent = pausedByVisitor
        ? "Ativar animação"
        : "Pausar animação";
  };
  motionToggle.addEventListener("click", () => {
    pausedByVisitor = !pausedByVisitor;
    syncMotion();
  });
  reducedMotion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  if ("IntersectionObserver" in window) {
    const motionObserver = new IntersectionObserver(([entry]) => {
      heroInView = entry.isIntersecting;
      syncMotion();
    });
    motionObserver.observe(motionHero);
  }
  syncMotion();
}

const prefersReducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  // Só esconde os elementos quando o JS está ativo: sem JS, tudo fica visível.
  document.documentElement.classList.add("fx-ready");
  document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((group) => {
    Array.from(group.children).forEach((child, index) =>
      (child as HTMLElement).style.setProperty("--i", String(index)),
    );
  });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
  );
  document
    .querySelectorAll("[data-reveal], [data-stagger]")
    .forEach((el) => observer.observe(el));

  // Contador da faixa de confiança.
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const counter = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      counter.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    counter.observe(el);
  });

  // Brilho que acompanha o cursor nos cartões de produto.
  document.querySelectorAll<HTMLElement>(".solution-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  });
}

// Barra de progresso e sombra do cabeçalho ao rolar.
const progress = document.querySelector<HTMLElement>(".scroll-progress");
const header = document.querySelector<HTMLElement>(".site-header");
let scrollQueued = false;
const onScroll = () => {
  scrollQueued = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress?.style.setProperty(
    "--progress",
    String(max > 0 ? Math.min(1, scrollY / max) : 0),
  );
  header?.classList.toggle("is-scrolled", scrollY > 12);
};
addEventListener(
  "scroll",
  () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
onScroll();

// Parallax leve: alguns elementos se deslocam em velocidades diferentes ao rolar.
if (!prefersReducedMotion) {
  const parallaxTargets: Array<[string, number]> = [
    [".international .application-visual", -0.06],
    [".international .international-panel", 0.05],
    [".quote-mark", 0.1],
    [".faq-conversation", 0.08],
    [".integrity .integrity-figure", -0.04],
    [".hero-art", 0.05],
  ];
  const items: Array<{ el: HTMLElement; speed: number }> = [];
  parallaxTargets.forEach(([selector, speed]) =>
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      el.dataset.parallax = "";
      items.push({ el, speed });
    }),
  );
  let queued = false;
  const update = () => {
    queued = false;
    if (innerWidth < 680) {
      items.forEach(({ el }) => el.style.setProperty("--py", "0"));
      return;
    }
    const mid = innerHeight / 2;
    items.forEach(({ el, speed }) => {
      const box = el.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) return;
      const offset = (box.top + box.height / 2 - mid) * speed;
      el.style.setProperty("--py", offset.toFixed(1));
    });
  };
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  update();
}
