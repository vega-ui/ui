# Skeleton Accessibility

## Labeling

- `Skeleton` does not label anything and never sets `aria-label`.

## Keyboard Behavior

- `Skeleton` has no keyboard behavior. While loading it is `inert`, so a control inside it is out of the tab order.

## Focus Behavior

- A loading control cannot be focused or clicked. When `loading` turns false it becomes focusable again without remounting.
- If focus is inside the content when `loading` turns true, the focus is lost. Avoid turning `loading` back on under the user's focus.

## Screen Reader Semantics

- While loading, the element is `aria-hidden`, so placeholder text is never read.
- `Skeleton` announces nothing. Mark the loading region with `aria-busy={loading}`, so assistive technologies know the region is updating.
- If the wait matters to the user, add a visible or `role='status'` message yourself.

## Accessibility Risks

- a loading region without `aria-busy`
- placeholder text that would read as real content if `Skeleton` were removed
- a skeleton that never resolves when the request fails
