import React, { useEffect, useRef } from "react";
import { personalInfo } from "../../data/socialLinks";
import { ArrowUp } from "lucide-react";

export function Footer() {
  const statementRef = useRef(null);

  useEffect(() => {
    const statement = statementRef.current;
    if (
      !statement ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return undefined;
    }

    statement.classList.add("is-pending");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        statement.classList.remove("is-pending");
        statement.classList.add("is-visible");
        observer.unobserve(statement);
      },
      { threshold: 0.25 }
    );

    observer.observe(statement);
    return () => observer.disconnect();
  }, []);

  const taglineWords = personalInfo.tagline.split(" ");

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="border-t border-[#29292F] bg-[#070709] py-10 pb-8 text-xs font-mono text-[#92929A]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-[#29292F]/60">
          {/* Monogram Brand */}
          <div className="flex items-center space-x-3 text-center md:text-left">
            <span className="w-9 h-9 rounded-sm bg-[#111114] border border-[#29292F] flex items-center justify-center font-bold text-sm text-[#F2F2F2]">
              {personalInfo.monogram}
            </span>
            <div>
              <p className="font-semibold text-[#F2F2F2]">
                {personalInfo.name}
              </p>
              <p className="text-[10px] text-[#65656D] uppercase tracking-wider">
                Personal Portfolio &amp; Art Gallery
              </p>
            </div>
          </div>

          {/* Personal Tagline */}
          <p
            ref={statementRef}
            className="footer-statement text-center md:text-right text-xs text-[#92929A] italic"
          >
            “
            {taglineWords.map((word, index) => {
              const emphasis = word.startsWith("code")
                ? " footer-statement__word--code"
                : word.startsWith("art")
                  ? " footer-statement__word--art"
                  : "";

              return (
                <React.Fragment key={`${word}-${index}`}>
                  <span
                    className={`footer-statement__word${emphasis}`}
                    style={{ "--word-index": index }}
                  >
                    {word}
                  </span>
                  {index < taglineWords.length - 1 ? " " : ""}
                </React.Fragment>
              );
            })}
            ”
          </p>
        </div>

        {/* Bottom Strip: Copyright & Back to Top */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#65656D]">
          <p>
            © {new Date().getFullYear()} {personalInfo.name}. All original artworks, illustrations &amp; software architectures reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="accent-interactive inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#111114] border border-[#29292F] hover:border-[#3D3D47] text-[#92929A] transition-colors"
            aria-label="Back to top of page"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
