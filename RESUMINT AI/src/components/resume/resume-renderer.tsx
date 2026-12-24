"use client";

import type {
  ResumeFormattingOptions,
  StructuredResume,
  TemplateId,
} from "@/types/resume";
import { cn } from "@/lib/utils";

interface ResumeRendererProps {
  data: StructuredResume;
  template: TemplateId;
  formatting?: ResumeFormattingOptions;
  className?: string;
}

export function ResumeRenderer({
  data,
  template,
  formatting,
  className,
}: ResumeRendererProps) {
  const isClassic = template === "ats-classic";
  const isExecutive = template === "modern-executive";

  const accentColor = isClassic ? "#182230" : formatting?.accentColor || "#14243A";
  const showDividers = formatting?.showDividers !== false;

  const fontScaleClass =
    formatting?.fontScale === "compact"
      ? "text-[11px] leading-[1.42]"
      : formatting?.fontScale === "spacious"
      ? "text-[13px] leading-[1.55]"
      : "text-[12px] leading-[1.48]";

  const contactItems = [
    data.contact.email,
    data.contact.phone,
    data.contact.location,
    data.contact.linkedin,
    data.contact.github,
    data.contact.website,
  ]
    .map((v) => (v || "").trim())
    .filter(Boolean);

  const SectionHeading = ({ title }: { title: string }) => (
    <h2
      className={cn(
        "uppercase font-bold tracking-[0.08em] mb-2 mt-4",
        isClassic
          ? "text-[11px] border-b border-[#182230] pb-0.5 text-[#182230]"
          : isExecutive
          ? "text-[10.5px] pb-1"
          : "text-[11px] pb-1"
      )}
      style={{
        color: isClassic ? "#182230" : accentColor,
        borderBottom:
          !isClassic && showDividers
            ? `${isExecutive ? "1.5px" : "1px"} solid #D0D5DD`
            : isClassic
            ? undefined
            : "none",
      }}
    >
      {title}
    </h2>
  );

  return (
    <article
      className={cn(
        "a4-page a4-print-root mx-auto text-[#182230] overflow-hidden",
        isClassic ? "font-serif" : "font-sans",
        fontScaleClass,
        className
      )}
    >
      {/* Header */}
      {isExecutive ? (
        <header
          className="px-11 pt-8 pb-6 text-white"
          style={{ backgroundColor: accentColor }}
        >
          <h1 className="font-display text-[26px] font-bold tracking-[0.04em] uppercase leading-tight">
            {data.contact.fullName || "Candidate Name"}
          </h1>
          {data.contact.headline && (
            <p className="mt-1 text-[13px] text-white/85 font-normal">
              {data.contact.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-white/90">
              {contactItems.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2.5">
                  <span>{item}</span>
                  {idx < contactItems.length - 1 && (
                    <span className="opacity-45">|</span>
                  )}
                </span>
              ))}
            </div>
          )}
        </header>
      ) : isClassic ? (
        <header className="px-11 pt-10 pb-3 text-center border-b border-[#182230] mx-11 px-0">
          <h1 className="text-[24px] font-bold text-[#182230] leading-tight">
            {data.contact.fullName || "Candidate Name"}
          </h1>
          {data.contact.headline && (
            <p className="mt-0.5 text-[12px] italic text-[#475467]">
              {data.contact.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <p className="mt-1.5 text-[10.5px] text-[#475467]">
              {contactItems.join("  |  ")}
            </p>
          )}
        </header>
      ) : (
        <header
          className="mx-11 pt-10 pb-4"
          style={{ borderBottom: `2px solid ${accentColor}` }}
        >
          <h1
            className="font-display text-[26px] font-bold leading-tight tracking-tight"
            style={{ color: accentColor }}
          >
            {data.contact.fullName || "Candidate Name"}
          </h1>
          {data.contact.headline && (
            <p className="mt-1 text-[13px] text-[#667085] font-medium">
              {data.contact.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-[#475467]">
              {contactItems.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2.5">
                  <span>{item}</span>
                  {idx < contactItems.length - 1 && (
                    <span className="text-[#CBD5E1]">|</span>
                  )}
                </span>
              ))}
            </div>
          )}
        </header>
      )}

      {/* Body */}
      <div className={cn("px-11 pb-11", isExecutive ? "pt-4" : "pt-2")}>
        {data.summary?.trim() && (
          <section>
            <SectionHeading title="Professional Summary" />
            <p className="text-[#182230] whitespace-pre-line">{data.summary}</p>
          </section>
        )}

        {data.skills.length > 0 && (
          <section>
            <SectionHeading title="Technical Skills & Core Competencies" />
            <div className="space-y-1">
              {data.skills.map((group, idx) => (
                <p key={idx} className="text-[#182230]">
                  {group.category && (
                    <strong className="font-semibold">{group.category}: </strong>
                  )}
                  <span>{group.items.filter(Boolean).join(", ")}</span>
                </p>
              ))}
            </div>
          </section>
        )}

        {data.experience.length > 0 && (
          <section>
            <SectionHeading title="Work Experience" />
            <div className="space-y-3.5">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-bold text-[#182230]">{exp.role}</h3>
                    <span className="text-[10.5px] text-[#667085] whitespace-nowrap shrink-0">
                      {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                  <p className="text-[11.5px] italic text-[#475467]">
                    {[exp.company, exp.location].filter(Boolean).join(" | ")}
                  </p>
                  {exp.bullets.length > 0 && (
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-[#182230]">
                      {exp.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section>
            <SectionHeading title="Projects" />
            <div className="space-y-3">
              {data.projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-bold text-[#182230]">
                      {proj.name}
                      {proj.role ? (
                        <span className="font-normal text-[#475467]">
                          {" "}
                          — {proj.role}
                        </span>
                      ) : null}
                    </h3>
                    {proj.date && (
                      <span className="text-[10.5px] text-[#667085] whitespace-nowrap shrink-0">
                        {proj.date}
                      </span>
                    )}
                  </div>
                  {(proj.technologies && proj.technologies.length > 0) || proj.link ? (
                    <p className="text-[11px] italic text-[#475467]">
                      {proj.technologies && proj.technologies.length > 0
                        ? `Technologies: ${proj.technologies.join(", ")}`
                        : proj.link}
                    </p>
                  ) : null}
                  {proj.bullets.length > 0 && (
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[#182230]">
                      {proj.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section>
            <SectionHeading title="Education" />
            <div className="space-y-2.5">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-bold text-[#182230]">{edu.degree}</h3>
                    {(edu.startDate || edu.endDate) && (
                      <span className="text-[10.5px] text-[#667085] whitespace-nowrap shrink-0">
                        {[edu.startDate, edu.endDate].filter(Boolean).join(" – ")}
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] italic text-[#475467]">
                    {[edu.institution, edu.location].filter(Boolean).join(" | ")}
                  </p>
                  {edu.details && edu.details.length > 0 && (
                    <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[#182230]">
                      {edu.details.map((d, dIdx) => (
                        <li key={dIdx}>{d}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.certifications.length > 0 && (
          <section>
            <SectionHeading title="Certifications" />
            <div className="space-y-1.5">
              {data.certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="flex items-baseline justify-between gap-4"
                >
                  <p className="text-[#182230]">
                    <span className="font-semibold">{cert.name}</span>
                    {cert.issuer ? (
                      <span className="text-[#475467]"> ({cert.issuer})</span>
                    ) : null}
                  </p>
                  {cert.date && (
                    <span className="text-[10.5px] text-[#667085] whitespace-nowrap shrink-0">
                      {cert.date}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.achievements.length > 0 && (
          <section>
            <SectionHeading title="Achievements" />
            <ul className="list-disc pl-4 space-y-1 text-[#182230]">
              {data.achievements.map((ach) => (
                <li key={ach.id}>
                  <span className="font-semibold">{ach.title}</span>
                  {ach.description ? `: ${ach.description}` : ""}
                  {ach.date ? (
                    <span className="text-[#667085]"> ({ach.date})</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
