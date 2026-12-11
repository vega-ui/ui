# Popover API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | — | No | The trigger and content elements for the popover. Should include `PopoverTrigger` and `PopoverContent` components. |
| `placement` | `Placement` | `'bottom'` | No | Preferred placement of the popover relative to its trigger (e.g., 'top', 'bottom-start'). The popover moves to the opposite side when there is no room. |
| `open` | `boolean` | — | No | Controls the open state of the popover. When set, the component becomes controlled. |
| `defaultOpen` | `boolean` | `false` | No | Initial open state for uncontrolled usage. |
| `onChangeOpen` | `(state: boolean) => void` | — | No | Callback fired when the open state changes. |
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

## `PopoverTrigger`

The button that toggles the popover through the native `popovertarget`. Sets `aria-haspopup` from the `role` of `PopoverContent` when it is a popup role (`menu`, `listbox`, `tree`, `grid` or `dialog`), and follows a change of that role; an `aria-haspopup` passed to the trigger wins. It is set once the content is mounted, so the server markup has none. The browser exposes the expanded state from the native `popovertarget`, so it sets no `aria-expanded` or `aria-controls`. It must be a button: with `asChild`, the child must render a `<button>`.

<!-- AUTO-GENERATED:PART_API:PopoverTrigger:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | If true, renders the trigger as its child element using a `Slot`. The child must be a button: the browser opens the popover through its `popovertarget`. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the underlying trigger element. Useful for focus control, measurement, or integrations. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:PopoverTrigger:end -->

## `PopoverContent`

The native `popover="auto"` panel.

<!-- AUTO-GENERATED:PART_API:PopoverContent:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the native `[popover]` element. Useful for focus management, animations, or measuring position. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:PopoverContent:end -->

- Has no role of its own, like a native `<div popover>`: set `role` on it, such as `role='dialog'` with a name for a panel of controls.
- Always rendered and hidden while closed; its children render only while it is open.
- The browser closes it on an outside click or `Escape`, stacks nested popovers, and returns focus to the trigger.
- Opening does not move the focus into the content; put `autoFocus` on the element that should take it. Without it, `Tab` from the trigger enters the content; Safari does not do this.
- It does not limit its height. For long content, set `max-height` and `overflow: auto` on it.
- The content always has the surface shadow; remove it with `box-shadow: none` on your class.

## `PopoverAnchor`

An element to position the content against instead of the trigger, such as a whole field with a small button inside it as the trigger.

<!-- AUTO-GENERATED:PART_API:PopoverAnchor:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | No | If true, renders the anchor as its child element using `Slot`. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the anchor element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:PopoverAnchor:end -->

## `PopoverClose`

Closes the popover when clicked, as a native `popovertarget` button with `popovertargetaction="hide"`, so the child given with `asChild` must be a button. It has no styles or default `aria-label`: render your own button inside it with `asChild` and label it. `event.preventDefault()` in its `onClick` keeps the popover open.

<!-- AUTO-GENERATED:PART_API:PopoverClose:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | No | If true, renders the close action as its child element using `Slot`, so any button of your own closes the popover. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the underlying button. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:PopoverClose:end -->

## Types

- `PopoverProps`
- `PopoverTriggerProps`
- `PopoverContentProps`
- `PopoverAnchorProps`
- `PopoverCloseProps`

## State Model

- Open state can be controlled or uncontrolled.
- The content is placed by CSS anchor positioning against the trigger or `PopoverAnchor`, with no script measuring it; outside click and `Escape` are handled by the browser and go through `onChangeOpen(false)`.
- A close made by the browser (outside click, `Escape`, a trigger click, another popover opening) is final, as a native popover cannot be kept open: a controlled popover stays hidden until `open` changes, so set `open={false}` in `onChangeOpen`. An open from the trigger is final the same way: a controlled popover stays shown until `open` changes, so set `open={true}` in `onChangeOpen`.
- `PopoverClose` closes through the browser, so its close is final like a light dismiss.
- The children of `PopoverContent` render once the browser shows the popover and stay until its closing animations end, so `autoFocus` inside works.
- `usePopoverContext` is available for advanced wrappers: it returns `{ open, placement, changeOpen }`, with `open` the open state, controlled or not. `changeOpen(open)` works like the parent changing a controlled `open`: an uncontrolled popover shows or hides and calls `onChangeOpen`; a controlled one only calls `onChangeOpen`, and the parent decides. Like a native property setter, it fires no DOM events. It no longer exposes the floating-ui context and props.
- `PopoverContent` renders in the top layer via `popover="auto"`; no portal is needed.
- A popover with a dimmed backdrop is a modal pattern: use `Dialog` or `Sheet` instead.
