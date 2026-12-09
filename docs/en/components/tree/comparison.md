# Tree Comparison

## Quick Decision Rule

Use `Tree` when users move through items nested several levels deep, open and close the levels, and pick or act on one or several items without leaving the page.

## `Tree` vs `Accordion`

Use `Tree` when:

- items nest more than one level deep, like folders in folders
- the items themselves are selected or acted on, and the arrow keys should walk across all of them

Use `Accordion` when:

- a page is split into one level of sections with headings
- each section holds content such as text, fields or buttons, not a list of items

Main trade-off: a tree is one widget with one Tab stop and its own keys; an accordion is a set of headings with buttons, and the content between them stays in the normal Tab order.

## `Tree` vs `Listbox`

Use `Tree` when:

- the options form a hierarchy that users open and close

Use `Listbox` when:

- the options are a flat list

Main trade-off: a listbox shows every option at once and is simpler to scan; a tree hides levels until they are needed.

## `Tree` vs navigation links

Use `Tree` when:

- the items are things in the app, such as files, folders, categories or settings, and choosing one keeps the page

Use a `<nav>` with lists of links when:

- each item is a page with its own URL. Make the sections collapsible with [Collapsible](../collapsible/) and mark the current link with `aria-current="page"`, as in the [sidebar navigation pattern](./patterns.md#sidebar-navigation-without-a-tree).

Main trade-off: a tree moves the focus with the arrow keys and announces items; links stay in the Tab order, open in a new tab, and are announced as links.

## Choose This Component When

- The data is a hierarchy of unknown or varying depth, such as a file system, an outline or nested categories
- Users need to open and close levels to keep a large structure manageable
- Users select one item, or several, out of the hierarchy, for example a destination folder or folders to sync
- Children can be loaded when their parent opens

## Do Not Choose This Component When

- The items are pages of a site: use a `<nav>` with links
- There is only one level of sections: use [Accordion](../accordion/) or [Collapsible](../collapsible/)
- The choice is a form value from a flat list: use [Select](../select/), [Combobox](../combobox/) or [Listbox](../listbox/)
- Each row needs columns, inline controls or editing: a tree row is one item with one name
