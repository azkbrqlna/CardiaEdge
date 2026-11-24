---
name: design-taste-frontend
description: "Enforce high-craft, bespoke, non-generic frontend design taste and ban AI visual tropes. Use whenever designing, building, or refining web interfaces, components, dashboards, charts, and interactions to ensure human designer craft, impeccable typography, and intentional spatial rhythm."
---

# Design Taste Frontend Skill

This skill enforces award-winning design taste, aesthetic judgment, and craftsmanship on frontend web applications, preventing generic AI templates and synthetic tropes.

---

## 1. Core Principles of Frontend Design Taste

1. **Commit to a Clear Point of View:**
   - Every interface must feel designed with an intentional soul, not generated from the mathematical average of web templates.
   - For this project, adhere strictly to **"Deep Calm & Clarity"** with the oceanic depth metaphor (*Champions of the Deep*).

2. **The 60-30-10 Color Hierarchy Rule:**
   - **60% Dominant Neutral:** Backgrounds and structural panels (`#F8FAFC` light / `#0F172A` dark; `#FFFFFF` / `#1E293B` cards).
   - **30% Secondary Brand:** Ocean Navy (`#0B3B4C`) and Sea Teal (`#0D9488` / `#14B8A6`) for headings, borders, and radar charts.
   - **10% Intentional Accent:** Warm Coral/Sand (`#FB7185` / `#F4A261`) strictly reserved for primary CTAs and critical metric highlights.
   - **NEVER** use random neon gradients or purple/cyan glows that scream generic AI template.

3. **Optical Typography Scale:**
   - Headings: `Plus Jakarta Sans` with tight negative tracking (`-0.02em` to `-0.03em`) on large sizes for crispness.
   - Body: `Inter` with comfortable line height (`1.6`) and optical weight (`font-normal` or `font-medium`) for high legibility.
   - Monospace: `font-mono` exclusively for data numbers, timers, and code stats.

4. **Tactile Micro-Interactions & States:**
   - Buttons must provide tactile feedback on press (`active:scale-[0.98]`).
   - Cards must feature subtle, elegant border highlights on hover (`hover:border-teal-300 dark:hover:border-teal-700`).
   - Inputs and sliders must have clear, high-contrast `:focus-visible` rings for keyboard navigation.
   - Slider interactions must be smooth, debounced, and auto-clamped to prevent impossible states.

5. **Completeness of Component States:**
   - **Loading:** Elegant skeleton loaders matching the exact shape of content, never a crude centered spinner.
   - **Empty:** Helpful, reassuring empty states with clear action pathways.
   - **Error:** Human-friendly, non-technical error cards with retry capabilities.
