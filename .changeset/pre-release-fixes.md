---
"@vega-ui/react": major
---

- **Breaking:** `@vega-ui/react` no longer depends on `@vega-ui/react-context`, and that package gets no 3.0 release. Its only export, `createContext`, now lives inside `@vega-ui/react` and is not exported. Code that imports it can keep `@vega-ui/react-context@2.5.0`, which needs only `react`, or use the `createContext` of React.
- **Breaking:** `IndexedSnapScroller` no longer takes `startDir`.
- `AvatarFallbackProps` no longer takes `size`: it was typed with `Exclude`, which left `size` in, while the fallback sizes its text from the avatar.
- The context of `TextField` is named `TextFieldContext` in React DevTools instead of `PhoneFieldContext`.
- The styling docs no longer list `--checkbox-card-background-color` and `--meter-stack-segment-br-ratio`, which nothing read. Set `--card-background-color` on a `CheckboxCard` to change its background.
