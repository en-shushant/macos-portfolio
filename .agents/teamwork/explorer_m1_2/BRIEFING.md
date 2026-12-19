# BRIEFING — 2026-10-15T12:52:00Z

## Mission
Formulate exact component blueprint for Milestone 1 Layout Shell: Top Utility Bar, Sticky Glassmorphic Header, Mobile Drawer, and Multi-Column Dark Footer.

## 🔒 My Identity
- Archetype: explorer
- Roles: investigator, synthesizer
- Working directory: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_2
- Original parent: 989f872f-9c76-4bc2-b3a5-cda94bbb8ca8
- Milestone: Milestone 1: Layout Shell Architecture

## 🔒 Key Constraints
- Read-only investigation — do NOT implement source code
- High fidelity to trainingcenternepal.com visual architecture + Vision Core branding
- Must provide exact TypeScript component specifications, props, Tailwind classes, and interaction states
- Write report to /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_2/handoff.md

## Current Parent
- Conversation ID: 989f872f-9c76-4bc2-b3a5-cda94bbb8ca8
- Updated: not yet

## Investigation State
- **Explored paths**: ORIGINAL_REQUEST.md, PROJECT.md, DISPATCH.md, Survey 1, Survey 2, Survey 3 handoffs, vcc_content_inventory.json, UTTE Website components (`Header.tsx`, `Footer.tsx`).
- **Key findings**:
  1. TopUtilityBar: Midnight navy `#060f24`, location badge with MapPin, phone & email links with Phone/Mail, social icons (LinkedIn, Facebook, YouTube), compact 320px responsive rules.
  2. StickyHeader: Glassmorphic sticky bar, scroll compression at scrollY > 50, squircle emblem (/logo-icon-white.png) in gradient container, 8 top nav links with expanding gradient underline indicator, primary CTA ("Partner With Us" / "Work With Us") with `.home-btn-shine`, mobile hamburger toggle.
  3. MobileDrawer: Accessible slide-over sheet with backdrop blur, full navigation links, expandable sub-items for Services and Training, CTA, quick contact info, focus trapping, body scroll locking, and Escape key dismissal.
  4. Footer: Multi-column dark footer with top consultation ribbon ("Ready to elevate your organization?"), 4 columns (Brand & Registrations, Explore, Expertise, Contact), bottom copyright bar with tabular numbers, Nepali motto, and smooth back-to-top button.
  5. Layout: Master layout wrapper integrating all shell components with React Router's <Outlet /> and <ScrollToTop />.
- **Unexplored areas**: None. All components fully specified.

## Key Decisions Made
- Layout Shell strictly mirrors trainingcenternepal.com design cues while adopting Vision Core blue/cyan/navy theme.
- Extracted exact company copy from vcc_content_inventory.json (Pokhara Metropolitan City–26, +977-9856065291, info@visioncore.com.np).
- Dropdown support integrated into both desktop navigation and mobile drawer for deep routes (/services/:slug and /training/:slug).

## Artifact Index
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_2/handoff.md — Layout shell specification report

