const tokenPattern = /"(?:[^"\\]|\\.)*"|[\w.+-]+|\S/g
const unicodeEscape = /\\u([\da-fA-F]{4})/g

export function formatJson(source: string, indent = 2, decodeDouble = false) {
  // Validate once, then format tokens to retain number precision, key order and duplicate keys.
  source = source.replace(/^\uFEFF/, '')
  JSON.parse(source)
  let text = ''
  let depth = 0
  let previous = ''
  let hasDoubleEscapes = false

  for (const [token] of source.matchAll(tokenPattern)) {
    const closing = token === '}' || token === ']'
    const afterOpen = previous === '{' || previous === '['
    if (closing) depth--
    const emptyContainer = afterOpen && closing
    if (indent && !emptyContainer) {
      if (previous === ':') text += ' '
      else if (previous === ',' || afterOpen || closing) {
        // Bound indentation growth for deeply nested input.
        text += '\n' + ' '.repeat(Math.min(indent * depth, 256))
      }
    }

    if (token.startsWith('"') && token.includes('\\')) {
      let value: string = JSON.parse(token)
      if (value.search(unicodeEscape) !== -1) {
        hasDoubleEscapes = true
        if (decodeDouble) {
          value = value.replace(unicodeEscape, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
        }
      }
      // Re-escape quotes, backslashes, control characters and unpaired surrogates.
      text += JSON.stringify(value)
    } else {
      text += token
    }
    if (token === '{' || token === '[') depth++
    previous = token
  }
  return { text, hasDoubleEscapes }
}
