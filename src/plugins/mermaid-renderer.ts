import {
  decodeMermaidSource,
  MERMAID_CLASS,
  MERMAID_CONTENT_CLASS,
  MERMAID_ERROR_CLASS,
  MERMAID_SOURCE_ATTR,
  MERMAID_STATUS_ATTR,
  MERMAID_SVG_CLASS,
  MERMAID_THEME_ATTR,
  mermaidTheme,
} from '../core/mermaid.ts'

interface MermaidRuntime {
  startOnLoad?: boolean
  initialize: (config: Record<string, unknown>) => void
  render: (
    id: string,
    text: string,
    container?: Element,
  ) => Promise<{
    svg: string
    bindFunctions?: (element: Element) => void
  }>
}

let renderSerial = 0
let activeTheme: string | null = null

function getMermaid(): MermaidRuntime | null {
  const runtime = (globalThis as { mermaid?: MermaidRuntime }).mermaid
  return runtime && typeof runtime.render === 'function' ? runtime : null
}

function configureMermaid(theme: string): MermaidRuntime | null {
  const mermaid = getMermaid()
  if (!mermaid) {
    return null
  }

  const nextTheme = mermaidTheme(theme)
  mermaid.startOnLoad = false
  if (activeTheme !== nextTheme) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: nextTheme,
      // HTML labels stay at CSS size when the SVG is fitted to the column,
      // which clips entity text. SVG text scales with the diagram.
      htmlLabels: false,
      flowchart: { htmlLabels: false },
      er: { htmlLabels: false },
    })
    activeTheme = nextTheme
  }
  return mermaid
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }
  if (typeof error === 'string') {
    return error
  }
  if (
    error &&
    typeof error === 'object' &&
    'str' in error &&
    typeof (error as { str?: unknown }).str === 'string'
  ) {
    return (error as { str: string }).str
  }
  return String(error)
}

function createErrorElement(message: string) {
  const error = document.createElement('div')
  error.className = MERMAID_ERROR_CLASS
  error.textContent = message
  return error
}

async function renderMermaidElement(element: HTMLElement) {
  const status = element.getAttribute(MERMAID_STATUS_ATTR)
  if (status === 'rendering' || status === 'ready') {
    return
  }

  const source = element.getAttribute(MERMAID_SOURCE_ATTR)
  if (!source) {
    return
  }

  const code = decodeMermaidSource(source)
  const theme = element.getAttribute(MERMAID_THEME_ATTR) || 'default'
  const codeElement = element.querySelector(`.${MERMAID_CONTENT_CLASS}`)
  element.querySelector(`.${MERMAID_ERROR_CLASS}`)?.remove()
  element.setAttribute(MERMAID_STATUS_ATTR, 'rendering')

  const mermaid = configureMermaid(theme)
  if (!mermaid) {
    element.appendChild(createErrorElement('Mermaid failed to load'))
    element.setAttribute(MERMAID_STATUS_ATTR, 'error')
    return
  }

  const id = `md-reader-mermaid-${++renderSerial}`

  try {
    // Render off-document. Passing the placeholder clears its source before
    // Mermaid finishes, which drops the diagram text when parsing fails.
    const { svg, bindFunctions } = await mermaid.render(id, code)
    const diagram = document.createElement('div')
    diagram.className = `mermaid ${MERMAID_SVG_CLASS}`
    diagram.setAttribute('data-processed', 'true')
    diagram.innerHTML = svg
    bindFunctions?.(diagram)
    if (codeElement) {
      codeElement.replaceWith(diagram)
    } else {
      element.appendChild(diagram)
    }
    element.setAttribute(MERMAID_STATUS_ATTR, 'ready')
  } catch (error) {
    if (!codeElement) {
      const fallbackCode = document.createElement('code')
      fallbackCode.className = MERMAID_CONTENT_CLASS
      fallbackCode.textContent = code
      element.appendChild(fallbackCode)
    }
    element.appendChild(createErrorElement(errorMessage(error)))
    element.setAttribute(MERMAID_STATUS_ATTR, 'error')
  }
}

export async function renderMermaidDiagrams(container: ParentNode = document) {
  const elements = Array.from(
    container.querySelectorAll<HTMLElement>(`.${MERMAID_CLASS}`),
  )
  for (const element of elements) {
    await renderMermaidElement(element)
  }
}

try {
  configureMermaid('default')
} catch (error) {
  console.error('[md-reader] mermaid init failed', error)
}

export default function MermaidRendererPlugin({ event }) {
  event.on('contentRendered', (container: HTMLElement) => {
    void renderMermaidDiagrams(container)
  })
}
