import React, { useRef } from "react";
import { X, Github, CheckCircle2, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProjectPreview } from "./ProjectPreview";
import { useModalAccessibility } from "../../hooks/useModalAccessibility";

export function ProjectDetail({ project, onClose }) {
  const closeBtnRef = useRef(null);
  const dialogRef = useRef(null);

  useModalAccessibility({
    isOpen: Boolean(project),
    onClose,
    dialogRef,
    initialFocusRef: closeBtnRef,
  });

  if (!project) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B0B0D]/90 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
      >
        {/* Backdrop click */}
        <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

        {/* Modal Window */}
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 w-full max-w-4xl max-h-[90vh] bg-[#101013] border border-[#29292F] rounded-sm shadow-2xl flex flex-col overflow-hidden text-left"
        >
          {/* Header Bar */}
          <div className="px-6 py-4 border-b border-[#29292F] bg-[#111114] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs uppercase tracking-widest text-[#F2F2F2]">
                PROJ // {project.projectNumber}
              </span>
              <span className="font-mono text-[10px] text-[#92929A] uppercase px-2 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F]">
                {project.category}
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="accent-interactive p-1.5 rounded-sm text-[#92929A] hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors focus-visible:outline-none"
              aria-label="Close project modal (Press Escape)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Scrollable Content */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
            {/* Title & Action Links */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#29292F]">
              <div>
                <h2 id="project-modal-title" className="text-2xl sm:text-3xl font-bold text-[#F2F2F2]">
                  {project.title}
                </h2>
                <div className="flex items-center gap-4 mt-2 font-mono text-xs text-[#92929A]">
                  <span>Year: {project.year}</span>
                  <span>•</span>
                  <span>Status:</span>
                  <span
                    className={`project-status ${
                      /development|progress/i.test(project.status)
                        ? "project-status--development"
                        : "project-status--complete"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="accent-control inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider font-semibold transition-colors"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#111114] text-[#F2F2F2] border border-[#29292F] hover:border-[#3D3D47] font-mono text-xs uppercase tracking-wider transition-colors"
                  >
                    <Github className="w-3.5 h-3.5 text-[#92929A]" />
                    <span>Source</span>
                  </a>
                )}
              </div>
            </div>

            {/* System Purpose & Problem */}
            <div className="space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-widest text-[#92929A]">
                System Purpose
              </h3>
              <p className="text-sm sm:text-base text-[#F2F2F2] leading-relaxed">
                {project.purpose}
              </p>
              <div className="p-4 rounded-sm bg-[#111114] border border-[#29292F]">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] block mb-1">
                  Core Problem Solved
                </span>
                <p className="text-xs sm:text-sm text-[#92929A] leading-relaxed">
                  {project.problem}
                </p>
              </div>
            </div>

            {project.preview && (
              <section aria-labelledby="project-preview-heading">
                <h3
                  id="project-preview-heading"
                  className="font-mono text-xs uppercase tracking-widest text-[#92929A] mb-3"
                >
                  Project Preview
                </h3>
                <ProjectPreview preview={project.preview} />
              </section>
            )}

            {/* Objectives & Key Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-5 rounded-sm bg-[#111114] border border-[#29292F]">
                <span className="font-mono text-xs uppercase tracking-widest text-[#92929A] block mb-3">
                  Key Objectives
                </span>
                <ul className="space-y-2">
                  {project.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#F2F2F2] leading-relaxed">
                      <span className="text-[#92929A] font-mono">{i + 1}.</span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-sm bg-[#111114] border border-[#29292F]">
                <span className="font-mono text-xs uppercase tracking-widest text-[#92929A] block mb-3">
                  Core Features
                </span>
                <ul className="space-y-2">
                  {project.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#F2F2F2] leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#92929A] mt-0.5 flex-shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Tech Stack Matrix */}
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#92929A] block mb-3">
                Technologies &amp; Tools Used
              </span>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 font-mono text-xs bg-[#16161B] border border-[#29292F] text-[#F2F2F2] rounded-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Personal Contribution & Engineering Challenges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#29292F]">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[#92929A] block mb-2">
                  My Contributions &amp; Development Experience
                </span>
                <p className="text-xs text-[#92929A] leading-relaxed">
                  {project.contribution}
                </p>
              </div>
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[#92929A] block mb-2">
                  Technical Challenges &amp; Solutions
                </span>
                <p className="text-xs text-[#92929A] leading-relaxed">
                  {project.challenges}
                </p>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="px-6 py-3.5 border-t border-[#29292F] bg-[#111114] flex items-center justify-between text-xs font-mono text-[#92929A]">
            <span>Press ESC or click outside to dismiss</span>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-sm bg-[#16161B] hover:bg-[#1C1C22] text-[#F2F2F2] border border-[#29292F] uppercase text-[11px] tracking-wider transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
