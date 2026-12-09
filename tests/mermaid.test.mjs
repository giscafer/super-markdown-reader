import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import MarkdownIt from 'markdown-it'
import mKatex from '@traptitech/markdown-it-katex'
import MermaidBlockPlugin from '../src/plugins/mermaid-block.ts'
import {
  MERMAID_CLASS,
  MERMAID_SOURCE_ATTR,
  decodeMermaidSource,
} from '../src/core/mermaid.ts'
import {
  isGraphvizCodeBlock,
  renderGraphvizPlaceholder,
} from '../src/core/graphviz.ts'

const sample = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'fixtures/erdiagram-sample.md'),
  'utf8',
)

function createMd() {
  const md = new MarkdownIt({ html: true })
  md.use(mKatex)
  md.use(MermaidBlockPlugin, { theme: 'default' })

  const fallbackFence = md.renderer.rules.fence?.bind(md.renderer.rules)
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const info = token.info.trim()
    const code = token.content.trim()

    if (isGraphvizCodeBlock(info, code)) {
      return renderGraphvizPlaceholder(code)
    }

    return fallbackFence
      ? fallbackFence(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options)
  }

  return md
}

function mermaidSource(html) {
  const match = html.match(new RegExp(`${MERMAID_SOURCE_ATTR}="([^"]+)"`))
  assert.ok(match, 'expected a mermaid source attribute')
  return decodeMermaidSource(match[1])
}

test('keeps the erDiagram sample for Mermaid instead of a parse error or code block', () => {
  const html = createMd().render(sample)

  assert.match(html, new RegExp(MERMAID_CLASS))
  assert.doesNotMatch(html, /Parse error/)
  assert.doesNotMatch(html, /ATTRIBUTE_WORD/)
  assert.doesNotMatch(html, /hljs/)

  const source = mermaidSource(html)
  assert.match(source, /^erDiagram\b/)
  assert.match(source, /tc_signals \|\|--o\| tc_cases/)
  assert.match(source, /\|o--o\|/)
  assert.match(source, /\|\|--o\{/)
  assert.match(source, /\|o--o\{/)
  assert.match(source, /\|\|--\|\|/)
  assert.match(source, /idempotency_key UK/)
  assert.match(source, /signal_id 至多一张/)
  assert.match(source, /\bPK\b/)
  assert.match(source, /\bFK\b/)
})

test('leaves flowcharts on the mermaid path and DOT fences on graphviz', () => {
  const html = createMd().render(
    [
      '```mermaid',
      'flowchart TD',
      '  A[Start] --> B[Done]',
      '```',
      '',
      '```mermaid',
      'digraph G { a -> b }',
      '```',
      '',
      '```dot',
      'digraph G { a -> b }',
      '```',
      '',
      'Inline math $E=mc^2$.',
    ].join('\n'),
  )

  assert.equal(html.match(/data-mermaid-source="/g)?.length, 1)
  assert.equal(html.match(/data-graphviz-source="/g)?.length, 2)
  assert.match(mermaidSource(html), /flowchart TD/)
  assert.match(html, /class="katex"/)
})

test('passes a dark theme through to the mermaid placeholder', () => {
  const md = new MarkdownIt()
  md.use(MermaidBlockPlugin, { theme: 'dark' })
  const html = md.render('```mermaid\nflowchart TD\n  A --> B\n```')

  assert.match(html, /data-mermaid-theme="dark"/)
})
