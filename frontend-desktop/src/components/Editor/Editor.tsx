import React, { useCallback, useEffect, useRef } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { EditorView } from '@codemirror/view'
import { useFileStore } from '../../store/fileStore'
import { useSettingsStore } from '../../store/settingsStore'
import { message } from 'antd'
import '../../types/electron.d'
import './Editor.scss'

const Editor: React.FC = () => {
  const { openFiles, activeFilePath, updateFileContent, markFileSaved } = useFileStore()
  const { settings } = useSettingsStore()
  
  const activeFile = openFiles.find(f => f.path === activeFilePath)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleChange = useCallback((value: string) => {
    if (!activeFilePath) return
    
    updateFileContent(activeFilePath, value)
    
    // 自动保存
    if (settings.editor.autoSave) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
      
      saveTimeoutRef.current = setTimeout(async () => {
        const result = await window.electronAPI.file.write(activeFilePath, value)
        if (result.success) {
          markFileSaved(activeFilePath)
        }
      }, settings.editor.autoSaveDelay)
    }
  }, [activeFilePath, settings.editor.autoSave, settings.editor.autoSaveDelay, updateFileContent, markFileSaved])

  // 快捷键保存
  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        
        if (activeFile) {
          const result = await window.electronAPI.file.write(activeFile.path, activeFile.content)
          if (result.success) {
            markFileSaved(activeFile.path)
            message.success('保存成功')
          } else {
            message.error('保存失败')
          }
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeFile, markFileSaved])

  // 清理定时器
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [])

  const isDark = settings.theme === 'dark'

  const customTheme = EditorView.theme({
    '&': {
      height: '100%',
      fontSize: `${settings.editor.fontSize}px`
    },
    '.cm-scroller': {
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, monospace',
      lineHeight: '1.6'
    },
    '.cm-content': {
      padding: '16px 0'
    },
    '.cm-line': {
      padding: '0 16px'
    },
    '.cm-gutters': {
      backgroundColor: 'transparent',
      borderRight: 'none',
      paddingRight: '8px'
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent'
    },
    '.cm-activeLine': {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)'
    }
  })

  if (!activeFile) {
    return <div className="editor-empty">选择一个文件开始编辑</div>
  }

  return (
    <div className="editor-container">
      <CodeMirror
        value={activeFile.content}
        height="100%"
        extensions={[
          markdown({ base: markdownLanguage }),
          EditorView.lineWrapping,
          customTheme
        ]}
        onChange={handleChange}
        theme={isDark ? 'dark' : 'light'}
        basicSetup={{
          lineNumbers: settings.editor.lineNumbers,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          rectangularSelection: true,
          crosshairCursor: false,
          highlightSelectionMatches: true,
          tabSize: settings.editor.tabSize
        }}
      />
    </div>
  )
}

export default Editor
