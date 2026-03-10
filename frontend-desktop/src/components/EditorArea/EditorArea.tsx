import React from 'react'
import { useFileStore } from '../../store/fileStore'
import { useSettingsStore } from '../../store/settingsStore'
import TabBar from '../TabBar/TabBar'
import Toolbar from '../Toolbar/Toolbar'
import Editor from '../Editor/Editor'
import Preview from '../Preview/Preview'
import EmptyState from '../EmptyState/EmptyState'
import './EditorArea.scss'

const EditorArea: React.FC = () => {
  const { openFiles, activeFilePath } = useFileStore()
  const { settings } = useSettingsStore()
  
  const activeFile = openFiles.find(f => f.path === activeFilePath)
  const { previewMode } = settings

  if (openFiles.length === 0) {
    return (
      <div className="editor-area">
        <EmptyState />
      </div>
    )
  }

  return (
    <div className="editor-area">
      <TabBar />
      <Toolbar />
      <div className="editor-content">
        {previewMode === 'editor' && (
          <div className="editor-pane full">
            <Editor />
          </div>
        )}
        
        {previewMode === 'preview' && (
          <div className="preview-pane full">
            <Preview content={activeFile?.content || ''} />
          </div>
        )}
        
        {previewMode === 'split' && (
          <>
            <div className="editor-pane">
              <Editor />
            </div>
            <div className="divider" />
            <div className="preview-pane">
              <Preview content={activeFile?.content || ''} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default EditorArea
