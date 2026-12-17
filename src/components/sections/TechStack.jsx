import React from "react";
import { techCategories } from "../../data/technologies";
import {
  Code2,
  Database,
  Wrench,
  Sparkles,
  FileCode2,
  Atom,
  Smartphone,
  Layout,
  Palette,
  Wind,
  Paintbrush,
  Zap,
  ShieldCheck,
  AlignLeft,
  Server,
  HardDrive,
  Cloud,
  Layers,
  Cpu,
  GitBranch,
  Github,
  Flame,
  Terminal,
  PenTool,
  Send,
  Bot,
  Orbit,
} from "lucide-react";

export function TechStack() {
  const getCategoryIcon = (id) => {
    switch (id) {
      case "frontend":
        return <Code2 className="w-4 h-4 text-[#F2F2F2]" />;
      case "backend":
        return <Database className="w-4 h-4 text-[#F2F2F2]" />;
      case "tools":
        return <Wrench className="w-4 h-4 text-[#F2F2F2]" />;
      case "ai":
        return <Sparkles className="w-4 h-4 text-[#F2F2F2]" />;
      default:
        return <Code2 className="w-4 h-4 text-[#F2F2F2]" />;
    }
  };

  const getTechIcon = (iconKey) => {
    const toneByIcon = {
      js: "yellow",
      ts: "blue",
      react: "cyan",
      mobile: "violet",
      html: "orange",
      css: "blue",
      tailwind: "cyan",
      styled: "pink",
      vite: "violet",
      lint: "green",
      format: "slate",
      php: "violet",
      node: "green",
      python: "blue",
      mysql: "orange",
      postgres: "blue",
      supabase: "green",
      firebase: "orange",
      laravel: "rose",
      git: "orange",
      github: "slate",
      vscode: "blue",
      figma: "rose",
      postman: "orange",
      claude: "violet",
      codex: "violet",
      antigravity: "cyan",
    };
    const iconClass = `w-3.5 h-3.5 flex-shrink-0 tech-icon tech-icon--${toneByIcon[iconKey] || "slate"}`;
    switch (iconKey) {
      case "js":
      case "ts":
        return <FileCode2 className={iconClass} />;
      case "react":
        return <Atom className={iconClass} />;
      case "mobile":
        return <Smartphone className={iconClass} />;
      case "html":
        return <Layout className={iconClass} />;
      case "css":
        return <Palette className={iconClass} />;
      case "tailwind":
        return <Wind className={iconClass} />;
      case "styled":
        return <Paintbrush className={iconClass} />;
      case "vite":
        return <Zap className={iconClass} />;
      case "lint":
        return <ShieldCheck className={iconClass} />;
      case "format":
        return <AlignLeft className={iconClass} />;
      case "php":
      case "node":
      case "python":
        return <Server className={iconClass} />;
      case "mysql":
      case "postgres":
        return <HardDrive className={iconClass} />;
      case "supabase":
        return <Cloud className={iconClass} />;
      case "firebase":
        return <Flame className={iconClass} />;
      case "laravel":
        return <Layers className={iconClass} />;
      case "git":
        return <GitBranch className={iconClass} />;
      case "github":
        return <Github className={iconClass} />;
      case "vscode":
        return <Terminal className={iconClass} />;
      case "figma":
        return <PenTool className={iconClass} />;
      case "postman":
        return <Send className={iconClass} />;
      case "claude":
      case "codex":
        return <Bot className={iconClass} />;
      case "antigravity":
        return <Orbit className={iconClass} />;
      default:
        return <Cpu className={iconClass} />;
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
