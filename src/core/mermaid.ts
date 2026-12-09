export const MERMAID_CLASS = 'md-reader__mermaid'
export const MERMAID_CONTENT_CLASS = `${MERMAID_CLASS}-content`
export const MERMAID_SVG_CLASS = `${MERMAID_CLASS}-svg`
export const MERMAID_ERROR_CLASS = `${MERMAID_CLASS}-error`
export const MERMAID_SOURCE_ATTR = 'data-mermaid-source'
export const MERMAID_THEME_ATTR = 'data-mermaid-theme'
export const MERMAID_STATUS_ATTR = 'data-mermaid-status'

export function mermaidTheme(theme?: string): 'dark' | 'default' {
  return theme === 'dark' ? 'dark' : 'default'
}

export function encodeMermaidSource(code: string): string {
  const utf8 = encodeURIComponent(code).replace(
    /%([0-9A-F]{2})/g,
    (_, hex: string) => String.fromCharCode(parseInt(hex, 16)),
  )
  return btoa(utf8)
}

export function decodeMermaidSource(value: string): string {
  const utf8 = atob(value)
  const encoded = Array.from(
    utf8,
    char => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`,
  ).join('')
  return decodeURIComponent(encoded)
}

export function renderMermaidPlaceholder(
  code: string,
  theme: string = 'default',
): string {
  const source = encodeMermaidSource(code)
  return `<pre class="${MERMAID_CLASS}" ${MERMAID_SOURCE_ATTR}="${source}" ${MERMAID_THEME_ATTR}="${mermaidTheme(
    theme,
  )}" ${MERMAID_STATUS_ATTR}="pending"><code class="${MERMAID_CONTENT_CLASS}">${escapeHtml(
    code,
  )}</code></pre>`
}

function escapeHtml(content: string): string {
  return String(content)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
