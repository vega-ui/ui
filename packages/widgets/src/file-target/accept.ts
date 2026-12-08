export interface AcceptedFile {
  readonly name: string
  readonly type: string
}

const tokensOf = (accept: string) => accept.split(',').map((token) => token.trim().toLowerCase()).filter((token) => token !== '')

const matchesType = (token: string, type: string) => {
  if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))

  return type === token
}

const matchesToken = (token: string, file: AcceptedFile) => {
  if (token.startsWith('.')) return file.name.toLowerCase().endsWith(token)

  return matchesType(token, file.type.toLowerCase())
}

export const acceptsFile = (accept: string, file: AcceptedFile) => {
  const tokens = tokensOf(accept)
  if (tokens.length === 0) return true

  return tokens.some((token) => matchesToken(token, file))
}

export const rejectsDraggedTypes = (accept: string, types: readonly string[]) => {
  const tokens = tokensOf(accept)
  if (tokens.length === 0 || tokens.some((token) => token.startsWith('.'))) return false
  if (types.length === 0 || types.some((type) => type === '')) return false

  return types.every((type) => !tokens.some((token) => matchesType(token, type.toLowerCase())))
}
