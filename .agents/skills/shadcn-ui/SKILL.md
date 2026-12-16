---
name: shadcn-ui
description: Build consistent interfaces with shadcn/ui and Tailwind CSS. Use when selecting, installing, composing, customizing, or troubleshooting shadcn/ui components in a React project.
---

# shadcn/ui

## Purpose
Use shadcn/ui components as accessible, customizable building blocks while preserving the project's visual system and code conventions.

## Trigger conditions
Use when:
- Building interfaces with shadcn/ui.
- Selecting components for dialogs, menus, forms, tabs, tables, cards, or navigation.
- Customizing component variants or Tailwind styles.
- Adding a component through the shadcn CLI.
- Troubleshooting styling, composition, or accessibility behavior.

## Step-by-step workflow
1. **Inspect setup**
   - Read `components.json`, `package.json`, Tailwind configuration, aliases, and existing UI components.
   - Identify the project's shadcn style, CSS variables, icon library, and component directory.
2. **Find the right primitive**
   - Choose the closest existing shadcn/ui component.
   - Prefer composition of existing primitives over creating a replacement.
   - Use a native HTML element when a shadcn component adds no value.
3. **Check documentation and compatibility**
   - Confirm the current component API and installation instructions from the official shadcn/ui documentation.
   - Match the project's framework, package manager, and current component generation style.
4. **Install only what is needed**
   - Add only the required component(s).
   - Review generated files and dependencies.
   - Avoid overwriting customized components without inspecting the diff.
5. **Compose accessibly**
   - Use the intended component structure and controlled/uncontrolled API.
   - Provide accessible names, descriptions, labels, and focus behavior.
   - Ensure dialogs and menus can be operated by keyboard.
6. **Customize consistently**
   - Use semantic design tokens and existing CSS variables.
   - Keep variants reusable and avoid scattered one-off class strings.
   - Preserve component behavior while changing appearance.
7. **Verify**
   - Test open/close, selection, validation, focus, and responsive behavior.
   - Check console/build output if tools are available.

## Tool usage rules
- Treat the official shadcn/ui documentation as the authority for current APIs and CLI commands.
- Inspect before running a component-add command.
- Use the project's package manager and configured aliases.
- Never assume a component exists locally just because it exists in the documentation.
- Do not copy deprecated APIs from old examples without checking current docs.
- Do not claim accessibility is guaranteed merely because a shadcn component is used; verify the actual composition and labels.

## Output formatting
For component implementation, include:
- Component selected and why.
- Files added or modified.
- Props/state behavior.
- Accessibility and responsive notes.
- Any CLI command actually run.

For troubleshooting, include:
- Observed issue.
- Likely cause supported by the code.
- Minimal fix.
- Verification steps.

## Quality checklist
- [ ] Existing configuration was inspected.
- [ ] Correct component API was checked.
- [ ] Only required components were added.
- [ ] Existing customizations were preserved.
- [ ] Keyboard and focus behavior work.
- [ ] Semantic labels and descriptions are present.
- [ ] Styling uses the project's design tokens.

## Practical examples

### Example A: Confirmation dialog
Trigger: "Add a delete confirmation dialog."
Expected approach: Compose the dialog primitives, provide a clear title and description, make cancel and confirm actions explicit, and ensure keyboard focus behavior.

### Example B: Project category tabs
Trigger: "Add filters for All, Web, and UI/UX."
Expected approach: Use tabs only if the interaction represents tabbed panels; otherwise use buttons or a toggle group for filters. Keep the selected category in React state and expose selected state accessibly.

### Example C: Consistent buttons
Trigger: "Make all primary buttons consistent."
Expected approach: Define or reuse button variants and semantic tokens rather than independently styling every button.
