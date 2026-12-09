export const getSpokenText = (element: Element | null): string => {
  if (!element) return ''

  let text = ''
  for (const node of element.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) text += node.textContent ?? ''
    if (node instanceof Element && node.getAttribute('aria-hidden') !== 'true') text += getSpokenText(node)
  }

  return text
}
