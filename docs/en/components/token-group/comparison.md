# TokenGroup Comparison

## Quick Decision Rule

Use `TokenGroup` to show a set of values the user chose or can toggle, each as a token that can be removed or selected, like reviewers picked in a combobox or labels that filter a list. For a label that only shows a status, use [Badge](../badge/).

## `TokenGroup` vs `Badge`

Use `TokenGroup` when:

- the user can remove the values, or select them
- the values form one set the keyboard moves through

Use `Badge` when:

- the label only shows a count or a status, with no action

Main trade-off: a badge is static text, while a token group is a grid with a Tab stop, arrow keys and focus management.

## `TokenGroup` vs `ToggleGroup`

Use `TokenGroup` when:

- the values come and go, and each can be removed
- the set is long and wraps onto several lines

Use `ToggleGroup` when:

- the options are fixed, like an alignment or a view mode
- the options look like buttons, often icons, or sit in a [Toolbar](../toolbar/)

Main trade-off: a toggle group is a row of buttons for a fixed choice, while a token group shows values you add and remove, and can select them too.

## `TokenGroup` vs `Checkbox`

Use `TokenGroup` when:

- the filters apply at once, without a form

Use `Checkbox` when:

- the choice is part of a form, submitted or reset with it

Main trade-off: checkboxes are form inputs with labels, while tokens are cells of a grid that a form does not read.

## `TokenGroup` vs `Select` with `multiple`

Use `TokenGroup` when:

- the chosen values should stay visible next to the field and be removed one by one

Use `Select` with `multiple` when:

- the options are few and fit in its list, and the field can show the choice as text

Main trade-off: a multiple select keeps the choice inside one control, while a field with a token group shows every value and lets the user take each back.

## Choose This Component When

- A combobox adds people, tags or cities, and the chosen ones are listed below it
- A few labels filter a list at once
- A list of recipients or attendees can be edited value by value

## Do Not Choose This Component When

- The label only shows a status: use [Badge](../badge/)
- The options are fixed buttons that apply at once: use [ToggleGroup](../toggle-group/)
- The value belongs to a form: use [Checkbox](../checkbox/) or [Select](../select/) with `multiple`
- The tokens should sit inside the text field: put the group next to the field instead
