import React from 'react'
import { FileMarkdownOutlined } from '@ant-design/icons'
import './EmptyState.scss'

const EmptyState: React.FC = () => {
  return (
    <div className="empty-state">
      <FileMarkdownOutlined className="empty-icon" />
      <p className="empty-text">从左侧文件树选择一个文件开始编辑</p>
      <p className="empty-hint">支持 .md 和 .markdown 文件</p>
    </div>
  )
}

export default EmptyState
