import React, { useEffect, useRef, useState } from "react";
import { personalInfo } from "../../data/socialLinks";
import {
  ArrowDown,
  Atom,
  Code2,
  Database,
  Palette,
  Sparkles,
  Terminal,
} from "lucide-react";

const orbitingInterests = [
  { label: "REACT", Icon: Atom },
  { label: "CODE", Icon: Code2 },
  { label: "DATABASE", Icon: Database },
  { label: "ART", Icon: Palette },
  { label: "IMAGINATION", Icon: Sparkles },
];

export function Hero() {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [activeOrbitIcon, setActiveOrbitIcon] = useState(null);
  const [orbitLabelsPinned, setOrbitLabelsPinned] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const orbitIconRefs = useRef([]);
  const orbitLightDotRef = useRef(null);
  const orbitAnimationRef = useRef(null);
  const heroHeadingRef = useRef(null);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);

    motionPreference.addEventListener("change", updateMotionPreference);
    return () => motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setActiveOrbitIcon(null);
      heroHeadingRef.current?.classList.remove("is-paused");
      return undefined;
    }

    let activeLabel = null;
    let collisionInterval = null;

    const detectOrbitCollision = () => {
      const dot = orbitLightDotRef.current;
      let nextActiveLabel = null;
      let greatestOverlap = 0;

      if (dot) {
        const dotRect = dot.getBoundingClientRect();
        const dotRadius = Math.min(dotRect.width, dotRect.height) / 2;
        const dotCenterX = dotRect.left + dotRect.width / 2;
        const dotCenterY = dotRect.top + dotRect.height / 2;

        orbitIconRefs.current.forEach((icon, index) => {
          if (!icon) {
            return;
          }

          const iconRect = icon.getBoundingClientRect();
          const iconRadius = Math.min(iconRect.width, iconRect.height) / 2;
          const iconCenterX = iconRect.left + iconRect.width / 2;
          const iconCenterY = iconRect.top + iconRect.height / 2;
          const distance = Math.hypot(dotCenterX - iconCenterX, dotCenterY - iconCenterY);
          const activationHalo = 8;
          const overlap = dotRadius + iconRadius + activationHalo - distance;

          if (overlap >= 0 && overlap > greatestOverlap) {
            greatestOverlap = overlap;
            nextActiveLabel = orbitingInterests[index].label;
          }
        });
      }

      if (activeLabel !== nextActiveLabel) {
        activeLabel = nextActiveLabel;
        setActiveOrbitIcon(nextActiveLabel);
      }
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const isVisible = entry.isIntersecting;

        if (entry.target === heroHeadingRef.current) {
          heroHeadingRef.current?.classList.toggle("is-paused", !isVisible);
          return;
        }

        if (entry.target === orbitAnimationRef.current) {
          orbitAnimationRef.current?.classList.toggle("is-active", isVisible);

          if (isVisible && collisionInterval === null) {
            detectOrbitCollision();
            collisionInterval = window.setInterval(detectOrbitCollision, 120);
          } else if (!isVisible && collisionInterval !== null) {
            window.clearInterval(collisionInterval);
            collisionInterval = null;
            activeLabel = null;
            setActiveOrbitIcon(null);
          }
        }
      });
    }, { rootMargin: "100px" });

    if (orbitAnimationRef.current) {
      observer.observe(orbitAnimationRef.current);
    }

    if (heroHeadingRef.current) {
      observer.observe(heroHeadingRef.current);
    }

    return () => {
      observer.disconnect();
      if (collisionInterval !== null) {
        window.clearInterval(collisionInterval);
      }
    };
  }, [prefersReducedMotion]);

  const scrollToId = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
      window.history.pushState(null, "", `#${id}`);
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#0B0B0D] pt-24 pb-12 sm:pt-28 sm:pb-14 md:pt-32 md:pb-16"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(260px,0.78fr)] lg:gap-16">
          <div className="hero-copy-entrance order-2 text-center md:order-1 md:text-left">
            <p className="mb-1 text-base font-semibold tracking-tight text-[#F2F2F2] sm:text-lg">
              {personalInfo.name}
            </p>
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#92929A] sm:text-[11px]">
              IT Student · Aspiring Full-Stack Developer
            </p>

            <h1
              ref={heroHeadingRef}
              className="mx-auto max-w-3xl text-4xl font-bold leading-[1.06] tracking-tight text-[#F2F2F2] sm:text-5xl lg:text-6xl xl:text-7xl md:mx-0"
            >
              <span className="hero-heading-line hero-heading-line--first block">
                I create in{" "}
                <span className="hero-heading-accent hero-heading-accent--code">
                  <span className="hero-heading-code-text">code.</span>
                </span>
              </span>
              <span className="hero-heading-line hero-heading-line--second mt-1.5 block font-light italic text-[#92929A]">
                And on{" "}
                <span className="hero-heading-accent hero-heading-accent--paper">
                  paper.
                </span>
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-[#92929A] sm:text-base md:mx-0">
              {personalInfo.heroDescription}
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-3.5 md:justify-start">
              <a
                href="#projects"
                onClick={(e) => scrollToId(e, "projects")}
                className="accent-control inline-flex h-11 sm:h-12 w-full max-w-[230px] sm:w-52 items-center justify-center gap-2 rounded-sm px-6 font-mono text-xs font-semibold leading-none uppercase tracking-widest shadow-sm transition-colors"
              >
                <Terminal className="h-3.5 w-3.5 flex-shrink-0" />
                <span>View Projects</span>
              </a>
              <a
                href="#artwork"
                onClick={(e) => scrollToId(e, "artwork")}
                className="accent-outline inline-flex h-11 sm:h-12 w-full max-w-[230px] sm:w-52 items-center justify-center gap-2 rounded-sm border bg-transparent px-6 font-mono text-xs font-medium leading-none uppercase tracking-widest transition-colors"
              >
                <Palette className="h-3.5 w-3.5 flex-shrink-0" />
                <span>Explore Artwork</span>
              </a>
            </div>

            <div className="mt-9 hidden max-w-xl grid-cols-2 gap-8 border-t border-[#29292F]/60 pt-6 md:grid">
              <div>
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#92929A]">
                  The Logic
                </span>
                <p className="text-xs leading-relaxed text-[#F2F2F2]">
                  Aspiring full-stack developer interested in React, backend technologies, databases, and responsive web applications.
                </p>
              </div>
              <div>
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#92929A]">
                  The Expression
                </span>
                <p className="text-xs leading-relaxed text-[#F2F2F2]">
                  Drawing, ballpoint pen illustration, and digital art.
                </p>
              </div>
            </div>
          </div>

          <div className="order-1 flex justify-center md:order-2 md:justify-end">
            <button
              type="button"
              aria-label="Toggle profile interest labels"
              aria-pressed={orbitLabelsPinned}
              onClick={(event) => {
                const isTouchInteraction = window.matchMedia(
                  "(hover: none) and (pointer: coarse)"
                ).matches;
                const shouldToggle = event.detail === 0 || isTouchInteraction;
                setOrbitLabelsPinned((isPinned) =>
                  shouldToggle ? !isPinned : true
                );
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") {
                  setOrbitLabelsPinned(false);
                }
              }}
              className={`hero-visual relative isolate flex items-center justify-center p-6 sm:p-7 md:p-7 lg:p-8 ${
                orbitLabelsPinned ? "is-labels-pinned" : ""
              }`}
            >
              <div className="hero-visual__annotations" aria-hidden="true">
                {orbitingInterests.map(({ label }, index) => (
                  <span
                    key={label}
                    className={`hero-visual__annotation hero-visual__annotation--${label.toLowerCase()}`}
                    style={{
                      "--annotation-delay": `${index * 55}ms`,
                      "--annotation-float-delay": `${index * -0.45}s`,
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <div
                ref={orbitAnimationRef}
                aria-hidden="true"
                className="hero-orbit-container pointer-events-none absolute inset-1 z-20 rounded-full border border-[#29292F]/50"
              >
                {orbitingInterests.map(({ label, Icon }, index) => {
                  const angle = (index * 360) / orbitingInterests.length;

                  return (
                    <div
                      key={label}
                      className="hero-orbit absolute inset-0"
                      style={{
                        "--orbit-static-angle": `${angle}deg`,
                        "--orbit-counter-angle": `${-angle}deg`,
                      }}
                    >
                      <span className="hero-orbit__badge pointer-events-auto">
                        <span
                          ref={(element) => {
                            orbitIconRefs.current[index] = element;
                          }}
                          className={`hero-orbit__chip ${
                            activeOrbitIcon === label ? "is-illuminated" : ""
                          }`}
                          style={{ "--orbit-float-delay": `${index * 0.22}s` }}
                        >
                          <Icon
                            className={`hero-orbit__icon h-3.5 w-3.5 md:h-4 md:w-4 ${
                              activeOrbitIcon === label ? "is-illuminated" : ""
                            }`}
                          />
                        </span>
                      </span>
                    </div>
                  );
                })}
                <span className="hero-orbit-light" aria-hidden="true">
                  <svg className="hero-orbit-light__trail" viewBox="0 0 100 100">
                    <defs>
                      <linearGradient
                        id="hero-orbit-trail-gradient"
                        x1="9.04"
                        y1="21.32"
                        x2="50"
                        y2="0"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
                        <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.22" />
                        <stop offset="0.75" stopColor="#FFFFFF" stopOpacity="0.62" />
                        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.95" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 9.04 21.32 A 50 50 0 0 1 50 0"
                      fill="none"
                      stroke="url(#hero-orbit-trail-gradient)"
                      strokeLinecap="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span ref={orbitLightDotRef} className="hero-orbit-light__dot" />
                </span>
              </div>

              <div className="pointer-events-none relative z-30">
                <div className="hero-profile-entrance pointer-events-auto relative h-40 w-40 overflow-hidden rounded-full border border-[var(--orbit-chip-border)] bg-[var(--orbit-chip-background)] p-1 sm:h-48 sm:w-48 md:h-60 md:w-60 lg:h-72 lg:w-72">
                  {personalInfo.avatar && !imgError ? (
                    <img
                      src={personalInfo.avatar}
                      alt={personalInfo.name}
                      fetchPriority="high"
                      decoding="async"
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgError(true)}
                      className={`h-full w-full rounded-full object-cover object-top transition-opacity duration-300 ${
                        imgLoaded ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#111114] font-mono text-2xl font-bold text-[#F2F2F2]">
                      {personalInfo.monogram}
                    </div>
                  )}
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="mt-8 md:mt-10 flex justify-center md:justify-start">
          <a
            href="#about"
            onClick={(e) => scrollToId(e, "about")}
            className="accent-link inline-flex items-center gap-2 py-1 font-mono text-[11px] uppercase tracking-widest text-[#92929A] transition-colors"
          >
            <span>More about me</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
