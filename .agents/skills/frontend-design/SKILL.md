---
name: frontend-design
description: Build distinctive, production-minded frontend interfaces with thoughtful layout, typography, visual details, and responsive behavior. Use when implementing or polishing React pages and components.
---

# Frontend Design

## Purpose
Translate product requirements and design direction into a polished, working frontend. The result should feel intentional and specific to the product, not like an unmodified generic template.

## Trigger conditions
Use when:
- Building a page, component, landing page, portfolio, dashboard, or application shell.
- Implementing a supplied design brief or visual reference.
- Improving spacing, hierarchy, typography, responsive layout, or interaction polish.
- Turning a wireframe into a functional interface.

Do not use this skill to change backend behavior unless the frontend task requires a clearly scoped integration.

## Step-by-step workflow
1. **Inspect before editing**
   - Read the package manifest, app entry points, routes, existing styles, and reusable components.
   - Identify the framework, styling approach, and installed dependencies.
   - Preserve established conventions unless there is a strong reason to change them.
2. **Translate requirements**
   - List the page sections, content, actions, and states.
   - Separate essential requirements from optional visual enhancements.
3. **Choose a design concept**
   - Give the page a clear visual idea suited to its content.
   - Use deliberate typography, composition, contrast, and whitespace.
   - Avoid arbitrary gradients, excessive glass effects, oversized headings, or decorative clutter.
4. **Build the structure**
   - Create semantic page sections and reusable components.
   - Keep data separate from presentation when content is repeated or frequently updated.
   - Use the project's existing routing and state patterns.
5. **Implement responsive layouts**
   - Start with a usable narrow layout.
   - Add breakpoints where the content genuinely needs a different arrangement.
   - Check overflow, long text, image cropping, and navigation behavior.
6. **Add interaction**
   - Make every visible control do what its label implies.
   - Provide hover, focus, active, disabled, loading, empty, and error states as needed.
   - Use motion sparingly and respect reduced-motion preferences.
7. **Polish**
   - Align spacing, typography, borders, image ratios, and component states.
   - Use consistent icons and avoid emoji as interface icons unless the design explicitly calls for them.
8. **Verify**
   - Run available lint and build commands.
   - Inspect the page in the available browser or preview at desktop and mobile sizes.
   - Fix issues introduced by the change.

## Tool usage rules
- Prefer editing existing files over replacing the project structure.
- Use installed packages first; do not add dependencies for small effects that CSS can handle.
- Use the exact project package manager indicated by the lockfile.
- Do not invent API endpoints, content, or successful backend behavior.
- If image assets are missing, use clearly identified placeholders or ask for assets; do not silently use unrelated imagery.
- Do not claim to have run a command, opened a browser, or verified a page unless the tool was actually used.

## Output formatting
When returning a plan:
- Goal and assumptions.
- Component/page breakdown.
- Responsive and interaction behavior.
- Files likely to change.

When implementing:
- Brief summary.
- Files changed.
- Important implementation decisions.
- Commands/tests run and their actual results.
- Known limitations or follow-up work.

## Quality checklist
- [ ] The page has a clear visual concept.
- [ ] Content hierarchy is easy to scan.
- [ ] Components are reusable without overengineering.
- [ ] Responsive layout works without horizontal overflow.
- [ ] All visible controls have meaningful behavior.
- [ ] Keyboard focus and reduced-motion behavior are considered.
- [ ] Build/lint results are reported accurately.

## Practical examples

### Example A: Portfolio project section
Trigger: "Build a project showcase with overlapping cards."
Expected approach: Inspect the current app, create a reusable project-card component, keep project details in a data file, adapt the overlapping composition for mobile, and ensure cards remain readable and keyboard accessible.

### Example B: Contact form
Trigger: "Create a contact form."
Expected approach: Add associated labels, sensible input types, validation messages, submission/loading/success/error states, and a clear explanation of whether submission is connected to a real service.

### Example C: Refine an existing page
Trigger: "Make this page feel more premium but keep the palette."
Expected approach: Preserve the palette and structure, improve spacing, typography, alignment, and subtle interaction details, and avoid an unrelated redesign.
