# TokenGroup Accessibility

## Labeling

- Pass `aria-label` or `aria-labelledby` to the group, naming what the tokens are, like "Chosen reviewers" or "Filter by label"; the components never set a label themselves.
- A token is named by its content: its text and the name of its `TokenRemove`.
- Name every `TokenRemove` with the value it removes, like "Remove Design", not just "Remove": a screen reader reaches the buttons one by one.
- Point `aria-describedby` of the group at a hint when a token is disabled for a reason, like the owner of a report who always receives it.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>→</kbd> / <kbd>↓</kbd> | Moves the focus to the next enabled token, skipping disabled ones, and stops at the last one. The Left and Right arrows follow the text direction, so they are mirrored in right-to-left. |
| <kbd>←</kbd> / <kbd>↑</kbd> | Moves the focus to the previous enabled token and stops at the first one. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves the focus to the first or last enabled token. |
| <kbd>Space</kbd> / <kbd>Enter</kbd> | With `selection`, selects the focused token: with `single` it replaces the selected one, with `multiple` it selects or unselects the focused token by itself. Without `selection`, does nothing. |
| <kbd>Shift</kbd> + <kbd>→</kbd> / <kbd>Shift</kbd> + <kbd>←</kbd> | With `selection="multiple"`, moves the focus and adds the token it lands on to the selection. |
| <kbd>Delete</kbd> / <kbd>Backspace</kbd> | Presses the `TokenRemove` of the focused token. Once the token is gone, the focus moves to the next token, to the previous one after the last, or to the element before the group when no token is left. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | Tab enters the group on the selected token, or on the first enabled token when none is selected, then moves to the `TokenRemove` of the focused token, and the next Tab leaves the group. Shift+Tab goes back from the button to its token. The buttons of the other tokens stay out of the tab order. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

With `selection='multiple'`, <kbd>Ctrl</kbd> + <kbd>A</kbd> (<kbd>⌘</kbd> + <kbd>A</kbd> on macOS) selects all enabled tokens.

## Focus Behavior

- The group is one Tab stop. Tab enters it on the selected token, or on the first enabled token when none is selected. Once the focus leaves the group, its Tab stop goes back there.
- The arrow keys move the focus without selecting; Space, Enter or a click selects.
- From the token, Tab moves to its `TokenRemove`, and the next Tab leaves the group; Shift+Tab goes back to the token. The buttons of the other tokens stay out of the tab order, so the group takes two Tab steps however many tokens it has.
- The arrow keys, Space and Enter on `TokenRemove` act on the button, not on the group.
- When the token holding the focus is removed, by Delete, Backspace or a click on its `TokenRemove`, the focus moves to the next token, to the previous one after the last, or to the element before the group when no token is left. Without this, the focus would fall to the page.
- Disabled tokens are skipped by the arrow keys.

## Screen Reader Semantics

- The group is a `grid` with one `row`, and every token a `gridcell`, announced with its content and its position in the row.
- With `selection`, every token has `aria-selected` and is announced as selected or not selected; with `multiple`, the grid is `aria-multiselectable`.
- The name of the group is announced when the focus enters it.
- A disabled token is announced as unavailable.
- `TokenRemove` is a button a screen reader reaches with Tab from its token, in browse mode or by touch.

## Accessibility Risks

- A group without a name, or a `TokenRemove` without `aria-label`.
- Tokens inside a text field: a field that is also a grid has no pattern assistive technologies support well. Keep the group next to the field.
- A selected state shown only by color: the default look tints the selected token and its text with the primary color, which differs from the neutral tokens mostly by hue. Where that is not enough, add a check icon to the selected tokens or a border through `[data-selected]`.
- A group that is unmounted once empty: the focus then has nowhere to go after the last removal. Keep the group rendered.
