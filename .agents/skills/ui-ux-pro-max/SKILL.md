---
name: ui-ux-pro-max
description: Create cohesive, polished UI/UX design systems and interfaces. Use when planning visual direction, choosing colors and typography, designing layouts, improving usability, or reviewing a product interface.
---

# UI/UX Pro Max

## Purpose
Produce interfaces that are visually coherent, usable, accessible, responsive, and appropriate for the product's audience. Treat design as a system rather than a collection of isolated screens.

## Trigger conditions
Use this skill when the task involves:
- Defining or refining a product's visual direction or design system.
- Choosing color palettes, typography, spacing, radii, elevation, or icon style.
- Designing a page, dashboard, landing page, portfolio, form, or application flow.
- Reviewing an existing interface for hierarchy, clarity, consistency, or usability.
- Turning a reference image or written brief into an implementation plan.

Do not use it as a reason to redesign unrelated parts of an existing product. If the user asks for a narrow change, keep the scope narrow.

## Required inputs
Identify what is known about:
- Product purpose and primary user.
- Main task the interface should help the user complete.
- Target devices and responsive requirements.
- Existing brand colors, assets, components, and constraints.
- Reference designs and what should or should not be borrowed.

If a critical requirement is missing, ask one concise clarification. Otherwise state reasonable assumptions and proceed.

## Step-by-step workflow
1. **Understand the product**
   - Summarize the product, audience, and primary user goal.
   - Identify the main action and supporting actions on the screen.
2. **Set the visual direction**
   - Choose a clear design character (for example: editorial, minimal, playful, technical, or enterprise).
   - Explain why it suits the product and audience.
   - Avoid mixing unrelated visual styles.
3. **Define design tokens**
   - Specify semantic colors (background, surface, text, muted text, border, primary, focus, success, warning, danger).
   - Define typography roles, font sizes, weights, and line heights.
   - Define spacing, content width, radii, borders, shadows, and motion principles.
   - Prefer a small reusable scale over arbitrary one-off values.
4. **Plan information hierarchy**
   - Group related content.
   - Make the page title, key information, primary action, and navigation easy to find.
   - Reduce competing calls to action.
5. **Design responsive behavior**
   - Define how navigation, columns, cards, tables, and controls adapt to small screens.
   - Avoid simply shrinking desktop layouts.
6. **Check usability and accessibility**
   - Check contrast, readable text, focus visibility, labels, touch target size, and keyboard operation.
   - Do not communicate state through color alone.
7. **Specify states**
   - Include loading, empty, error, disabled, hover, focus, and success states where relevant.
8. **Review consistency**
   - Compare the new work with existing tokens and components.
   - Record any intentional deviation and its reason.

## Tool usage rules
- Inspect existing project files and components before proposing replacements.
- Use available design references and assets supplied by the user; do not invent that a reference contains details that are not visible.
- Use the project's existing component library when it fits.
- If a browser or screenshot tool is available, use it to inspect the rendered result at desktop and mobile widths.
- Do not install a new design library without a clear need and user approval where installation changes the project.
- Do not claim a visual test was performed unless it was actually performed.

## Output format
For design-planning tasks, return:
1. **Design goal**
2. **Visual direction**
3. **Design tokens** (colors, typography, spacing, shape, motion)
4. **Layout and hierarchy**
5. **Responsive behavior**
6. **Accessibility and interaction states**
7. **Implementation notes**

For implementation tasks, apply the decisions in code and finish with:
- Files changed.
- Important design decisions.
- Responsive/accessibility checks performed.
- Any remaining assumptions or limitations.

## Quality checklist
- [ ] The visual direction fits the product.
- [ ] The primary action is obvious.
- [ ] Spacing and typography are consistent.
- [ ] Components share semantic tokens.
- [ ] Mobile layout is intentionally designed.
- [ ] Focus, contrast, labels, and states are considered.
- [ ] No unrelated redesign was introduced.

## Practical examples

### Example A: New portfolio landing page
Trigger: "Design a minimal dark portfolio homepage."
Expected approach: Establish a restrained dark palette, readable type scale, clear hero hierarchy, project preview, artwork entry point, and responsive navigation before coding.

### Example B: Improve a crowded dashboard
Trigger: "The dashboard feels cluttered."
Expected approach: Identify competing priorities, group related metrics, strengthen hierarchy, reduce decorative elements, and preserve existing functionality.

### Example C: Follow a reference without copying it
Trigger: "Use this project-card reference for inspiration."
Expected approach: Extract general principles such as overlap, depth, and hierarchy; adapt them to the user's content and brand rather than reproducing unrelated details.
