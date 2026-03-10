import React, { useMemo } from 'react'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { useSettingsStore } from '../../store/settingsStore'
import '../../types/electron.d'
import './Preview.scss'

interface PreviewProps {
  content: string
}

const Preview: React.FC<PreviewProps> = ({ content }) => {
  const { settings } = useSettingsStore()

  const md: MarkdownIt = useMemo(() => {
    return new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      breaks: true,
      highlight: (str: string, lang: string): string => {
        if (lang && hljs.getLanguage(lang)) {
          try {
            return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang, ignoreIllegals: true }).value}</code></pre>`
          } catch {
            // ignore
          }
        }
        return `<pre class="hljs"><code>${MarkdownIt().utils.escapeHtml(str)}</code></pre>`
      }
    })
  }, [])

  const htmlContent = useMemo(() => {
    return md.render(content)
  }, [content, md])

  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'A') {
      e.preventDefault()
      const href = target.getAttribute('href')
      if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
        window.electronAPI.shell.openExternal(href)
      }
    }
  }

  return (
    <div className={`preview-container ${settings.theme}`}>
      <div
        className="markdown-body"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
        onClick={handleClick}
      />
    </div>
  )
}

export default Preview
