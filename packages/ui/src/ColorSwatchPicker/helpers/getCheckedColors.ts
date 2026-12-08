export const getCheckedColors = (root: HTMLElement | null) => {
  if (!root) return []

  const inputs = root.querySelectorAll<HTMLInputElement>('input:checked')

  return Array.from(inputs, (input) => input.value)
}
