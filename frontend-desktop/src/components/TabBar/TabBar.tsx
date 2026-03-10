import React from 'react'
import { CloseOutlined, FileMarkdownOutlined, FileOutlined } from '@ant-design/icons'
import { useFileStore } from '../../store/fileStore'
import { message, Modal } from 'antd'
import '../../types/electron.d'
import './TabBar.scss'

const TabBar: React.FC = () => {
  const { openFiles, activeFilePath, setActiveFile, closeFile, markFileSaved } = useFileStore()

  const handleTabClick = (path: string) => {
    setActiveFile(path)
  }

  const handleCloseTab = async (e: React.MouseEvent, path: string) => {
    e.stopPropagation()
    
    const file = openFiles.find(f => f.path === path)
    if (file?.isModified) {
      Modal.confirm({
        title: '保存更改',
        content: `"${file.name}" 有未保存的更改，是否保存？`,
        okText: '保存',
        cancelText: '不保存',
        onOk: async () => {
          const result = await window.electronAPI.file.write(path, file.content)
          if (result.success) {
            markFileSaved(path)
            closeFile(path)
          } else {
            message.error('保存失败')
          }
        },
        onCancel: () => {
          closeFile(path)
        }
      })
    } else {
      closeFile(path)
    }
  }

  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase()
    if (ext === 'md' || ext === 'markdown') {
      return <FileMarkdownOutlined className="tab-icon markdown" />
    }
    return <FileOutlined className="tab-icon" />
  }

  return (
    <div className="tab-bar">
      <div className="tabs-container">
        {openFiles.map((file) => (
          <div
            key={file.path}
            className={`tab ${activeFilePath === file.path ? 'active' : ''}`}
            onClick={() => handleTabClick(file.path)}
          >
            {getFileIcon(file.name)}
            <span className="tab-name">
              {file.isModified && <span className="modified-dot">●</span>}
              {file.name}
            </span>
            <button
              className="tab-close"
              onClick={(e) => handleCloseTab(e, file.path)}
            >
              <CloseOutlined />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TabBar
