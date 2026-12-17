import React from "react";
import { techCategories } from "../../data/technologies";
import {
  Code2,
  Database,
  Wrench,
  Sparkles,
  Braces,
  FileType2,
  Atom,
  Smartphone,
  Layout,
  Palette,
  Wind,
  Paintbrush,
  Zap,
  ShieldCheck,
  AlignLeft,
  ServerCog,
  HardDrive,
  Cloud,
  Layers3,
  Cpu,
  GitBranch,
  Github,
  Flame,
  SquareTerminal,
  Figma,
  Bot,
  Orbit,
  Binary,
  ScanLine,
} from "lucide-react";

export function TechStack() {
  const getCategoryIcon = (id) => {
    const iconClass = "w-4 h-4 tech-icon tech-icon--blue";

    switch (id) {
      case "frontend":
        return <Code2 className={iconClass} />;
      case "backend":
        return <Database className={iconClass} />;
      case "tools":
        return <Wrench className={iconClass} />;
      case "ai":
        return <Sparkles className={iconClass} />;
      default:
        return <Code2 className={iconClass} />;
    }
  };

  const getTechIcon = (iconKey) => {
    const iconProps = {
      className: "w-3.5 h-3.5 flex-shrink-0 tech-icon tech-icon--technology",
      strokeWidth: 1.75,
      "aria-hidden": true,
    };

    switch (iconKey) {
      case "js":
        return <Braces {...iconProps} />;
      case "ts":
        return <FileType2 {...iconProps} />;
      case "react":
        return <Atom {...iconProps} />;
      case "mobile":
        return <Smartphone {...iconProps} />;
      case "html":
        return <Layout {...iconProps} />;
      case "css":
        return <Palette {...iconProps} />;
      case "tailwind":
        return <Wind {...iconProps} />;
      case "styled":
        return <Paintbrush {...iconProps} />;
      case "vite":
        return <Zap {...iconProps} />;
      case "lint":
        return <ShieldCheck {...iconProps} />;
      case "format":
        return <AlignLeft {...iconProps} />;
      case "php":
        return <Code2 {...iconProps} />;
      case "mysql":
        return <Database {...iconProps} />;
      case "postgres":
        return <HardDrive {...iconProps} />;
      case "supabase":
        return <Cloud {...iconProps} />;
      case "firebase":
        return <Flame {...iconProps} />;
      case "laravel":
        return <Layers3 {...iconProps} />;
      case "node":
        return <ServerCog {...iconProps} />;
      case "python":
        return <Binary {...iconProps} />;
      case "git":
        return <GitBranch {...iconProps} />;
      case "github":
        return <Github {...iconProps} />;
      case "vscode":
        return <SquareTerminal {...iconProps} />;
      case "figma":
        return <Figma {...iconProps} />;
      case "claude":
        return <Bot {...iconProps} />;
      case "codex":
        return <ScanLine {...iconProps} />;
      case "antigravity":
        return <Orbit {...iconProps} />;
      default:
        return <Cpu {...iconProps} />;
    }
  };

  const getBadgeStyle = (level) => {
    switch (level) {
      case "Practicing":
        return "bg-white/10 text-[#F2F2F2] border-white/20";
      case "Learning":
        return "bg-[#111114] text-[#92929A] border-[#29292F]";
      case "Planning":
        return "bg-[#111114] text-[#65656D] border-[#29292F] italic";
      default:
        return "bg-[#111114] text-[#92929A] border-[#29292F]";
    }
  };

  return (
    <section id="tech" className="py-12 md:py-16 border-t border-[#29292F] relative bg-[#0B0B0D]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
            Technologies &amp; Tools
          </h2>
          <p className="text-xs sm:text-sm text-[#92929A] mt-1.5 max-w-2xl leading-relaxed">
            The tools and technologies I am practicing and learning as I work toward becoming a full-stack developer.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {techCategories.map((category) => (
            <div
              key={category.id}
              className="bg-[#101013] border border-[#29292F] rounded-sm p-4 sm:p-6 shadow-bryl-card flex flex-col"
            >
              {/* Category Header */}
              <div className="flex items-center pb-2.5 sm:pb-3 border-b border-[#29292F] mb-3 sm:mb-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  {getCategoryIcon(category.id)}
                  <h3 className="font-semibold text-sm sm:text-lg text-[#F2F2F2] truncate">
                    {category.name}
                  </h3>
                </div>
              </div>

              {/* Items Sub-grid (2 columns on mobile & desktop) */}
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                {category.items.map((tech) => (
                  <div
                    key={tech.name}
                    className="p-2.5 sm:p-3 rounded-sm bg-[#111114] border border-[#29292F] hover:border-[#3D3D47] transition-colors flex flex-col justify-between min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 sm:mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {getTechIcon(tech.icon)}
                        <span className="font-mono text-[11px] sm:text-xs font-medium text-[#F2F2F2] truncate">
                          {tech.name}
                        </span>
                      </div>
                      <span
                        className={`hidden sm:inline-block font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border flex-shrink-0 ${getBadgeStyle(
                          tech.level
                        )}`}
                      >
                        {tech.level}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
