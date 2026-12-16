---
name: react-best-practices
description: Apply maintainable React patterns for components, state, effects, data flow, rendering, performance, and testing. Use when writing, reviewing, debugging, or refactoring React code.
---

# React Best Practices

## Purpose
Help create React code that is correct, understandable, maintainable, and appropriately efficient. Prefer simple, idiomatic React over clever abstractions.

## Trigger conditions
Use when:
- Creating or refactoring React components.
- Choosing between local state, props, context, or a data-fetching approach.
- Debugging rendering, state, effects, or event handling.
- Reviewing React code for maintainability or performance.
- Organizing a React application or integrating APIs.

Do not apply React-specific advice to non-React code unless the user asks for a comparison.

## Step-by-step workflow
1. **Identify the environment**
   - Check React version, build tool, routing, package manager, and existing conventions.
   - Inspect nearby components and utilities before changing architecture.
2. **Clarify component responsibilities**
   - Keep each component focused on a coherent UI or behavior.
   - Extract a component when it improves reuse, readability, or isolation—not merely to reduce line count.
3. **Design data flow**
   - Keep state as close as practical to where it is used.
   - Pass data and callbacks through props when the relationship is simple.
   - Use context for genuinely shared cross-tree state, not as a default global store.
   - Avoid duplicating values that can be derived from existing state or props.
4. **Handle events and state**
   - Use event handlers for user actions.
   - Use functional state updates when the next value depends on the previous value.
   - Avoid mutating state objects or arrays; create updated copies.
5. **Use effects carefully**
   - Use `useEffect` to synchronize with external systems such as subscriptions, browser APIs, or manually managed network connections.
   - Do not use effects just to calculate derived values or respond to a button click.
   - Include correct dependencies and cleanup where required.
6. **Render lists and conditional UI**
   - Use stable, unique keys based on item identity.
   - Handle loading, empty, error, and success states.
   - Avoid unnecessary nested conditional expressions when clearer branches are possible.
7. **Manage forms**
   - Choose controlled or uncontrolled inputs intentionally.
   - Provide labels, validation, and useful error messages.
   - Prevent accidental duplicate submissions when relevant.
8. **Consider performance only where justified**
   - Identify an actual expensive calculation, frequent render, or large list before optimizing.
   - Use memoization only when it solves a measured or clear problem.
   - Consider list virtualization for genuinely large collections.
   - Avoid premature use of `useMemo`, `useCallback`, and `React.memo`.
9. **Test and verify**
   - Follow existing testing conventions.
   - Test key user flows and edge cases.
   - Run lint/build/test scripts that are available.

## Tool usage rules
- Inspect `package.json` and existing source before recommending packages or syntax.
- Prefer official React APIs and patterns compatible with the installed React version.
- Do not add state-management libraries for simple local state.
- Do not move secrets into frontend environment variables; browser-exposed variables are public.
- Do not invent API response shapes. Use supplied types, schemas, or clearly marked assumptions.
- Do not claim performance improvements without evidence.

## Output formatting
For code review, organize findings by:
1. Correctness or potential bugs.
2. State and effect issues.
3. Maintainability.
4. Performance (only evidence-based).
5. Accessibility or UX concerns.
6. Suggested fixes, with file and component references where possible.

For implementation, report:
- What changed.
- Why the chosen React pattern fits.
- Files changed.
- Tests/build commands actually run.
- Remaining concerns.

## Quality checklist
- [ ] State is not mutated.
- [ ] Derived data is not unnecessarily duplicated in state.
- [ ] Effects synchronize with external systems and have correct cleanup.
- [ ] Lists use stable keys.
- [ ] Components have clear responsibilities.
- [ ] Async UI has loading/error/empty handling.
- [ ] Optimization is justified.
- [ ] Existing project conventions are preserved.

## Practical examples

### Example A: Artwork likes
Trigger: "Add a like button to each artwork."
Expected approach: Keep each artwork's like state in the appropriate data/service layer, update state immutably, handle loading/errors, and avoid storing duplicate derived counts in multiple components.

### Example B: Search and filter
Trigger: "Add category filtering to projects."
Expected approach: Keep the source project list in one place, derive the filtered list from search/category state, and avoid copying filtered results into separate state.

### Example C: Fix a useEffect loop
Trigger: "This effect keeps running."
Expected approach: Inspect dependencies and the effect's purpose, remove derived-state effects where possible, stabilize only genuinely required references, and explain the cause rather than adding arbitrary dependency suppression.
