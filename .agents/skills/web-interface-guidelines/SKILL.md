---
name: web-interface-guidelines
description: Review and improve web interfaces for accessibility, semantic HTML, keyboard support, responsive behavior, forms, interaction states, and usability. Use when auditing or polishing frontend pages and components.
---

# Web Interface Guidelines

## Purpose
Evaluate interfaces against practical web usability and accessibility principles. Identify concrete issues and propose fixes that preserve the product's intended design.

## Trigger conditions
Use when:
- Auditing a page or component for accessibility and usability.
- Reviewing navigation, forms, dialogs, menus, tables, or interactive controls.
- Checking responsive behavior and keyboard support.
- Polishing an existing interface before release.
- The user asks for a UI quality checklist or interface review.

## Step-by-step workflow
1. **Understand the interface**
   - Identify the page's purpose, main task, user flow, and important controls.
   - Inspect the rendered page and source when available.
2. **Check semantic structure**
   - Use landmarks such as `header`, `nav`, `main`, and `footer` appropriately.
   - Use headings in a logical hierarchy.
   - Use buttons for actions and links for navigation.
   - Use native form controls where practical.
3. **Check accessible names and instructions**
   - Ensure inputs have programmatic labels.
   - Ensure icon-only buttons have accessible names.
   - Associate help text and validation messages with their fields.
   - Use ARIA only when native HTML semantics are insufficient.
4. **Check keyboard behavior**
   - Ensure all interactive elements can be reached and operated by keyboard.
   - Ensure focus is visible and follows a sensible order.
   - Ensure dialogs and popovers manage focus appropriately.
   - Avoid keyboard traps.
5. **Check visual accessibility**
   - Verify sufficient text and control contrast.
   - Do not rely on color alone to communicate meaning.
   - Check text resizing, zoom, and readable line lengths.
   - Ensure focus indicators are visible.
6. **Check forms and feedback**
   - Provide clear required/optional indicators.
   - Explain validation errors in text.
   - Preserve user input when validation fails.
   - Show loading, success, and failure feedback.
7. **Check responsive behavior**
   - Test narrow and wide viewports.
   - Look for clipped content, horizontal overflow, tiny touch targets, and awkward reordering.
   - Ensure content remains understandable without hover.
8. **Check motion and media**
   - Respect reduced-motion preferences.
   - Provide meaningful alternative text for informative images.
   - Avoid redundant alt text for decorative images.
   - Ensure media controls are usable.
9. **Prioritize findings**
   - Report blockers and serious usability issues first.
   - Separate verified problems from possible concerns.
   - Recommend the smallest effective fix.
10. **Re-test**
   - Verify each change in the browser or test environment when available.
   - Report what was and was not tested.

## Tool usage rules
- Use browser inspection or automated accessibility tools when available, but do not imply that an automated scan proves full accessibility.
- Inspect the actual rendered interface where possible; source review alone cannot confirm all behavior.
- Use current WCAG guidance and native platform semantics as references.
- Do not add ARIA roles that conflict with native HTML.
- Do not make unsupported claims of WCAG compliance.
- Do not change product behavior or visual design beyond the requested scope without explaining why.

## Output formatting

### Audit format
Group findings by severity:
- **Critical:** prevents a key task or blocks access.
- **High:** major accessibility or usability barrier.
- **Medium:** meaningful friction or inconsistency.
- **Low:** polish or minor improvement.

For each finding include:
- Location/component.
- What happens.
- Why it matters.
- Recommended fix.
- Whether it was verified in the rendered interface.

### Implementation format
Summarize:
- Fixes made.
- Files changed.
- Keyboard/responsive/accessibility checks performed.
- Remaining limitations.

## Quality checklist
- [ ] Semantic landmarks and heading order are meaningful.
- [ ] Actions use buttons; navigation uses links.
- [ ] Inputs and icon buttons have accessible names.
- [ ] Keyboard access and visible focus work.
- [ ] Dialogs and menus manage focus appropriately.
- [ ] Contrast and non-color cues are adequate.
- [ ] Errors and status messages are understandable.
- [ ] Responsive layouts work at narrow widths.
- [ ] Reduced-motion preferences are respected.
- [ ] Claims match the checks actually performed.

## Practical examples

### Example A: Review a navigation bar
Trigger: "Check whether my navbar is accessible."
Expected approach: Check semantic navigation, link names, keyboard focus, mobile menu operation, current-page indication, and whether the menu can be used without a pointer.

### Example B: Review a registration form
Trigger: "Audit this signup form."
Expected approach: Check labels, input types, required-field communication, error association, password guidance, keyboard order, and submission feedback.

### Example C: Review animated project cards
Trigger: "Check my portfolio animations."
Expected approach: Check whether animation supports rather than obstructs the task, whether reduced motion is respected, whether hover-only information is available to keyboard and touch users, and whether card links have clear names.
