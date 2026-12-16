import React, { useState } from "react";
import { personalInfo } from "../../data/socialLinks";
import { CheckCircle2 } from "lucide-react";

export function About() {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <section id="about" className="py-12 md:py-16 border-t border-[#29292F] relative bg-[#0B0B0D]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Profile Card - Compact on mobile, full column on desktop */}
          <div className="lg:col-span-4 xl:col-span-4">
            <div className="bg-[#101013] border border-[#29292F] rounded-sm p-4 sm:p-6 shadow-bryl-card max-w-[280px] mx-auto lg:max-w-none lg:sticky lg:top-24">
              <div className="relative aspect-[4/5] w-full rounded-sm bg-[#16161B] border border-[#29292F] overflow-hidden flex flex-col items-center justify-center text-center">
                {personalInfo.avatar && !imgError ? (
                  <>
                    <img
                      src={personalInfo.avatar}
                      alt={`${personalInfo.name} portrait`}
                      decoding="async"
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgError(true)}
                      className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
                        imgLoaded ? "opacity-100" : "opacity-0"
                      }`}
                      loading="lazy"
                    />
                    <div className="theme-dark-overlay absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0B0D]/90 via-[#0B0B0D]/50 to-transparent p-4 text-left">
                      <h3 className="text-base font-semibold text-[#F2F2F2]">
                        {personalInfo.name}
                      </h3>
                      <p className="font-mono text-[11px] text-[#92929A] mt-0.5">
                        Information Technology
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="p-6 flex flex-col items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-[#111114] border border-[#29292F] flex items-center justify-center mb-3.5 shadow-sm">
                      <span className="font-mono text-2xl font-bold text-[#F2F2F2]">
                        JD.
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#F2F2F2]">
                      {personalInfo.name}
                    </h3>
                    <p className="font-mono text-xs text-[#92929A] mt-0.5">
                      Information Technology
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#29292F] flex items-center justify-between text-xs font-mono text-[#92929A]">
                <span>Status</span>
                <span className="text-[#F2F2F2] flex items-center gap-1.5">
                  <span className="accent-indicator w-1.5 h-1.5 rounded-full animate-pulse" />
                  <span>Student &amp; Creator</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Section Header + Narrative, Top-Aligned with the Left Card */}
          <div className="lg:col-span-8 xl:col-span-8 space-y-6 sm:space-y-7">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
                Who I Am
              </h2>
              <p className="font-mono text-xs text-[#92929A] mt-1 uppercase tracking-widest">
                The person behind the practice
              </p>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <h3 className="max-w-3xl text-xl sm:text-2xl font-semibold text-[#F2F2F2] leading-snug">
                {personalInfo.about.lead}
              </h3>
              <p className="max-w-3xl text-sm sm:text-base text-[#92929A] leading-relaxed">
                {personalInfo.about.bio}
              </p>
            </div>

            {/* Creative Philosophy Quote Callout */}
            <div className="p-4 sm:p-5 rounded-sm bg-[#111114] border-l-2 border-[#F2F2F2] border-t border-r border-b border-[#29292F]">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] block mb-2">
                My Creative Philosophy
              </span>
              <blockquote className="max-w-2xl text-base sm:text-lg font-medium text-[#F2F2F2] italic leading-relaxed">
                “{personalInfo.about.creativePhilosophy}”
              </blockquote>
            </div>

            {/* Areas of Interest */}
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#92929A] block mb-3 sm:mb-4">
                Core Interests &amp; Disciplines
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {personalInfo.about.interestGroups.map(({ title, interests }) => (
                  <div
                    key={title}
                    className="min-w-0 rounded-sm bg-[#101013] border border-[#29292F] p-4 sm:p-5"
                  >
                    <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#92929A]">
                      {title}
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {interests.map((interest) => (
                        <li
                          key={interest}
                          className="flex items-center gap-2.5 border-b border-[#29292F] pb-2 last:border-b-0 last:pb-0 text-sm text-[#F2F2F2]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#92929A] flex-shrink-0" />
                          <span className="leading-snug">{interest}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#29292F] pt-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A]">
                  Additional technical skill
                </span>
                <span className="rounded-sm border border-[#29292F] bg-[#101013] px-2.5 py-1 text-xs text-[#F2F2F2]">
                  {personalInfo.about.technicalSkill}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
