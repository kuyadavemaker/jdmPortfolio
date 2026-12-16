import React, { useState } from "react";
import { projects } from "../../data/projects";
import { ProjectCard } from "../projects/ProjectCard";
import { ProjectDetail } from "../projects/ProjectDetail";

export function Projects() {
  const [activeProject, setActiveProject] = useState(null);

  return (
    <section id="projects" className="py-12 md:py-16 border-t border-[#29292F] relative bg-[#0B0B0D]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
            Projects
          </h2>
          <p className="text-xs sm:text-sm text-[#92929A] mt-1.5 max-w-xl leading-relaxed">
            A collection of academic projects that reflect my learning journey, developing technical skills, and passion for building practical digital solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="mx-auto w-full max-w-xl">
              <ProjectCard
                project={project}
                onClick={() => setActiveProject(project)}
                isCenter
              />
            </div>
          ))}
        </div>

        <ProjectDetail project={activeProject} onClose={() => setActiveProject(null)} />
      </div>
    </section>
  );
}
