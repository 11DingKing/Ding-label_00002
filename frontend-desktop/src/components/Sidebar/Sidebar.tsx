import React, { useState } from "react";
import { Input, Dropdown, Modal, message } from "antd";
import type { MenuProps } from "antd";
import {
  FolderOutlined,
  FolderOpenOutlined,
  FileMarkdownOutlined,
  FileOutlined,
  PlusOutlined,
  ReloadOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { useFileStore } from "../../store/fileStore";
import { useSettingsStore } from "../../store/settingsStore";
import { validateFileName, validateFolderName } from "../../utils/validation";
import type { FileItem } from "../../types";
import "../../types/electron.d";
import "./Sidebar.scss";

const Sidebar: React.FC = () => {
  const {
    rootPath,
    fileTree,
    expandedFolders,
    activeFilePath,
    openFiles,
    setFileTree,
    toggleFolder,
    expandFolder,
    updateFileTreeNode,
    addOpenFile,
    setActiveFile,
    removeFromTree,
    addToTree,
    renameInTree,
    closeFile,
  } = useFileStore();

  const { settings } = useSettingsStore();

  const [contextItem, setContextItem] = useState<FileItem | null>(null);
  const [isCreating, setIsCreating] = useState<{
    parentPath: string;
    isDirectory: boolean;
  } | null>(null);
  const [newItemName, setNewItemName] = useState("");
  const [isRenaming, setIsRenaming] = useState<FileItem | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const handleRefresh = async () => {
    if (rootPath) {
      const result = await window.electronAPI.file.list(rootPath);
      if (result.success && result.files) {
        setFileTree(result.files);
        message.success("已刷新");
      }
    }
  };

  const handleItemClick = async (item: FileItem) => {
    if (item.isDirectory) {
      toggleFolder(item.path);
      if (!expandedFolders.has(item.path)) {
        const result = await window.electronAPI.file.list(item.path);
        if (result.success && result.files) {
          updateFileTreeNode(item.path, result.files);
        }
      }
    } else {
      const existingFile = openFiles.find((f) => f.path === item.path);
      if (existingFile) {
        setActiveFile(item.path);
      } else {
        const result = await window.electronAPI.file.read(item.path);
        if (result.success && result.content !== undefined) {
          addOpenFile({
            path: item.path,
            name: item.name,
            content: result.content,
            originalContent: result.content,
            isModified: false,
          });
        } else {
          message.error("无法读取文件");
        }
      }
    }
  };

  const handleCreateNew = (isDirectory: boolean) => {
    const parentPath = contextItem?.isDirectory ? contextItem.path : rootPath;
    if (parentPath) {
      setIsCreating({ parentPath, isDirectory });
      setNewItemName("");
      if (contextItem?.isDirectory) {
        expandFolder(contextItem.path);
      }
    }
  };

  const handleCreateConfirm = async () => {
    if (!isCreating) {
      setIsCreating(null);
      return;
    }

    const trimmedName = newItemName.trim();

    // 校验文件名
    const validation = isCreating.isDirectory
      ? validateFolderName(trimmedName)
      : validateFileName(trimmedName);

    if (!validation.valid) {
      message.error(validation.error);
      return;
    }

    const newPath = `${isCreating.parentPath}/${trimmedName}`;
    const result = await window.electronAPI.file.create(
      newPath,
      isCreating.isDirectory,
    );

    if (result.success) {
      const newItem: FileItem = {
        name: trimmedName,
        path: newPath,
        isDirectory: isCreating.isDirectory,
        extension: isCreating.isDirectory
          ? ""
          : trimmedName.split(".").pop()?.toLowerCase() || "",
      };
      addToTree(isCreating.parentPath, newItem);
      message.success(`${isCreating.isDirectory ? "文件夹" : "文件"}创建成功`);

      if (!isCreating.isDirectory) {
        addOpenFile({
          path: newPath,
          name: trimmedName,
          content: "",
          originalContent: "",
          isModified: false,
        });
      }
    } else {
      message.error("创建失败");
    }

    setIsCreating(null);
    setNewItemName("");
  };

  const handleDelete = async (item: FileItem) => {
    Modal.confirm({
      title: "确认删除",
      content: `确定要删除 "${item.name}" 吗？${item.isDirectory ? "这将删除文件夹内的所有内容。" : ""}`,
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        const result = await window.electronAPI.file.delete(item.path);
        if (result.success) {
          removeFromTree(item.path);
          if (!item.isDirectory) {
            closeFile(item.path);
          }
          message.success("删除成功");
        } else {
          message.error("删除失败");
        }
      },
    });
  };

  const handleRename = (item: FileItem) => {
    setIsRenaming(item);
    setRenameValue(item.name);
  };

  const handleRenameConfirm = async () => {
    if (!isRenaming) {
      setIsRenaming(null);
      return;
    }

    const trimmedName = renameValue.trim();

    if (trimmedName === isRenaming.name) {
      setIsRenaming(null);
      return;
    }

    // 校验文件名
    const validation = isRenaming.isDirectory
      ? validateFolderName(trimmedName)
      : validateFileName(trimmedName);

    if (!validation.valid) {
      message.error(validation.error);
      return;
    }

    const parentPath = isRenaming.path.substring(
      0,
      isRenaming.path.lastIndexOf("/"),
    );
    const newPath = `${parentPath}/${trimmedName}`;

    const result = await window.electronAPI.file.rename(
      isRenaming.path,
      newPath,
    );
    if (result.success) {
      renameInTree(isRenaming.path, newPath, trimmedName);
      message.success("重命名成功");
    } else {
      message.error("重命名失败");
    }

    setIsRenaming(null);
    setRenameValue("");
  };

  const getContextMenuItems = (item: FileItem): MenuProps["items"] => [
    {
      key: "newFile",
      icon: <FileOutlined />,
      label: "新建文件",
      onClick: () => handleCreateNew(false),
    },
    {
      key: "newFolder",
      icon: <FolderOutlined />,
      label: "新建文件夹",
      onClick: () => handleCreateNew(true),
    },
    { type: "divider" },
    {
      key: "rename",
      icon: <EditOutlined />,
      label: "重命名",
      onClick: () => handleRename(item),
    },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "删除",
      danger: true,
      onClick: () => handleDelete(item),
    },
  ];

  const renderFileIcon = (item: FileItem) => {
    if (item.isDirectory) {
      return expandedFolders.has(item.path) ? (
        <FolderOpenOutlined className="file-icon folder" />
      ) : (
        <FolderOutlined className="file-icon folder" />
      );
    }

    if (item.extension === ".md" || item.extension === ".markdown") {
      return <FileMarkdownOutlined className="file-icon markdown" />;
    }

    return <FileOutlined className="file-icon" />;
  };

  const renderTreeItem = (item: FileItem, level: number = 0) => {
    const isExpanded = expandedFolders.has(item.path);
    const isActive = activeFilePath === item.path;
    const isRenameTarget = isRenaming?.path === item.path;

    return (
      <div key={item.path}>
        <Dropdown
          menu={{ items: getContextMenuItems(item) }}
          trigger={["contextMenu"]}
          onOpenChange={(open) => open && setContextItem(item)}
        >
          <div
            className={`tree-item ${isActive ? "active" : ""}`}
            style={{ paddingLeft: `${12 + level * 16}px` }}
            onClick={() => handleItemClick(item)}
          >
            {renderFileIcon(item)}
            {isRenameTarget ? (
              <Input
                size="small"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={handleRenameConfirm}
                onPressEnter={handleRenameConfirm}
                autoFocus
                onClick={(e) => e.stopPropagation()}
                className="rename-input"
              />
            ) : (
              <span className="file-name">{item.name}</span>
            )}
          </div>
        </Dropdown>

        {item.isDirectory && isExpanded && (
          <div className="tree-children">
            {isCreating?.parentPath === item.path && (
              <div
                className="tree-item creating"
                style={{ paddingLeft: `${12 + (level + 1) * 16}px` }}
              >
                {isCreating.isDirectory ? (
                  <FolderOutlined className="file-icon folder" />
                ) : (
                  <FileOutlined className="file-icon" />
                )}
                <Input
                  size="small"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onBlur={handleCreateConfirm}
                  onPressEnter={handleCreateConfirm}
                  placeholder={
                    isCreating.isDirectory ? "文件夹名称" : "文件名称"
                  }
                  autoFocus
                  className="create-input"
                />
              </div>
            )}
            {item.children?.map((child) => renderTreeItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const folderName =
    rootPath?.split("/").pop() || rootPath?.split("\\").pop() || "工作区";

  return (
    <div className="sidebar" style={{ width: settings.sidebarWidth }}>
      <div className="sidebar-header">
        <span className="sidebar-title">{folderName}</span>
        <div className="sidebar-actions">
          <button
            className="icon-btn"
            onClick={() => {
              setContextItem(null);
              setIsCreating({ parentPath: rootPath!, isDirectory: false });
              setNewItemName("");
            }}
            title="新建文件"
          >
            <PlusOutlined />
          </button>
          <button className="icon-btn" onClick={handleRefresh} title="刷新">
            <ReloadOutlined />
          </button>
        </div>
      </div>

      <div className="sidebar-content">
        {isCreating?.parentPath === rootPath && (
          <div className="tree-item creating" style={{ paddingLeft: "12px" }}>
            {isCreating.isDirectory ? (
              <FolderOutlined className="file-icon folder" />
            ) : (
              <FileOutlined className="file-icon" />
            )}
            <Input
              size="small"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onBlur={handleCreateConfirm}
              onPressEnter={handleCreateConfirm}
              placeholder={isCreating.isDirectory ? "文件夹名称" : "文件名称"}
              autoFocus
              className="create-input"
            />
          </div>
        )}
        {fileTree.map((item) => renderTreeItem(item))}
      </div>
    </div>
  );
};

export default Sidebar;
