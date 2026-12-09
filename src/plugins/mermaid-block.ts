import type MarkdownIt from 'markdown-it'
import { isGraphvizCodeBlock } from '../core/graphviz.ts'
import { renderMermaidPlaceholder } from '../core/mermaid.ts'

interface MermaidBlockOptions {
  theme?: string
}

export default function MermaidBlockPlugin(
  md: MarkdownIt,
  options: MermaidBlockOptions = {},
) {
  const theme = options.theme
  const fallbackFence = md.renderer.rules.fence?.bind(md.renderer.rules)

  md.renderer.rules.fence = (tokens, idx, opts, env, self) => {
    const token = tokens[idx]
    const info = token.info.trim()
    const code = token.content.trim()

    if (info === 'mermaid' && !isGraphvizCodeBlock(info, code)) {
      return renderMermaidPlaceholder(code, theme)
    }

    if (fallbackFence) {
      return fallbackFence(tokens, idx, opts, env, self)
    }

    return self.renderToken(tokens, idx, opts)
  }
}
