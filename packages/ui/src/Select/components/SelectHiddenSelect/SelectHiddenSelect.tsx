import { ListboxHiddenSelect, ListboxHiddenSelectProps } from '../../../Listbox';

export type SelectHiddenSelectProps = ListboxHiddenSelectProps

/**
 * Hidden native `<select>` for form compatibility.
 *
 * Renders a visually hidden native `select` element holding the current
 * value, so that forms submit it under `name`. A choice of the user fires
 * `input` and `change` on it, like on a native `select`.
 */
export const SelectHiddenSelect = ListboxHiddenSelect
