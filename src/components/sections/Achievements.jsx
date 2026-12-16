import React, { useState } from "react";
import { achievements } from "../../data/achievements";
import { certifications } from "../../data/certifications";
import { AchievementDetail } from "../achievements/AchievementDetail";
import { ArtworkVisual } from "../artwork/ArtworkVisual";
import { Trophy, ArrowUpRight, GraduationCap } from "lucide-react";

function CertificationEntry({ certification, status }) {
  const isEarned = status === "earned";

  return (
    <article className="border-t border-[#29292F] py-2">
      <div className="flex items-start justify-between gap-3">
        <h5 className="text-xs font-semibold leading-snug text-[#F2F2F2]">
          {certification.name}
        </h5>
        <span
          className={`flex-shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
            isEarned
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-amber-500/30 bg-amber-500/10 text-amber-300"
          }`}
        >
          {isEarned ? "Earned" : "Planned"}
        </span>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-[#92929A]">
        {certification.issuer && <span>{certification.issuer}</span>}
        {isEarned && certification.dateEarned && (
          <span>Earned {certification.dateEarned}</span>
        )}
        {!isEarned && certification.targetDate && (
          <span>Target: {certification.targetDate}</span>
        )}
        {certification.credentialId && (
          <span>Credential ID: {certification.credentialId}</span>
        )}
        {certification.credentialUrl && (
          <a
            href={certification.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="accent-interactive inline-flex items-center gap-1 text-[#F2F2F2]"
          >
            View credential
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

export function Achievements() {
  const [activeAchievement, setActiveAchievement] = useState(null);

  const featured = achievements.find((a) => a.featured) || achievements[0];
  const earnedCertifications = certifications.filter((item) => item.status === "earned");
  const plannedCertifications = certifications.filter((item) => item.status === "planned");

  return (
    <section id="achievements" className="border-t border-[#29292F] bg-[#0B0B0D] py-8 md:py-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="mb-5">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
            Recognition &amp; Achievements
          </h2>
        </div>

        <h3 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#92929A] sm:text-xs">
          Featured Recognition
        </h3>
        <div className="mb-5 rounded-sm border border-[#29292F] bg-[#101013] p-3 sm:p-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative aspect-[3/4] w-20 flex-shrink-0 overflow-hidden rounded-sm border border-[#29292F] bg-[#070709] sm:w-28 md:w-32">
              <ArtworkVisual
                image={featured.image}
                visualType="movie-poster"
                title={featured.title}
                imgClassName="object-contain"
                className="h-full w-full"
              />
            </div>

            <div className="min-w-0 flex-1 text-left">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-amber-300">
                  <Trophy className="h-3 w-3 text-amber-400" />
                  <span>Featured Honor</span>
                </span>
                <span className="font-mono text-[10px] text-[#92929A]">
                  {featured.category} · {featured.year}
                </span>
              </div>
              <h4 className="text-base font-bold leading-tight text-[#F2F2F2] sm:text-xl">
                {featured.title}
              </h4>
              <p className="mt-0.5 font-mono text-[9px] text-[#65656D] sm:text-[10px]">
                {featured.organization}
              </p>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#92929A] sm:text-xs">
                {featured.description}
              </p>
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => setActiveAchievement(featured)}
                  className="accent-control inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors"
                >
                  <span>View Complete Recognition</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-5">
          <h3 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#92929A] sm:text-xs">
            Education
          </h3>
          <article className="rounded-sm border border-[#29292F] bg-[#101013] p-3 sm:p-4">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm border border-[#29292F] bg-[#070709] text-[#92929A] sm:h-12 sm:w-12">
                <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </div>
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="mb-1 font-mono text-[9px] uppercase tracking-wider text-[#92929A]">
                    Institution
                  </p>
                  <h4 className="text-sm font-semibold leading-snug text-[#F2F2F2]">
                    College of Computer Studies
                  </h4>
                </div>
                <div>
                  <p className="mb-1 font-mono text-[9px] uppercase tracking-wider text-[#92929A]">
                    Degree
                  </p>
                  <p className="text-xs leading-relaxed text-[#F2F2F2]">
                    Bachelor of Science in Information Technology (BSIT)
                  </p>
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <p className="mb-1 font-mono text-[9px] uppercase tracking-wider text-[#92929A]">
                    Academic Level
                  </p>
                  <p className="text-xs leading-relaxed text-[#F2F2F2]">
                    3rd Year College Student
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>

        {certifications.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#92929A] sm:text-xs">
              Certifications &amp; Professional Development
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[
                {
                  status: "earned",
                  title: "Earned",
                  emptyMessage: "No earned certifications added yet.",
                  items: earnedCertifications,
                },
                {
                  status: "planned",
                  title: "Planned / Upcoming",
                  emptyMessage: "No planned certifications added yet.",
                  items: plannedCertifications,
                },
              ].map((group) => (
                <section
                  key={group.status}
                  className="rounded-sm border border-[#29292F] bg-[#101013] px-3 py-2.5"
                >
                  <h4 className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#F2F2F2]">
                    {group.title}
                  </h4>
                  {group.items.length > 0 ? (
                    group.items.map((certification) => (
                      <CertificationEntry
                        key={certification.id}
                        certification={certification}
                        status={group.status}
                      />
                    ))
                  ) : (
                    <p className="border-t border-[#29292F] pt-2 text-[11px] text-[#65656D]">
                      {group.emptyMessage}
                    </p>
                  )}
                </section>
              ))}
            </div>
          </div>
        )}

        {/* Achievement Detail Modal */}
        <AchievementDetail achievement={activeAchievement} onClose={() => setActiveAchievement(null)} />
      </div>
    </section>
  );
}
