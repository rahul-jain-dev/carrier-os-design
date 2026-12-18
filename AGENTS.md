# Personal Job Assistant: Design & Product Contract

## Identity
- Personal Job Assistant, a Personal Career Operating System.
- Vibe: editorial precision, calm, high-craft (think Linear, Attio, Read.cv). Friendly for students, powerful for professionals.
- Never use generic SaaS dashboard templates, purple/rainbow AI gradients, heavy shadows, or cluttered stat cards.

## Visual system (CSS variables in src/index.css)
- Canvas #FAF9F6, Surface #FFFFFF, Subtle #F3F2EE
- Ink #141413, Secondary ink #575652, Muted text #6B6963
- Border: 1px solid #E6E4DD (hairlines, not shadows)
- Primary accent #1E3A5F (slate navy). Secondary accent #C46D3B (terracotta): buttons, icons and large text ONLY, never small text (fails contrast).
- Status colors: Saved neutral grey, Applied indigo-grey, Assessment amber, Interview slate-blue, Offer muted emerald, Rejected rose, Withdrawn stone. Match = emerald, Gap = rose.
- Fonts: Plus Jakarta Sans (headings, tight tracking), Inter (UI/body), JetBrains Mono (dates, statuses, diffs, metadata).
- Generous whitespace, visible focus rings, respect prefers-reduced-motion, responsive at 375/768/1280px.

## Non-negotiable product rules
1. No fake scores: never show ATS scores, hiring probabilities or readiness percentages. Use evidence-backed Match vs Gap. Label unknowns "Not specified in JD".
2. Contextual AI only: no floating chatbot. AI lives inside workflows, always with a manual fallback.
3. All AI tailoring shows Original vs Proposed, a reason, supporting evidence, and per-item Accept / Reject / Edit. Never invent skills, experience or metrics. Never remove content without approval.
4. Updating My Career never auto-changes existing resumes. Repeated imports open a Duplicate/Conflict Review, never a silent overwrite.
5. The app never auto-submits job applications. Uploaded original files are never modified.
6. Resume content and templates are independent. Retired templates must not break existing resumes.
7. Nav: Workspace (Home, My Career, Resumes, Applications), Tools (Job Analysis, driven by a config array so future tools can be added), Secondary (Settings, Help & Feedback, account, Logout). Never present future features (ATS checker, interview prep, etc.) as available.
8. Always use data from src/data/. No lorem ipsum.
9. Reuse shared UI components and state components (EmptyState, Skeleton, ErrorBanner, ConfirmDialog, Toast) on every page.
