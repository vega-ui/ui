# Breadcrumb Accessibility

## Labeling

- `Breadcrumb` renders a `<nav>` landmark. Name it with `aria-label`, for example `aria-label='Breadcrumb'`; the library does not set one. The name tells it apart from the other navigation landmarks of the page.
- A link with only an icon, such as the house of the first level, needs its own `aria-label`. A `Tooltip` around it shows that name to sighted users on hover and focus; it adds a description, so screen readers may hear the name twice, as with any icon button with a tooltip.
- Every other link is named by its text. A name shortened with an ellipsis is still read in full.
- A `<button>` that opens a menu of hidden levels needs its own `aria-label`, for example `Hidden levels`.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | Moves the focus through the links of the trail in order, the current page included. Separators are not focusable. |
| <kbd>Enter</kbd> | Follows the focused link natively. On a menu trigger, such as the `…` button of hidden levels, opens its menu. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- Focus lands on the links and on menu triggers, not on `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem` or `BreadcrumbSeparator`.
- The current page is a link too, so it stays in the tab order.
- `Breadcrumb` does not move focus. After navigation, the browser or the router decides where focus goes.

## Screen Reader Semantics

- `BreadcrumbList` is an `<ol>`, so the levels are announced as an ordered list with their count.
- `BreadcrumbSeparator` is `aria-hidden`: separators are not read and not counted as items.
- `BreadcrumbLink current` sets `aria-current='page'`, so the current page is announced as current.
- A menu trigger inside a `BreadcrumbItem` is announced as a button with its expanded state, from `Menu`.

## Accessibility Risks

- `Breadcrumb` without `aria-label`, so the landmark has no name
- a separator typed as text next to a link, so it is read aloud
- an icon link without `aria-label`
- the current page not marked with `current`
- a menu trigger with only `…` and no `aria-label`
- a plain `…` that hides levels with no way to reach them
