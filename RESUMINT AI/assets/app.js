/* RESUMINT AI — Standalone Interactive Workspace (Zero-Backend Local Mode)
 * Never fabricates facts; runs honest rule-based editorial checks in the browser.
 * For AI-powered Gemini refinement, Auth, and Supabase storage, run the Next.js app.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "resumint_ai_local_workspace_v1";

  const SAMPLE_RAW_TEXT = `Aarav Sharma
Backend Software Developer
aarav.sharma@example.com | +91 98765 43210 | Bengaluru, India | github.com/aaravsharma

OBJECTIVE
Looking for a challenging role where I can utilize my skills and grow as a hard worker in a reputed company. References available upon request.

WORK EXPERIENCE
Software Developer — Northstar Systems (2022 - Present)
- Responsible for working on backend REST APIs using Node.js and PostgreSQL for internal reporting tools.
- Helped the team with database queries and fixing bugs every day.
- Worked on backend API endpoints and bug fixing.
- Participated in code reviews and sprint planning meetings with the engineering team.

Junior Developer — Crestline Digital (2021 - 2022)
- Was responsible for maintaining web forms and handling various tasks assigned by the manager.
- Assisted with testing web pages and updating documentation.
- Very good at working with Git and collaborating with designers.

PROJECTS
Inventory Sync Utility (Python, SQL, Git)
- Built a scheduled script that checked warehouse CSV exports and synced records into PostgreSQL.
- Helped the team with database queries and fixing bugs every day.

SKILLS
Python, JavaScript, Node.js, PostgreSQL, SQL, Git, Python, HTML, CSS, team player, hard worker, MS Word, good communication

EDUCATION
B.Tech in Computer Science — National Institute of Engineering (2017 - 2021)
CGPA: 8.4 / 10`;

  const SAMPLE_STRUCTURED = {
    contact: {
      fullName: "Aarav Sharma",
      headline: "Backend Software Developer",
      email: "aarav.sharma@example.com",
      phone: "+91 98765 43210",
      location: "Bengaluru, India",
      github: "github.com/aaravsharma",
      linkedin: "",
      website: ""
    },
    summary:
      "Backend Software Developer experienced in building and maintaining REST APIs, optimizing relational database workflows, and collaborating in agile engineering teams using Node.js, Python, and PostgreSQL.",
    experience: [
      {
        id: "exp-1",
        role: "Software Developer",
        company: "Northstar Systems",
        location: "Bengaluru, India",
        startDate: "2022",
        endDate: "Present",
        bullets: [
          "Developed and maintained backend REST APIs using Node.js and PostgreSQL for internal reporting tools.",
          "Optimized database queries and resolved recurring production defects across core services.",
          "Contributed to code reviews and sprint planning meetings to maintain consistent engineering quality."
        ]
      },
      {
        id: "exp-2",
        role: "Junior Developer",
        company: "Crestline Digital",
        location: "",
        startDate: "2021",
        endDate: "2022",
        bullets: [
          "Maintained web forms and delivered assigned application updates alongside senior engineers.",
          "Supported QA testing of web interfaces and maintained up-to-date technical documentation."
        ]
      }
    ],
    projects: [
      {
        id: "proj-1",
        name: "Inventory Sync Utility",
        technologies: "Python, SQL, PostgreSQL, Git",
        date: "",
        bullets: [
          "Built a scheduled script to validate warehouse CSV exports and synchronize records into PostgreSQL."
        ]
      }
    ],
    skills: [
      { category: "Languages & Backend", items: "Python, JavaScript, Node.js, SQL" },
      { category: "Databases & Tools", items: "PostgreSQL, Git, HTML, CSS" }
    ],
    education: [
      {
        id: "edu-1",
        degree: "B.Tech in Computer Science",
        institution: "National Institute of Engineering",
        startDate: "2017",
        endDate: "2021",
        details: "CGPA: 8.4 / 10"
      }
    ]
  };

  const WEAK_PHRASES = [
    {
      pattern: /\bresponsible for working on\b/gi,
      label: "Weak opening phrase",
      suggestion: "Developed and maintained",
      reason: "Replaces passive responsibility phrasing with a direct action verb while keeping the same task."
    },
    {
      pattern: /\bwas responsible for\b/gi,
      label: "Passive wording",
      suggestion: "Managed / Delivered",
      reason: "Active verbs clarify direct contribution without inventing outcomes."
    },
    {
      pattern: /\bresponsible for\b/gi,
      label: "Passive wording",
      suggestion: "Led / Maintained / Executed",
      reason: "Direct action verbs improve readability in corporate resumes."
    },
    {
      pattern: /\bhelped (the team )?with\b/gi,
      label: "Informal / vague phrasing",
      suggestion: "Supported / Collaborated on",
      reason: "Uses concise professional wording instead of casual phrasing."
    },
    {
      pattern: /\bworked on\b/gi,
      label: "Generic verb",
      suggestion: "Developed / Built / Maintained",
      reason: "Specific technical verbs communicate work scope more clearly."
    },
    {
      pattern: /\bhandling various tasks\b/gi,
      label: "Vague filler",
      suggestion: "executing assigned engineering and operational deliverables",
      reason: "Eliminates vague filler phrasing while staying truthful to the original text."
    },
    {
      pattern: /\bvery good at\b/gi,
      label: "Informal tone",
      suggestion: "Experienced in",
      reason: "Replaces conversational phrasing with restrained corporate language."
    },
    {
      pattern: /\bhard worker\b/gi,
      label: "Generic trait",
      suggestion: "(Remove or demonstrate via work history)",
      reason: "Self-declared adjectives dilute space better spent on verifiable skills and experience."
    },
    {
      pattern: /\bteam player\b/gi,
      label: "Cliché soft skill",
      suggestion: "(Remove or show through collaborative bullets)",
      reason: "Recruiters prefer concrete teamwork examples in experience sections."
    },
    {
      pattern: /\bgood communication\b/gi,
      label: "Generic claim",
      suggestion: "(Demonstrate via documentation/code review bullets)",
      reason: "Avoids generic unsupported labels inside technical skills lists."
    },
    {
      pattern: /\bparticipated in\b/gi,
      label: "Low-impact verb",
      suggestion: "Contributed to",
      reason: "Tightens phrasing while preserving the factual level of involvement."
    },
    {
      pattern: /\bassisted with\b/gi,
      label: "Weak verb",
      suggestion: "Supported",
      reason: "Cleaner and more concise corporate phrasing."
    },
    {
      pattern: /\bMS Word\b/gi,
      label: "Baseline tool",
      suggestion: "(Consider omitting for technical roles)",
      reason: "Basic office tools are usually assumed for engineering positions."
    }
  ];

  const UNNECESSARY_PATTERNS = [
    { pattern: /references available upon request/gi, reason: "Outdated resume footer; employers ask for references separately when needed." },
    { pattern: /looking for a challenging role/gi, reason: "Generic objective statement cliché; replace with a concise, fact-based summary." },
    { pattern: /\b(date of birth|dob|marital status|religion|nationality|father'?s name)\b/gi, reason: "Personal demographic details are unnecessary on standard corporate resumes." }
  ];

  const STANDARD_SECTIONS = [
    { key: "experience", label: "Experience", regex: /\b(work experience|experience|employment|career history)\b/i },
    { key: "education", label: "Education", regex: /\b(education|academic|qualification)\b/i },
    { key: "skills", label: "Skills", regex: /\b(skills|technical skills|competencies|technologies)\b/i },
    { key: "projects", label: "Projects", regex: /\b(projects|portfolio|key projects)\b/i },
    { key: "summary", label: "Summary", regex: /\b(summary|profile|about me|professional summary)\b/i }
  ];

  const defaultState = {
    rawText: "",
    targetRole: "Software Developer",
    targetCompany: "",
    jobDescription: "",
    filename: "",
    template: "corporate-professional",
    accentColor: "#14243a",
    analysis: null,
    changes: [],
    structured: JSON.parse(JSON.stringify(SAMPLE_STRUCTURED)),
    activeTab: "upload"
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Object.assign({}, defaultState, parsed, {
          structured: parsed.structured || JSON.parse(JSON.stringify(SAMPLE_STRUCTURED))
        });
      }
    } catch (_) {
      // ignore storage errors
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore quota errors
    }
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function normalizeLine(s) {
    return s.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  }

  /* Heuristic parser: converts raw pasted/uploaded text into structured resume sections */
  function parseRawTextToStructured(raw) {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return JSON.parse(JSON.stringify(SAMPLE_STRUCTURED));

    const result = {
      contact: {
        fullName: lines[0].slice(0, 64),
        headline: "",
        email: "",
        phone: "",
        location: "",
        github: "",
        linkedin: "",
        website: ""
      },
      summary: "",
      experience: [],
      projects: [],
      skills: [],
      education: []
    };

    const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) result.contact.email = emailMatch[0];
    const phoneMatch = raw.match(/(\+?\d[\d\s\-()]{8,16}\d)/);
    if (phoneMatch) result.contact.phone = phoneMatch[0].trim();
    const ghMatch = raw.match(/github\.com\/[a-zA-Z0-9_-]+/i);
    if (ghMatch) result.contact.github = ghMatch[0];
    const liMatch = raw.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
    if (liMatch) result.contact.linkedin = liMatch[0];

    if (lines[1] && !lines[1].includes("@") && !lines[1].match(/^(summary|objective|experience|work experience|skills|education|projects)/i)) {
      result.contact.headline = lines[1].slice(0, 80);
    }

    let currentSection = "header";
    const bucket = { summary: [], experience: [], projects: [], skills: [], education: [] };

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const cleanHeading = line.replace(/[:\-_]+$/g, "").trim();
      if (/^(summary|professional summary|profile|objective)$/i.test(cleanHeading)) {
        currentSection = "summary"; continue;
      }
      if (/^(work experience|experience|employment|career history)$/i.test(cleanHeading)) {
        currentSection = "experience"; continue;
      }
      if (/^(projects|key projects|personal projects)$/i.test(cleanHeading)) {
        currentSection = "projects"; continue;
      }
      if (/^(skills|technical skills|core competencies|technologies)$/i.test(cleanHeading)) {
        currentSection = "skills"; continue;
      }
      if (/^(education|academic background|qualifications)$/i.test(cleanHeading)) {
        currentSection = "education"; continue;
      }
      if (bucket[currentSection]) bucket[currentSection].push(line);
    }

    if (bucket.summary.length) {
      result.summary = bucket.summary
        .join(" ")
        .replace(/references available upon request\.?/gi, "")
        .trim();
    }

    // Parse experience entries
    let curExp = null;
    bucket.experience.forEach((line) => {
      if (/^[-•*]\s+/.test(line)) {
        const text = line.replace(/^[-•*]\s+/, "").trim();
        if (!curExp) {
          curExp = { id: "exp-" + (result.experience.length + 1), role: "Role", company: "", startDate: "", endDate: "", bullets: [] };
          result.experience.push(curExp);
        }
        curExp.bullets.push(text);
      } else {
        const dateMatch = line.match(/\(([^)]*\d{4}[^)]*)\)/);
        const dateText = dateMatch ? dateMatch[1] : "";
        const main = dateMatch ? line.replace(dateMatch[0], "").trim() : line;
        const parts = main.split(/\s+[—–-]\s+|\s+\|\s+/);
        const dateParts = dateText.split(/\s*[–-]\s*/);
        curExp = {
          id: "exp-" + (result.experience.length + 1),
          role: parts[0] || main,
          company: parts[1] || "",
          startDate: (dateParts[0] || "").trim(),
          endDate: (dateParts[1] || "").trim(),
          bullets: []
        };
        result.experience.push(curExp);
      }
    });

    // Parse projects
    let curProj = null;
    bucket.projects.forEach((line) => {
      if (/^[-•*]\s+/.test(line)) {
        const text = line.replace(/^[-•*]\s+/, "").trim();
        if (!curProj) {
          curProj = { id: "proj-" + (result.projects.length + 1), name: "Project", technologies: "", date: "", bullets: [] };
          result.projects.push(curProj);
        }
        curProj.bullets.push(text);
      } else {
        const techMatch = line.match(/\(([^)]+)\)/);
        curProj = {
          id: "proj-" + (result.projects.length + 1),
          name: techMatch ? line.replace(techMatch[0], "").trim() : line,
          technologies: techMatch ? techMatch[1].trim() : "",
          date: "",
          bullets: []
        };
        result.projects.push(curProj);
      }
    });

    // Parse skills deduplicated
    if (bucket.skills.length) {
      const seen = new Set();
      const rawItems = bucket.skills
        .join(", ")
        .split(/[,;|]+/)
        .map((s) => s.trim())
        .filter((s) => {
          if (!s) return false;
          const k = s.toLowerCase();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      result.skills.push({ category: "Technical Skills", items: rawItems.join(", ") });
    }

    // Parse education
    if (bucket.education.length) {
      const degreeLine = bucket.education[0];
      const dateMatch = degreeLine.match(/\(([^)]*\d{4}[^)]*)\)/);
      const cleanLine = dateMatch ? degreeLine.replace(dateMatch[0], "").trim() : degreeLine;
      const parts = cleanLine.split(/\s+[—–-]\s+/);
      const dParts = (dateMatch ? dateMatch[1] : "").split(/\s*[–-]\s*/);
      result.education.push({
        id: "edu-1",
        degree: parts[0] || cleanLine,
        institution: parts[1] || "",
        startDate: (dParts[0] || "").trim(),
        endDate: (dParts[1] || "").trim(),
        details: bucket.education.slice(1).join(" · ")
      });
    }

    return result;
  }

  /* Run honest rule-based editorial analysis */
  function analyzeResumeText(raw, targetRole, jobDescription) {
    const text = raw.trim();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const recommendedLength = wordCount > 750 ? "2 pages (consider trimming)" : wordCount > 450 ? "1–2 pages" : "1 page";

    const repetitions = [];
    const language = [];
    const unnecessary = [];
    const changes = [];
    const seenBullets = new Map();

    // 1. Duplicate bullets / near-duplicate lines
    lines.forEach((line) => {
      if (line.length < 18) return;
      const cleaned = line.replace(/^[-•*]\s+/, "").trim();
      const norm = normalizeLine(cleaned);
      if (!norm) return;
      if (seenBullets.has(norm)) {
        repetitions.push({
          category: "Duplicate bullet / line",
          excerpt: cleaned,
          recommendation: "Remove the repeated occurrence and keep the strongest instance under the most relevant section."
        });
        changes.push({
          id: "chg-rep-" + changes.length,
          section: "Structure",
          changeType: "removed",
          original: cleaned,
          refined: "(Removed duplicate entry)",
          reason: "Exact duplicate content detected across the resume.",
          status: "accepted"
        });
      } else {
        seenBullets.set(norm, true);
      }
    });

    // 2. Duplicate skills
    const skillHeaderIdx = lines.findIndex((l) => /^(skills|technical skills|core competencies)/i.test(l.replace(/[:\-_]+$/g, "")));
    if (skillHeaderIdx !== -1) {
      const skillLines = [];
      for (let i = skillHeaderIdx + 1; i < lines.length; i++) {
        if (/^(education|projects|experience|certifications|achievements)/i.test(lines[i].replace(/[:\-_]+$/g, ""))) break;
        skillLines.push(lines[i]);
      }
      const seenSkills = new Map();
      skillLines.join(", ").split(/[,;|]+/).map((s) => s.trim()).filter(Boolean).forEach((skill) => {
        const key = skill.toLowerCase();
        if (seenSkills.has(key)) {
          repetitions.push({
            category: "Repeated skill",
            excerpt: skill,
            recommendation: `List "${skill}" once inside an organized skill category.`
          });
          changes.push({
            id: "chg-skl-" + changes.length,
            section: "Skills",
            changeType: "removed",
            original: skill,
            refined: "(Deduplicated in Skills section)",
            reason: "Skill was listed more than once.",
            status: "accepted"
          });
        } else {
          seenSkills.set(key, true);
        }
      });
    }

    // 3. Weak & informal phrasing
    const seenLang = new Set();
    lines.forEach((line) => {
      WEAK_PHRASES.forEach((rule) => {
        rule.pattern.lastIndex = 0;
        const match = rule.pattern.exec(line);
        if (match) {
          const key = match[0].toLowerCase() + "::" + line.slice(0, 32).toLowerCase();
          if (seenLang.has(key)) return;
          seenLang.add(key);
          const cleaned = line.replace(/^[-•*]\s+/, "").trim();
          const suggestedLine = rule.suggestion.startsWith("(")
            ? cleaned
            : cleaned.replace(rule.pattern, rule.suggestion);
          language.push({
            label: rule.label,
            original: cleaned,
            suggestion: rule.suggestion.startsWith("(") ? rule.suggestion : suggestedLine,
            reason: rule.reason
          });
          changes.push({
            id: "chg-lng-" + changes.length,
            section: "Language",
            changeType: "refined",
            original: cleaned,
            refined: rule.suggestion.startsWith("(") ? `${rule.suggestion} — ${match[0]}` : suggestedLine,
            reason: rule.reason,
            status: "accepted"
          });
        }
      });
    });

    // 4. Unnecessary / outdated info
    UNNECESSARY_PATTERNS.forEach((rule) => {
      rule.pattern.lastIndex = 0;
      const match = rule.pattern.exec(text);
      if (match) {
        unnecessary.push({
          excerpt: match[0],
          reason: rule.reason,
          recommendation: "Remove this line to keep focus on relevant qualifications."
        });
        changes.push({
          id: "chg-unn-" + changes.length,
          section: "Relevance",
          changeType: "removed",
          original: match[0],
          refined: "(Removed unnecessary phrase)",
          reason: rule.reason,
          status: "accepted"
        });
      }
    });

    // 5. Section headings & ATS readability check
    const presentSections = STANDARD_SECTIONS.filter((s) => s.regex.test(text)).map((s) => s.label);
    const missingSections = STANDARD_SECTIONS.filter((s) => !s.regex.test(text)).map((s) => s.label);
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
    const hasPhone = /(\+?\d[\d\s\-()]{8,16}\d)/.test(text);

    // 6. Optional Job Description keyword overlap
    let jdStats = null;
    if (jobDescription && jobDescription.trim().length > 20) {
      const stopWords = new Set(["the", "and", "for", "with", "that", "this", "from", "will", "have", "your", "our", "are", "you", "not", "but", "all", "can", "into", "more", "about", "team", "work", "role", "experience", "years", "using", "strong", "skills", "ability"]);
      const jdWords = Array.from(new Set(
        jobDescription.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/)
          .filter((w) => w.length >= 4 && !stopWords.has(w))
      )).slice(0, 24);
      const lowerResume = text.toLowerCase();
      const matched = jdWords.filter((w) => lowerResume.includes(w));
      const missing = jdWords.filter((w) => !lowerResume.includes(w));
      jdStats = { matched, missing: missing.slice(0, 12) };
    }

    return {
      wordCount,
      lineCount: lines.length,
      recommendedLength,
      targetRole: targetRole || "General Corporate",
      repetitions,
      language,
      unnecessary,
      presentSections,
      missingSections,
      hasEmail,
      hasPhone,
      jdStats,
      changes,
      analyzedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
  }

  /* Switch workspace tabs */
  function setTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === "panel-" + tabName);
    });
    saveState();
    if (tabName === "preview") renderResumePreview();
    if (tabName === "compare") renderComparePanel();
    if (tabName === "analysis") renderAnalysisPanel();
  }

  function renderAnalysisPanel() {
    const container = document.getElementById("analysis-content");
    if (!container) return;
    const a = state.analysis;
    if (!a) {
      container.innerHTML = `
        <div class="alert alert-info">
          <div>
            <strong>No analysis report yet.</strong> Paste your resume text, upload a <code>.txt</code>/<code>.pdf</code> file, or click <strong>Load Sample Resume</strong> in the Upload tab, then click <strong>Run Local Analysis</strong>.
          </div>
        </div>`;
      return;
    }

    const totalIssues = a.repetitions.length + a.language.length + a.unnecessary.length;
    const repHtml = a.repetitions.length
      ? a.repetitions.map((r) => `
          <div class="finding-card">
            <div class="finding-top">
              <strong>${esc(r.category)}</strong>
              <span class="badge badge-error">Repetition</span>
            </div>
            <div class="finding-excerpt">${esc(r.excerpt)}</div>
            <p style="font-size:13px; color:var(--text-secondary);">${esc(r.recommendation)}</p>
          </div>`).join("")
      : `<div class="alert alert-success">No exact duplicate bullets or repeated skills detected.</div>`;

    const langHtml = a.language.length
      ? a.language.map((l) => `
          <div class="finding-card">
            <div class="finding-top">
              <strong>${esc(l.label)}</strong>
              <span class="badge badge-warning">Language</span>
            </div>
            <div class="finding-excerpt">Original: ${esc(l.original)}</div>
            <p style="font-size:13px; color:var(--success); margin-bottom:4px;"><strong>Suggested:</strong> ${esc(l.suggestion)}</p>
            <p style="font-size:12.5px; color:var(--text-secondary);">${esc(l.reason)}</p>
          </div>`).join("")
      : `<div class="alert alert-success">No common weak or informal phrasing patterns detected.</div>`;

    const unnHtml = a.unnecessary.length
      ? a.unnecessary.map((u) => `
          <div class="finding-card">
            <div class="finding-top">
              <strong>Unnecessary / Outdated Content</strong>
              <span class="badge badge-info">Trim</span>
            </div>
            <div class="finding-excerpt">${esc(u.excerpt)}</div>
            <p style="font-size:13px; color:var(--text-secondary);">${esc(u.reason)} ${esc(u.recommendation)}</p>
          </div>`).join("")
      : `<div class="alert alert-success">No outdated personal info or cliché footers detected.</div>`;

    const jdHtml = a.jdStats
      ? `
        <div class="card" style="margin-top:18px;">
          <h4 style="font-size:15px;">Target Job Description Keyword Check</h4>
          <p style="font-size:12.5px; color:var(--text-secondary); margin-top:4px;">
            Only add missing keywords if they genuinely reflect your real experience.
          </p>
          <div style="margin-top:12px;">
            <strong style="font-size:12px; color:var(--success);">Present (${a.jdStats.matched.length}):</strong>
            <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
              ${a.jdStats.matched.length ? a.jdStats.matched.map((w) => `<span class="badge badge-success">${esc(w)}</span>`).join("") : `<span style="font-size:12px; color:var(--text-secondary);">None matched yet</span>`}
            </div>
          </div>
          <div style="margin-top:12px;">
            <strong style="font-size:12px; color:var(--warning);">Missing from text (${a.jdStats.missing.length}):</strong>
            <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
              ${a.jdStats.missing.length ? a.jdStats.missing.map((w) => `<span class="badge badge-warning">${esc(w)}</span>`).join("") : `<span style="font-size:12px; color:var(--success);">All sampled JD keywords present</span>`}
            </div>
          </div>
        </div>`
      : "";

    container.innerHTML = `
      <div class="alert alert-info">
        <div>
          <strong>Local Browser Mode Report</strong> (Analyzed at ${esc(a.analyzedAt)} for <strong>${esc(a.targetRole)}</strong>). These checks run strictly in your browser with rule-based heuristics. Connect the Next.js + Gemini API backend for full contextual AI rewriting.
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-label">Word Count</div>
          <div class="stat-value">${a.wordCount}</div>
          <div class="stat-sub">Recommended: ${esc(a.recommendedLength)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Items Flagged</div>
          <div class="stat-value">${totalIssues}</div>
          <div class="stat-sub">Across repetition, tone &amp; clutter</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Duplicates Found</div>
          <div class="stat-value">${a.repetitions.length}</div>
          <div class="stat-sub">Repeated bullets or skills</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Standard Headings</div>
          <div class="stat-value">${a.presentSections.length}/${STANDARD_SECTIONS.length}</div>
          <div class="stat-sub">${a.hasEmail && a.hasPhone ? "Email & phone detected" : "Check contact details"}</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <div class="card">
          <h4 style="font-size:14.5px; margin-bottom:10px;">ATS &amp; Structure Check</h4>
          <p style="font-size:13px; color:var(--text-secondary); margin-bottom:10px;">
            Readability checks standard corporate headings and plain-text clarity only; no platform can guarantee ATS selection.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
            ${a.presentSections.map((s) => `<span class="badge badge-success">Found: ${esc(s)}</span>`).join("")}
            ${a.missingSections.map((s) => `<span class="badge badge-warning">Missing: ${esc(s)}</span>`).join("")}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <span class="badge ${a.hasEmail ? "badge-success" : "badge-error"}">${a.hasEmail ? "Email present" : "Email missing"}</span>
            <span class="badge ${a.hasPhone ? "badge-success" : "badge-warning"}">${a.hasPhone ? "Phone present" : "Phone not detected"}</span>
          </div>
        </div>
        <div class="card">
          <h4 style="font-size:14.5px; margin-bottom:8px;">Editorial Next Steps</h4>
          <p style="font-size:13px; color:var(--text-secondary); margin-bottom:12px;">
            Review each flagged edit side-by-side in <strong>Compare Changes</strong>, then customize and export your A4 resume in <strong>Preview &amp; Export</strong>.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" data-goto-tab="compare">Open Compare Changes</button>
            <button type="button" class="btn btn-outline btn-sm" data-goto-tab="preview">Open Live A4 Preview</button>
          </div>
        </div>
      </div>

      <h3 style="font-size:16px; margin:20px 0 10px;">1. Repetitive Content (${a.repetitions.length})</h3>
      ${repHtml}

      <h3 style="font-size:16px; margin:22px 0 10px;">2. Language &amp; Clarity (${a.language.length})</h3>
      ${langHtml}

      <h3 style="font-size:16px; margin:22px 0 10px;">3. Unnecessary Information (${a.unnecessary.length})</h3>
      ${unnHtml}

      ${jdHtml}
    `;

    container.querySelectorAll("[data-goto-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.dataset.gotoTab));
    });
  }

  function renderComparePanel() {
    const container = document.getElementById("compare-content");
    if (!container) return;
    if (!state.changes || state.changes.length === 0) {
      container.innerHTML = `
        <div class="alert alert-info">
          <div><strong>No comparison items yet.</strong> Load a sample resume or run analysis on your resume text to inspect side-by-side editorial suggestions.</div>
        </div>`;
      return;
    }

    const acceptedCount = state.changes.filter((c) => c.status === "accepted").length;
    container.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
        <div>
          <strong style="font-size:15px; color:var(--navy-900);">Before-and-After Editorial Diff</strong>
          <p style="font-size:13px; color:var(--text-secondary);">${acceptedCount} of ${state.changes.length} suggestions accepted. Toggle any change below to keep or restore the original.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-accept-all">Accept All</button>
          <button type="button" class="btn btn-primary btn-sm" data-goto-tab="preview">Proceed to Preview &amp; Export</button>
        </div>
      </div>
      ${state.changes.map((c, idx) => `
        <div class="compare-item">
          <div class="compare-item-head">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="badge ${c.changeType === "removed" ? "badge-error" : "badge-info"}">${esc(c.changeType.toUpperCase())}</span>
              <strong style="font-size:13px;">${esc(c.section)}</strong>
              <span style="font-size:12px; color:var(--text-secondary);">— ${esc(c.reason)}</span>
            </div>
            <button type="button" class="btn btn-sm ${c.status === "accepted" ? "btn-outline" : "btn-primary"}" data-toggle-change="${idx}">
              ${c.status === "accepted" ? "Restore Original" : "Accept Refinement"}
            </button>
          </div>
          <div class="compare-cols">
            <div class="compare-col">
              <div class="compare-label" style="color:var(--error);">Original</div>
              <div>${esc(c.original)}</div>
            </div>
            <div class="compare-col">
              <div class="compare-label" style="color:var(--success);">${c.status === "accepted" ? "Refined (Active)" : "Refined (Restored to Original)"}</div>
              <div style="${c.status === "accepted" ? "" : "opacity:0.55; text-decoration:line-through;"}">${esc(c.refined)}</div>
            </div>
          </div>
        </div>`).join("")}
    `;

    container.querySelectorAll("[data-toggle-change]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.toggleChange);
        state.changes[i].status = state.changes[i].status === "accepted" ? "restored" : "accepted";
        saveState();
        renderComparePanel();
        showToast(state.changes[i].status === "accepted" ? "Refinement accepted" : "Restored original phrasing");
      });
    });

    const acceptAll = document.getElementById("btn-accept-all");
    if (acceptAll) {
      acceptAll.addEventListener("click", () => {
        state.changes.forEach((c) => (c.status = "accepted"));
        saveState();
        renderComparePanel();
        showToast("All suggestions accepted");
      });
    }
    container.querySelectorAll("[data-goto-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.dataset.gotoTab));
    });
  }

  function buildResumeHtml(s, template, accent) {
    const contactParts = [
      s.contact.email,
      s.contact.phone,
      s.contact.location,
      s.contact.linkedin,
      s.contact.github,
      s.contact.website
    ].filter(Boolean);

    const summaryHtml = s.summary
      ? `<div class="r-section">
           <div class="r-section-title">Professional Summary</div>
           <p class="r-summary">${esc(s.summary)}</p>
         </div>`
      : "";

    const expHtml = (s.experience || []).length
      ? `<div class="r-section">
           <div class="r-section-title">Work Experience</div>
           ${s.experience.map((e) => `
             <div class="r-entry">
               <div class="r-entry-top">
                 <span class="r-entry-role">${esc(e.role)}${e.company ? ` — ${esc(e.company)}` : ""}</span>
                 <span class="r-entry-date">${esc([e.startDate, e.endDate].filter(Boolean).join(" – "))}</span>
               </div>
               ${e.location ? `<div class="r-entry-sub">${esc(e.location)}</div>` : ""}
               ${(e.bullets || []).length ? `<ul class="r-bullets">${e.bullets.filter(Boolean).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
             </div>`).join("")}
         </div>`
      : "";

    const projHtml = (s.projects || []).length
      ? `<div class="r-section">
           <div class="r-section-title">Projects</div>
           ${s.projects.map((p) => `
             <div class="r-entry">
               <div class="r-entry-top">
                 <span class="r-entry-role">${esc(p.name)}${p.technologies ? ` <span style="font-weight:500; color:#475467;">(${esc(p.technologies)})</span>` : ""}</span>
                 ${p.date ? `<span class="r-entry-date">${esc(p.date)}</span>` : ""}
               </div>
               ${(p.bullets || []).length ? `<ul class="r-bullets">${p.bullets.filter(Boolean).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
             </div>`).join("")}
         </div>`
      : "";

    const skillsHtml = (s.skills || []).length
      ? `<div class="r-section">
           <div class="r-section-title">Technical Skills</div>
           ${s.skills.map((sk) => `<div class="r-skills-line"><strong>${esc(sk.category)}:</strong> ${esc(sk.items)}</div>`).join("")}
         </div>`
      : "";

    const eduHtml = (s.education || []).length
      ? `<div class="r-section">
           <div class="r-section-title">Education</div>
           ${s.education.map((ed) => `
             <div class="r-entry">
               <div class="r-entry-top">
                 <span class="r-entry-role">${esc(ed.degree)}</span>
                 <span class="r-entry-date">${esc([ed.startDate, ed.endDate].filter(Boolean).join(" – "))}</span>
               </div>
               <div class="r-entry-sub">${esc(ed.institution)}${ed.details ? ` · ${esc(ed.details)}` : ""}</div>
             </div>`).join("")}
         </div>`
      : "";

    const headerHtml = `
      <div class="r-header">
        <div class="r-name">${esc(s.contact.fullName || "Candidate Name")}</div>
        ${s.contact.headline ? `<div class="r-headline">${esc(s.contact.headline)}</div>` : ""}
        ${contactParts.length ? `<div class="r-contact">${contactParts.map((p) => `<span>${esc(p)}</span>`).join("")}</div>` : ""}
      </div>`;

    const sectionsHtml = summaryHtml + expHtml + projHtml + skillsHtml + eduHtml;
    const tplClass = template === "ats-classic" ? "tpl-ats" : template === "modern-executive" ? "tpl-executive" : "tpl-corporate";

    if (template === "modern-executive") {
      return `<div class="a4-paper ${tplClass}" style="--accent-color:${esc(accent)}">${headerHtml}<div class="r-body">${sectionsHtml}</div></div>`;
    }
    return `<div class="a4-paper ${tplClass}" style="--accent-color:${esc(accent)}">${headerHtml}${sectionsHtml}</div>`;
  }

  function renderResumePreview() {
    const stage = document.getElementById("resume-preview-stage");
    const printTarget = document.getElementById("print-target");
    if (!stage) return;
    const html = buildResumeHtml(state.structured, state.template, state.accentColor);
    stage.innerHTML = html;
    if (printTarget) printTarget.innerHTML = html;

    document.querySelectorAll("[data-template]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.template === state.template);
    });
    const accentInput = document.getElementById("accent-color-picker");
    if (accentInput) accentInput.value = state.accentColor;
    syncEditorFields();
  }

  function syncEditorFields() {
    const s = state.structured;
    const map = {
      "ed-name": s.contact.fullName,
      "ed-headline": s.contact.headline,
      "ed-email": s.contact.email,
      "ed-phone": s.contact.phone,
      "ed-location": s.contact.location,
      "ed-github": s.contact.github,
      "ed-summary": s.summary,
      "ed-skills": (s.skills || []).map((k) => `${k.category}: ${k.items}`).join("\n"),
      "ed-experience": (s.experience || []).map((e) => {
        const header = `${e.role}${e.company ? " — " + e.company : ""}${e.startDate || e.endDate ? ` (${[e.startDate, e.endDate].filter(Boolean).join(" – ")})` : ""}`;
        return [header, ...(e.bullets || []).map((b) => "- " + b)].join("\n");
      }).join("\n\n"),
      "ed-projects": (s.projects || []).map((p) => {
        const header = `${p.name}${p.technologies ? ` (${p.technologies})` : ""}`;
        return [header, ...(p.bullets || []).map((b) => "- " + b)].join("\n");
      }).join("\n\n"),
      "ed-education": (s.education || []).map((ed) => {
        return `${ed.degree}${ed.institution ? " — " + ed.institution : ""}${ed.startDate || ed.endDate ? ` (${[ed.startDate, ed.endDate].filter(Boolean).join(" – ")})` : ""}${ed.details ? "\n" + ed.details : ""}`;
      }).join("\n\n")
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = val || "";
    });
  }

  function applyEditorFieldsToState() {
    const val = (id) => (document.getElementById(id)?.value || "").trim();
    const s = state.structured;
    s.contact.fullName = val("ed-name") || "Candidate Name";
    s.contact.headline = val("ed-headline");
    s.contact.email = val("ed-email");
    s.contact.phone = val("ed-phone");
    s.contact.location = val("ed-location");
    s.contact.github = val("ed-github");
    s.summary = val("ed-summary");

    // Skills
    const skillLines = val("ed-skills").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    s.skills = skillLines.map((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) return { category: line.slice(0, idx).trim(), items: line.slice(idx + 1).trim() };
      return { category: "Skills", items: line };
    });

    // Experience blocks
    const expBlocks = val("ed-experience").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    s.experience = expBlocks.map((block, i) => {
      const ls = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const head = ls[0] || "";
      const dateMatch = head.match(/\(([^)]+)\)/);
      const main = dateMatch ? head.replace(dateMatch[0], "").trim() : head;
      const parts = main.split(/\s+[—–-]\s+/);
      const dParts = (dateMatch ? dateMatch[1] : "").split(/\s*[–-]\s*/);
      return {
        id: "exp-" + i,
        role: parts[0] || main,
        company: parts[1] || "",
        startDate: (dParts[0] || "").trim(),
        endDate: (dParts[1] || "").trim(),
        bullets: ls.slice(1).map((l) => l.replace(/^[-•*]\s+/, "").trim()).filter(Boolean)
      };
    });

    // Projects blocks
    const projBlocks = val("ed-projects").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    s.projects = projBlocks.map((block, i) => {
      const ls = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const head = ls[0] || "";
      const techMatch = head.match(/\(([^)]+)\)/);
      return {
        id: "proj-" + i,
        name: techMatch ? head.replace(techMatch[0], "").trim() : head,
        technologies: techMatch ? techMatch[1].trim() : "",
        date: "",
        bullets: ls.slice(1).map((l) => l.replace(/^[-•*]\s+/, "").trim()).filter(Boolean)
      };
    });

    // Education blocks
    const eduBlocks = val("ed-education").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    s.education = eduBlocks.map((block, i) => {
      const ls = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const head = ls[0] || "";
      const dateMatch = head.match(/\(([^)]+)\)/);
      const main = dateMatch ? head.replace(dateMatch[0], "").trim() : head;
      const parts = main.split(/\s+[—–-]\s+/);
      const dParts = (dateMatch ? dateMatch[1] : "").split(/\s*[–-]\s*/);
      return {
        id: "edu-" + i,
        degree: parts[0] || main,
        institution: parts[1] || "",
        startDate: (dParts[0] || "").trim(),
        endDate: (dParts[1] || "").trim(),
        details: ls.slice(1).join(" · ")
      };
    });

    saveState();
    const stage = document.getElementById("resume-preview-stage");
    const printTarget = document.getElementById("print-target");
    const html = buildResumeHtml(state.structured, state.template, state.accentColor);
    if (stage) stage.innerHTML = html;
    if (printTarget) printTarget.innerHTML = html;
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportDoc() {
    const s = state.structured;
    const html = buildResumeHtml(s, state.template, state.accentColor);
    const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(s.contact.fullName)} — Resume</title>
<style>
  body { font-family: Arial, Georgia, sans-serif; color: #182230; line-height: 1.45; }
  .r-name { font-size: 22pt; font-weight: bold; color: ${esc(state.accentColor)}; }
  .r-headline { font-size: 11pt; color: #356ae6; margin-top: 2pt; }
  .r-contact { font-size: 9pt; color: #475467; margin-top: 4pt; }
  .r-contact span { margin-right: 10pt; }
  .r-section-title { font-size: 10pt; font-weight: bold; text-transform: uppercase; border-bottom: 1pt solid #14243a; margin-top: 14pt; margin-bottom: 6pt; padding-bottom: 2pt; color: ${esc(state.accentColor)}; }
  .r-entry { margin-bottom: 8pt; }
  .r-entry-role { font-weight: bold; font-size: 10pt; }
  .r-entry-date { font-size: 9pt; color: #475467; float: right; }
  .r-bullets { margin: 3pt 0 0 16pt; font-size: 9.5pt; }
  .r-summary, .r-skills-line { font-size: 9.5pt; }
</style></head><body>${html}</body></html>`;
    const base = (s.contact.fullName || "resume").replace(/[^a-zA-Z0-9_-]+/g, "_");
    downloadFile(docHtml, `${base}_RESUMINT.doc`, "application/msword");
    showToast("Downloaded editable Word (.doc) resume");
  }

  function exportText() {
    const s = state.structured;
    const lines = [
      s.contact.fullName.toUpperCase(),
      s.contact.headline,
      [s.contact.email, s.contact.phone, s.contact.location, s.contact.github, s.contact.linkedin].filter(Boolean).join(" | "),
      ""
    ];
    if (s.summary) lines.push("PROFESSIONAL SUMMARY", s.summary, "");
    if (s.experience.length) {
      lines.push("WORK EXPERIENCE");
      s.experience.forEach((e) => {
        lines.push(`${e.role}${e.company ? " — " + e.company : ""} (${[e.startDate, e.endDate].filter(Boolean).join(" – ")})`);
        (e.bullets || []).forEach((b) => lines.push(`- ${b}`));
        lines.push("");
      });
    }
    if (s.projects.length) {
      lines.push("PROJECTS");
      s.projects.forEach((p) => {
        lines.push(`${p.name}${p.technologies ? " (" + p.technologies + ")" : ""}`);
        (p.bullets || []).forEach((b) => lines.push(`- ${b}`));
        lines.push("");
      });
    }
    if (s.skills.length) {
      lines.push("TECHNICAL SKILLS");
      s.skills.forEach((sk) => lines.push(`${sk.category}: ${sk.items}`));
      lines.push("");
    }
    if (s.education.length) {
      lines.push("EDUCATION");
      s.education.forEach((ed) => {
        lines.push(`${ed.degree} — ${ed.institution} (${[ed.startDate, ed.endDate].filter(Boolean).join(" – ")})`);
        if (ed.details) lines.push(ed.details);
      });
    }
    const base = (s.contact.fullName || "resume").replace(/[^a-zA-Z0-9_-]+/g, "_");
    downloadFile(lines.join("\n"), `${base}_RESUMINT.txt`, "text/plain;charset=utf-8");
    showToast("Downloaded plain-text resume");
  }

  function exportJson() {
    const base = (state.structured.contact.fullName || "resume").replace(/[^a-zA-Z0-9_-]+/g, "_");
    downloadFile(JSON.stringify(state.structured, null, 2), `${base}_RESUMINT.json`, "application/json");
    showToast("Downloaded JSON backup");
  }

  /* Reconstruct clean reading-order lines from PDF.js textContent items */
  function reconstructPageLines(items) {
    const rows = [];
    const tolerance = 3.5;

    items.forEach((item) => {
      const str = typeof item.str === "string" ? item.str : "";
      if (!str || !item.transform) return;
      const x = item.transform[4];
      const y = item.transform[5];
      let row = rows.find((r) => Math.abs(r.y - y) <= tolerance);
      if (!row) {
        row = { y, parts: [] };
        rows.push(row);
      }
      row.parts.push({ x, str, hasEOL: Boolean(item.hasEOL), width: item.width || 0 });
    });

    // Top-to-bottom in PDF coordinates (higher Y is higher on page)
    rows.sort((a, b) => b.y - a.y);

    return rows
      .map((row) => {
        row.parts.sort((a, b) => a.x - b.x);
        let line = "";
        let lastEnd = null;
        row.parts.forEach((p) => {
          const text = p.str;
          if (!text) return;
          if (lastEnd !== null && p.x - lastEnd > 2.5 && !line.endsWith(" ") && !text.startsWith(" ")) {
            line += " ";
          }
          line += text;
          lastEnd = p.x + p.width;
        });
        return line.replace(/[ \t]+/g, " ").trim();
      })
      .filter(Boolean);
  }

  /* Extract text directly in the browser using vendored PDF.js (works offline, file://, and GitHub Pages) */
  async function extractPdfTextInBrowser(arrayBuffer, onProgress) {
    if (typeof window.pdfjsLib === "undefined") {
      throw new Error("PDF_ENGINE_MISSING");
    }

    const pdfjsLib = window.pdfjsLib;
    if (!window.pdfjsWorker && pdfjsLib.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = "./assets/vendor/pdf.worker.min.js";
    }

    // Clone buffer so PDF.js cannot detach the caller's copy
    const bytes = new Uint8Array(arrayBuffer.byteLength);
    bytes.set(new Uint8Array(arrayBuffer));

    const loadingTask = pdfjsLib.getDocument({
      data: bytes,
      useSystemFonts: true,
      disableFontFace: true,
      isEvalSupported: false,
      stopAtErrors: false
    });

    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages || 0;
    const pageTexts = [];

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      if (typeof onProgress === "function") {
        onProgress(pageNum, totalPages);
      }
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent({ normalizeWhitespace: true });
      const lines = reconstructPageLines(textContent.items || []);
      if (lines.length) {
        pageTexts.push(lines.join("\n"));
      }
    }

    try {
      await pdf.destroy();
    } catch (_) {
      // ignore cleanup errors
    }

    const combined = pageTexts
      .join("\n\n")
      .replace(/\r\n/g, "\n")
      .replace(/\u00A0/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    const wordCount = combined ? combined.split(/\s+/).filter(Boolean).length : 0;
    return { text: combined, pageCount: totalPages, wordCount };
  }

  /* Handle uploaded file (.pdf, .txt, .md, .json) */
  function handleFile(file) {
    const notice = document.getElementById("upload-notice");
    const textarea = document.getElementById("raw-resume-input");
    if (!file) return;

    const maxBytes = 10 * 1024 * 1024;
    if (file.size === 0) {
      notice.innerHTML = `<div class="alert alert-error">The selected file is empty. Please choose a valid resume file.</div>`;
      return;
    }
    if (file.size > maxBytes) {
      notice.innerHTML = `<div class="alert alert-error">File exceeds the 10 MB maximum allowed size.</div>`;
      return;
    }

    const name = file.name.toLowerCase();
    if (name.endsWith(".txt") || name.endsWith(".md")) {
      const reader = new FileReader();
      reader.onload = () => {
        state.rawText = String(reader.result || "");
        state.filename = file.name;
        if (textarea) textarea.value = state.rawText;
        saveState();
        notice.innerHTML = `<div class="alert alert-success">Loaded <strong>${esc(file.name)}</strong> (${(file.size / 1024).toFixed(1)} KB). Click <strong>Run Local Analysis</strong> to evaluate.</div>`;
        showToast("Loaded " + file.name);
      };
      reader.readAsText(file);
    } else if (name.endsWith(".json")) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (parsed.contact && parsed.contact.fullName) {
            state.structured = parsed;
            saveState();
            renderResumePreview();
            notice.innerHTML = `<div class="alert alert-success">Imported structured JSON backup <strong>${esc(file.name)}</strong>. Open <strong>Preview &amp; Export</strong> to view it.</div>`;
            showToast("Imported JSON backup");
          } else {
            throw new Error("Invalid resume schema");
          }
        } catch (_) {
          notice.innerHTML = `<div class="alert alert-error">Could not parse JSON backup. Expected a file exported by RESUMINT AI.</div>`;
        }
      };
      reader.readAsText(file);
    } else if (name.endsWith(".pdf")) {
      notice.innerHTML = `<div class="alert alert-info">Reading and validating <strong>${esc(file.name)}</strong> (${(file.size / 1024).toFixed(1)} KB)...</div>`;
      const reader = new FileReader();
      reader.onerror = () => {
        notice.innerHTML = `<div class="alert alert-error">Failed to read <strong>${esc(file.name)}</strong> from disk. Please try selecting the file again.</div>`;
      };
      reader.onload = async () => {
        try {
          const bytes = new Uint8Array(reader.result);
          const headerBytes = bytes.slice(0, 1024);
          const header = String.fromCharCode.apply(null, Array.from(headerBytes));
          if (!header.includes("%PDF-")) {
            notice.innerHTML = `<div class="alert alert-error">This file does not have a valid PDF header. Please re-export your resume as a valid PDF.</div>`;
            return;
          }

          state.filename = file.name;
          const result = await extractPdfTextInBrowser(reader.result, (page, total) => {
            notice.innerHTML = `<div class="alert alert-info">Extracting text from <strong>${esc(file.name)}</strong> — page ${page} of ${total}...</div>`;
          });

          if (!result.text || result.text.length < 30 || result.wordCount < 10) {
            notice.innerHTML = `
              <div class="alert alert-warning">
                <div>
                  <strong>No selectable text found in ${esc(file.name)}</strong> (${result.pageCount} page${result.pageCount === 1 ? "" : "s"}, ${(file.size / 1024).toFixed(1)} KB).<br/>
                  This looks like a <strong>scanned or image-only PDF</strong>. Please export a text-based PDF (from Word, Google Docs, or LaTeX), or paste your resume text into the box below.
                </div>
              </div>`;
            showToast("Scanned/image PDF detected — no text layer");
            return;
          }

          state.rawText = result.text;
          if (textarea) textarea.value = result.text;
          state.structured = parseRawTextToStructured(result.text);
          state.analysis = analyzeResumeText(
            result.text,
            document.getElementById("target-role-input")?.value || state.targetRole,
            document.getElementById("target-jd-input")?.value || state.jobDescription
          );
          state.changes = state.analysis.changes;
          saveState();

          notice.innerHTML = `
            <div class="alert alert-success">
              <div>
                <strong>Extracted ${esc(file.name)} successfully!</strong> ${result.pageCount} page${result.pageCount === 1 ? "" : "s"} · ${result.wordCount} words extracted right in your browser.<br/>
                Your text is loaded below and your analysis is ready.
                <button type="button" class="btn btn-primary btn-sm" style="margin-left:8px; margin-top:6px;" id="btn-jump-analysis">View Analysis Report</button>
              </div>
            </div>`;
          const jumpBtn = document.getElementById("btn-jump-analysis");
          if (jumpBtn) jumpBtn.addEventListener("click", () => setTab("analysis"));
          showToast(`Extracted ${result.wordCount} words from PDF`);
        } catch (err) {
          const msg = String(err && err.message ? err.message : "").toLowerCase();
          const errName = String(err && err.name ? err.name : "").toLowerCase();
          if (errName.includes("password") || msg.includes("password") || msg.includes("encrypted")) {
            notice.innerHTML = `<div class="alert alert-error"><strong>${esc(file.name)}</strong> is password-protected. Please remove the password before uploading.</div>`;
          } else if (msg === "pdf_engine_missing") {
            notice.innerHTML = `<div class="alert alert-error">PDF extraction scripts could not be loaded. Ensure <code>assets/vendor/pdf.min.js</code> and <code>assets/vendor/pdf.worker.min.js</code> are present alongside <code>index.html</code>.</div>`;
          } else {
            console.error("[PDF extraction error]", err);
            notice.innerHTML = `
              <div class="alert alert-error">
                <div>
                  Could not extract text from <strong>${esc(file.name)}</strong>. The file may be corrupted or use an unsupported font encoding. You can still paste your resume text into the box below.
                </div>
              </div>`;
          }
          showToast("Could not extract PDF text");
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      notice.innerHTML = `<div class="alert alert-error">Unsupported file type. Upload a <code>.pdf</code>, <code>.txt</code>, <code>.md</code>, or <code>.json</code> backup file.</div>`;
    }
  }

  /* Initialization */
  document.addEventListener("DOMContentLoaded", () => {
    // Mobile nav toggle
    const mobileBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener("click", () => mobileNav.classList.toggle("open"));
      mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mobileNav.classList.remove("open")));
    }

    // Populate inputs from saved state
    const rawInput = document.getElementById("raw-resume-input");
    const roleInput = document.getElementById("target-role-input");
    const companyInput = document.getElementById("target-company-input");
    const jdInput = document.getElementById("target-jd-input");
    if (rawInput) rawInput.value = state.rawText || "";
    if (roleInput && state.targetRole) roleInput.value = state.targetRole;
    if (companyInput) companyInput.value = state.targetCompany || "";
    if (jdInput) jdInput.value = state.jobDescription || "";

    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.dataset.tab));
    });

    // Dropzone
    const dropzone = document.getElementById("upload-dropzone");
    const fileInput = document.getElementById("resume-file-input");
    if (dropzone && fileInput) {
      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        handleFile(e.dataTransfer.files[0]);
      });
      fileInput.addEventListener("change", () => {
        const picked = fileInput.files[0];
        fileInput.value = "";
        handleFile(picked);
      });
    }

    // Load Sample Resume button
    const sampleBtn = document.getElementById("btn-load-sample");
    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        state.rawText = SAMPLE_RAW_TEXT;
        state.structured = JSON.parse(JSON.stringify(SAMPLE_STRUCTURED));
        state.targetRole = "Software Developer";
        if (rawInput) rawInput.value = state.rawText;
        if (roleInput) roleInput.value = state.targetRole;
        state.analysis = analyzeResumeText(state.rawText, state.targetRole, state.jobDescription);
        state.changes = state.analysis.changes;
        saveState();
        const notice = document.getElementById("upload-notice");
        if (notice) notice.innerHTML = `<div class="alert alert-success">Sample resume loaded and analyzed! Review findings in <strong>Analysis Report</strong> or test the <strong>Live A4 Preview</strong>.</div>`;
        showToast("Sample resume loaded & analyzed");
        setTab("analysis");
      });
    }

    // Run Local Analysis button
    const analyzeBtn = document.getElementById("btn-run-analysis");
    if (analyzeBtn) {
      analyzeBtn.addEventListener("click", () => {
        const text = (rawInput?.value || "").trim();
        const notice = document.getElementById("upload-notice");
        if (text.length < 30) {
          if (notice) notice.innerHTML = `<div class="alert alert-error">Please paste at least 30 characters of resume text (or click <strong>Load Sample Resume</strong>).</div>`;
          return;
        }
        state.rawText = text;
        state.targetRole = roleInput?.value || "Software Developer";
        state.targetCompany = companyInput?.value || "";
        state.jobDescription = jdInput?.value || "";
        state.analysis = analyzeResumeText(text, state.targetRole, state.jobDescription);
        state.changes = state.analysis.changes;
        // Parse into structured preview only when custom text differs from sample
        if (text === SAMPLE_RAW_TEXT) {
          state.structured = JSON.parse(JSON.stringify(SAMPLE_STRUCTURED));
        } else {
          state.structured = parseRawTextToStructured(text);
        }
        saveState();
        showToast("Analysis complete");
        setTab("analysis");
      });
    }

    // Reset button
    const resetBtn = document.getElementById("btn-reset-workspace");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        state = JSON.parse(JSON.stringify(defaultState));
        if (rawInput) rawInput.value = "";
        if (companyInput) companyInput.value = "";
        if (jdInput) jdInput.value = "";
        const notice = document.getElementById("upload-notice");
        if (notice) notice.innerHTML = "";
        setTab("upload");
        showToast("Workspace reset");
      });
    }

    // Template switcher
    document.querySelectorAll("[data-template]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.template = btn.dataset.template;
        saveState();
        renderResumePreview();
      });
    });

    // Accent color picker
    const accentPicker = document.getElementById("accent-color-picker");
    if (accentPicker) {
      accentPicker.addEventListener("input", () => {
        state.accentColor = accentPicker.value;
        saveState();
        renderResumePreview();
      });
    }

    // Live editor bindings
    ["ed-name", "ed-headline", "ed-email", "ed-phone", "ed-location", "ed-github", "ed-summary", "ed-skills", "ed-experience", "ed-projects", "ed-education"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", applyEditorFieldsToState);
    });

    // Export actions
    const pdfBtn = document.getElementById("btn-export-pdf");
    if (pdfBtn) pdfBtn.addEventListener("click", () => {
      renderResumePreview();
      window.print();
    });
    const docBtn = document.getElementById("btn-export-doc");
    if (docBtn) docBtn.addEventListener("click", exportDoc);
    const txtBtn = document.getElementById("btn-export-txt");
    if (txtBtn) txtBtn.addEventListener("click", exportText);
    const jsonBtn = document.getElementById("btn-export-json");
    if (jsonBtn) jsonBtn.addEventListener("click", exportJson);

    // Copy buttons for setup code blocks
    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pre = btn.parentElement?.querySelector("code");
        if (!pre) return;
        navigator.clipboard?.writeText(pre.textContent || "").then(() => {
          btn.textContent = "Copied";
          setTimeout(() => (btn.textContent = "Copy"), 1500);
        });
      });
    });

    // Year
    const yr = document.getElementById("footer-year");
    if (yr) yr.textContent = String(new Date().getFullYear());

    // Initial render
    setTab(state.activeTab || "upload");
    renderResumePreview();
  });
})();
