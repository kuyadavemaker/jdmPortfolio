import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import { flushSync } from "react-dom";
import { personalInfo } from "../../data/socialLinks";
import { Menu, X, ArrowUpRight, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

export function Navbar() {
  const [theme, setTheme] = useState(() => (
    window.localStorage.getItem("portfolio-theme") === "light" ? "light" : "dark"
  ));
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const prefersReducedMotion = useReducedMotion();

  // Lock flag and timer ref to prevent scroll-spy during click-to-scroll
  const isClickScrollingRef = useRef(false);
  const scrollEndTimerRef = useRef(null);
  const activeViewTransitionRef = useRef(null);
  const activeAnimRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const progressFrameRef = useRef(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "light" ? "#F4F2ED" : "#0B0B0D");
    }
  }, [theme]);

  const beginThemeTransition = (event) => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof document.startViewTransition !== "function"
    ) {
      setTheme(nextTheme);
      return;
    }

    // Cancel any in-flight transition cleanly for rapid theme switching
    if (activeAnimRef.current) {
      try {
        activeAnimRef.current.cancel();
      } catch {
        // Ignore already-finished animation
      }
      activeAnimRef.current = null;
    }

    if (activeViewTransitionRef.current) {
      try {
        activeViewTransitionRef.current.skipTransition();
      } catch {
        // Ignore already-finished transition
      }
      activeViewTransitionRef.current = null;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius =
      Math.ceil(
        Math.max(
          Math.hypot(x, y),
          Math.hypot(window.innerWidth - x, y),
          Math.hypot(x, window.innerHeight - y),
          Math.hypot(window.innerWidth - x, window.innerHeight - y)
        )
      ) + 16;

    // Suppress element-level CSS transitions while the new theme snapshot is captured
    root.classList.add("theme-snapshot");

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    activeViewTransitionRef.current = transition;

    transition.ready
      .then(() => {
        root.classList.remove("theme-snapshot");
        if (activeViewTransitionRef.current !== transition) {
          return;
        }

        const anim = root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 720,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );

        activeAnimRef.current = anim;
      })
      .catch(() => {
        root.classList.remove("theme-snapshot");
      });

    transition.finished
      .finally(() => {
        root.classList.remove("theme-snapshot");
        if (activeViewTransitionRef.current === transition) {
          activeViewTransitionRef.current = null;
          activeAnimRef.current = null;
        }
      });
  };

  const navLinks = [
    { name: "Home", href: "#home", id: "home" },
    { name: "About", href: "#about", id: "about" },
    { name: "Tech Stack", href: "#tech", id: "tech" },
    { name: "Projects", href: "#projects", id: "projects" },
    { name: "Artwork", href: "#artwork", id: "artwork" },
    { name: "Creative Tools", href: "#tools", id: "tools" },
    { name: "Achievements", href: "#achievements", id: "achievements" },
  ];

  // Scroll Spy logic (only active during natural manual scrolling)
  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 20);

    // If smooth scrolling was initiated by clicking a nav link, skip scroll-spy override
    if (isClickScrollingRef.current) {
      return;
    }

    const sectionIds = [
      "home",
      "about",
      "tech",
      "projects",
      "artwork",
      "tools",
      "achievements",
      "contact",
    ];

    // Bottom of page detection (activates contact CTA)
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    if (window.scrollY + windowHeight >= documentHeight - 60) {
      setActiveSection("contact");
      return;
    }

    // Offset threshold: active when section passes upper reading zone
    const scrollPosition = window.scrollY + 140;
    let current = "home";

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (scrollPosition >= top) {
          current = id;
        }
      }
    }

    setActiveSection(current);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    // If the user manually touches the wheel or screen, resume scroll-spy immediately
    const handleUserInteraction = () => {
      if (isClickScrollingRef.current) {
        isClickScrollingRef.current = false;
        if (scrollEndTimerRef.current) {
          clearTimeout(scrollEndTimerRef.current);
        }
      }
    };

    window.addEventListener("wheel", handleUserInteraction, { passive: true });
    window.addEventListener("touchmove", handleUserInteraction, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("wheel", handleUserInteraction);
      window.removeEventListener("touchmove", handleUserInteraction);
      if (scrollEndTimerRef.current) {
        clearTimeout(scrollEndTimerRef.current);
      }
    };
  }, [handleScroll]);

  useEffect(() => {
    const updateProgress = () => {
      if (progressFrameRef.current !== null) {
        return;
      }

      progressFrameRef.current = window.requestAnimationFrame(() => {
        progressFrameRef.current = null;
        const scrollableHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress =
          scrollableHeight > 0
            ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
            : 0;

        if (scrollProgressRef.current) {
          scrollProgressRef.current.style.transform = `scaleX(${progress})`;
        }
      });
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (progressFrameRef.current !== null) {
        window.cancelAnimationFrame(progressFrameRef.current);
        progressFrameRef.current = null;
      }
    };
  }, []);

  // Smooth scroll handler with lock to prevent jumping/flickering
  const scrollToSection = (e, id) => {
    e.preventDefault();

    // 1. Instantly set the destination link as active
    setActiveSection(id);
    setMobileMenuOpen(false);

    // 2. Lock scroll-spy updates so intermediate sections don't steal the active state
    isClickScrollingRef.current = true;
    if (scrollEndTimerRef.current) {
      clearTimeout(scrollEndTimerRef.current);
    }

    let targetTop = 0;
    if (id !== "home") {
      const element = document.getElementById(id);
      if (element) {
        const headerOffset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        targetTop = elementPosition + window.pageYOffset - headerOffset;
      }
    }

    // 3. Scroll directly to target, honoring the user's motion preference
    window.scrollTo({
      top: targetTop,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
    window.history.pushState(null, "", id === "home" ? "#home" : `#${id}`);

    // 4. Release lock once the target scroll position has stabilized
    const pollScrollEnd = () => {
      if (scrollEndTimerRef.current) {
        clearTimeout(scrollEndTimerRef.current);
      }
      scrollEndTimerRef.current = setTimeout(() => {
        isClickScrollingRef.current = false;
        // Verify final resting section
        handleScroll();
      }, 150); // Fires 150ms after the smooth scroll stops moving
    };

    // Attach short-lived listener to detect when smooth scrolling ends
    window.addEventListener("scroll", pollScrollEnd, { passive: true });
    
    // Safety fallback release after standard smooth scroll duration (800ms)
    setTimeout(() => {
      window.removeEventListener("scroll", pollScrollEnd);
      isClickScrollingRef.current = false;
    }, 850);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,padding] duration-300 ${
        scrolled
          ? "bg-[#0B0B0D]/90 backdrop-blur-md border-b border-[#29292F] py-3.5"
          : "bg-transparent py-6"
      }`}
    >
      <div className="scroll-progress" aria-hidden="true">
        <span ref={scrollProgressRef} className="scroll-progress__bar" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Monogram Brand */}
          <a
            href="#home"
            onClick={(e) => scrollToSection(e, "home")}
            className="group flex items-center space-x-2 text-left focus-visible:outline-none"
            aria-label={`${personalInfo.name} - Home`}
          >
            <span className="accent-group-hover font-mono text-sm font-semibold tracking-wider text-[#F2F2F2] transition-colors">
              {personalInfo.monogram.replace(/\.$/, "")}
            </span>
            <span className="accent-indicator w-1.5 h-1.5 rounded-full shadow-sm" title="Available for projects & art" />
          </a>

          {/* Desktop Minimal Navigation with Clean Spring Underline */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`whitespace-nowrap font-mono text-[11px] uppercase tracking-widest transition-colors py-1 relative ${
                    isActive
                      ? "text-[var(--accent-text)] font-semibold"
                      : "accent-interactive text-[#92929A]"
                  }`}
                >
                  <span>{link.name}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="accent-indicator absolute -bottom-1 left-0 right-0 h-[2px] rounded-full pointer-events-none"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 450, damping: 35 }
                      }
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Contact CTA, Theme Toggle & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="#contact"
              onClick={(e) => scrollToSection(e, "contact")}
              aria-current={activeSection === "contact" ? "page" : undefined}
              className={`hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-widest rounded-sm transition-colors border ${
                activeSection === "contact"
                  ? "accent-control font-semibold"
                  : "bg-[#111114] text-[#F2F2F2] hover:bg-[#16161B] border-[#29292F] hover:border-[#3D3D47]"
              }`}
            >
              <span>Get in Touch</span>
              <ArrowUpRight className={`w-3 h-3 ${activeSection === "contact" ? "" : "text-[#92929A]"}`} />
            </a>

            <button
              type="button"
              onClick={beginThemeTransition}
              className="accent-interactive rounded-sm border border-transparent p-2 text-[#92929A] transition-colors hover:border-[#29292F] hover:bg-[#111114] hover:text-[#F2F2F2] focus-visible:outline-none"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden accent-interactive p-2 rounded-sm text-[#92929A] hover:text-white hover:bg-[#111114] border border-transparent hover:border-[#29292F] transition-colors focus-visible:outline-none"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu with Active Highlight */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
              className="lg:hidden mt-3 pt-3 pb-5 border-t border-[#29292F] bg-[#0B0B0D]/95 backdrop-blur-xl rounded-b-sm"
            >
              <nav className="flex flex-col space-y-1.5" aria-label="Mobile Navigation">
                {navLinks.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`px-3 py-2 font-mono text-xs uppercase tracking-widest rounded-sm transition-colors flex items-center justify-between ${
                        isActive
                          ? "text-[var(--accent-text)] bg-[#16161B] border-l-2 accent-left-border font-semibold pl-3.5"
                          : "accent-interactive text-[#92929A] hover:bg-[#111114]"
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive && <span className="accent-indicator w-1.5 h-1.5 rounded-full" />}
                    </a>
                  );
                })}
                <div className="pt-2 px-1">
                  <a
                    href="#contact"
                    onClick={(e) => scrollToSection(e, "contact")}
                    aria-current={activeSection === "contact" ? "page" : undefined}
                    className={`flex items-center justify-between w-full px-3 py-2 text-xs font-mono uppercase tracking-widest rounded-sm border transition-colors ${
                      activeSection === "contact"
                        ? "accent-control font-semibold"
                        : "text-[#F2F2F2] bg-[#111114] border-[#29292F]"
                    }`}
                  >
                    <span>Get in Touch</span>
                    <ArrowUpRight className={`w-3 h-3 ${activeSection === "contact" ? "" : "text-[#92929A]"}`} />
                  </a>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
