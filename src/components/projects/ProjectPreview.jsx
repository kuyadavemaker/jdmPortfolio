import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  Box,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Database,
  Layers,
  LayoutDashboard,
  Smartphone,
  Users,
} from "lucide-react";

const previewIcons = {
  mobile: Smartphone,
  ai: BrainCircuit,
  database: Database,
  portal: LayoutDashboard,
  people: Users,
  schedule: CalendarDays,
  equipment: Box,
  analytics: Activity,
  prescription: ClipboardList,
  reminder: Bell,
  confirmation: CheckCircle2,
};

function ImagePreview({ preview, compact }) {
  const [hasError, setHasError] = useState(!preview.src);

  return (
    <figure
      className={`project-preview project-preview--image ${
        compact ? "project-preview--compact" : "project-preview--detail"
      }`}
    >
      {hasError ? (
        <div className="project-preview__unavailable">
          Screenshot unavailable
        </div>
      ) : (
        <img
          src={preview.src}
          alt={preview.alt || preview.label || "Project screenshot"}
          onError={() => setHasError(true)}
          className="project-preview__image"
          loading="lazy"
        />
      )}
      {preview.caption && (
        <figcaption className="project-preview__caption">
          {preview.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function ProjectPreview({ preview, compact = false }) {
  if (!preview) return null;

  if (preview.type === "image") {
    return <ImagePreview key={preview.src} preview={preview} compact={compact} />;
  }

  const steps = preview.steps || [];
  const accessibleDescription =
    preview.accessibleDescription ||
    `${preview.label}: ${steps.map((step) => step.title).join(" to ")}`;

  return (
    <figure
      className={`project-preview ${
        compact ? "project-preview--compact" : "project-preview--detail"
      }`}
      role="img"
      aria-label={accessibleDescription}
    >
      <figcaption className="project-preview__heading">
        <span className="project-preview__eyebrow">{preview.label}</span>
        <span className="project-preview__kind">
          {preview.type === "workflow" ? "WORKFLOW" : "SYSTEM FLOW"}
        </span>
      </figcaption>

      <div className="project-preview__flow" aria-hidden="true">
        {steps.map((step, index) => {
          const Icon = previewIcons[step.icon] || Layers;

          return (
            <React.Fragment key={step.title}>
              <div className="project-preview__step">
                <span className="project-preview__icon-frame">
                  <Icon className="project-preview__icon" aria-hidden="true" />
                </span>
                <span className="project-preview__step-copy">
                  <span className="project-preview__step-title">
                    {step.title}
                  </span>
                  <span className="project-preview__step-detail">
                    {step.detail}
                  </span>
                </span>
              </div>
              {index < steps.length - 1 && (
                <ArrowRight
                  className="project-preview__connector"
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </figure>
  );
}
