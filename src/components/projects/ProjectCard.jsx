import React from "react";
import { ArrowUpRight } from "lucide-react";
import { ProjectPreview } from "./ProjectPreview";

export function ProjectCard({ project, onClick, isCenter = false }) {
  const isInDevelopment = /development|progress/i.test(project.status);

  return (
    <div
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open details for project: ${project.title}`}
      className={`group relative w-full min-h-[420px] rounded-sm bg-[#101013] border transition-[border-color,box-shadow,background-color] duration-300 flex flex-col justify-between cursor-pointer text-left select-none p-4 sm:p-5 ${
        isCenter
          ? "border-[#3D3D47] shadow-bryl-center bg-[#111114]"
          : "border-[#29292F] shadow-bryl-card hover:border-[#3D3D47]"
      }`}
    >
      <div>
        {/* Header: Project number, category, year, and status */}
        <div className="pb-3 border-b border-[#29292F]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-widest text-[#F2F2F2]">
              PROJ // {project.projectNumber}
            </span>
            <span className="font-mono text-[11px] text-[#65656D]">
              {project.year}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-[#92929A] uppercase px-2 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F]">
              {project.category}
            </span>
            <span
              className={`project-status ${
                isInDevelopment
                  ? "project-status--development"
                  : "project-status--complete"
              }`}
            >
              {project.status}
            </span>
          </div>
        </div>

        {/* Project Title and Identity */}
        <div className="mt-4 flex min-w-0 items-center gap-3">
          {project.logo && (
            <img
              src={project.logo}
              alt={`${project.cardTitle || project.title} logo`}
              className="project-card__logo h-10 w-10 flex-shrink-0 object-contain"
            />
          )}
          <h3 className="accent-group-hover min-w-0 text-xl font-semibold text-[#F2F2F2] transition-colors leading-snug">
            {project.cardTitle || project.title}
          </h3>
        </div>

        {/* Project Description */}
        <p className="mt-3 text-sm text-[#92929A] leading-relaxed">
          {project.description}
        </p>

        <div className="mt-4">
          <ProjectPreview preview={project.preview} compact />
        </div>
      </div>

      {/* Footer: Tech pills and CTA */}
      <div className="mt-4 pt-3 border-t border-[#29292F] flex items-center justify-between">
        <div className="flex flex-wrap gap-1 max-w-[78%]">
          {project.technologies.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="font-mono text-[9px] text-[#92929A] px-1.5 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F]"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 3 && (
            <span className="font-mono text-[9px] text-[#65656D] px-1">
              +{project.technologies.length - 3}
            </span>
          )}
        </div>

        <div className="accent-group-hover inline-flex items-center gap-1 font-mono text-[11px] text-[#F2F2F2] transition-colors">
          <span>Explore</span>
          <ArrowUpRight className="accent-group-hover w-3.5 h-3.5 text-[#92929A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </div>
      </div>
    </div>
  );
}
