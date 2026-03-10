import React from 'react'
import { Button, Typography } from 'antd'
import { FolderOpenOutlined, FileAddOutlined, HistoryOutlined } from '@ant-design/icons'
import { useFileStore } from '@/store/fileStore'
import { useSettingsStore } from '@/store/settingsStore'
import '@/types/electron.d'
import './WelcomeScreen.scss'

const { Title, Text } = Typography

const WelcomeScreen: React.FC = () => {
  const { setRootPath, setFileTree } = useFileStore()
  const { settings, addRecentFolder } = useSettingsStore()

  const handleOpenFolder = async () => {
    const folderPath = await window.electronAPI.file.openFolder()
    if (folderPath) {
      setRootPath(folderPath)
      addRecentFolder(folderPath)
      const files = await window.electronAPI.file.list(folderPath)
      setFileTree(files)
    }
  }

  const handleOpenRecent = async (path: string) => {
    const exists = await window.electronAPI.file.exists(path)
    if (exists) {
      setRootPath(path)
      addRecentFolder(path)
      const files = await window.electronAPI.file.list(path)
      setFileTree(files)
    }
  }

  const handleNewFile = async () => {
    const filePath = await window.electronAPI.file.saveDialog('untitled.md')
    if (filePath) {
      await window.electronAPI.file.write(filePath, '# 新文档\n\n开始编写你的 Markdown 内容...')
      const folderPath = filePath.substring(0, filePath.lastIndexOf('/')) || filePath.substring(0, filePath.lastIndexOf('\\'))
      setRootPath(folderPath)
      addRecentFolder(folderPath)
      const files = await window.electronAPI.file.list(folderPath)
      setFileTree(files)
    }
  }

  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <div className="welcome-logo">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.56 18H3.44C2.65 18 2 17.37 2 16.59V7.41C2 6.63 2.65 6 3.44 6H20.56C21.35 6 22 6.63 22 7.41V16.59C22 17.37 21.35 18 20.56 18M6.81 15.19V11.53L8.73 13.88L10.65 11.53V15.19H12.58V8.81H10.65L8.73 11.16L6.81 8.81H4.89V15.19H6.81M19.69 12H17.77V8.81H15.85V12H13.92L16.81 15.28L19.69 12Z"/>
          </svg>
        </div>
        
        <Title level={2} className="welcome-title">Markdown Desktop</Title>
        <Text type="secondary" className="welcome-subtitle">
          简洁、高效的本地 Markdown 编辑器
        </Text>
        
        <div className="welcome-actions">
          <Button
            type="primary"
            size="large"
            icon={<FolderOpenOutlined />}
            onClick={handleOpenFolder}
          >
            打开文件夹
          </Button>
          
          <Button
            size="large"
            icon={<FileAddOutlined />}
            onClick={handleNewFile}
          >
            新建文件
          </Button>
        </div>
        
        {settings.recentFolders.length > 0 && (
          <div className="recent-folders">
            <div className="recent-header">
              <HistoryOutlined />
              <Text type="secondary">最近打开</Text>
            </div>
            <div className="recent-list">
              {settings.recentFolders.slice(0, 3).map((folder) => (
                <div
                  key={folder}
                  className="recent-item"
                  onClick={() => handleOpenRecent(folder)}
                >
                  <FolderOpenOutlined />
                  <span className="recent-path">{folder}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default WelcomeScreen
