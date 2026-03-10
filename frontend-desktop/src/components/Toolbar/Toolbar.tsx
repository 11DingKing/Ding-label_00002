import React from "react";
import { Button, Tooltip, Dropdown, message, Divider } from "antd";
import type { MenuProps } from "antd";
import {
  SaveOutlined,
  BoldOutlined,
  ItalicOutlined,
  StrikethroughOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  LinkOutlined,
  PictureOutlined,
  CodeOutlined,
  TableOutlined,
  EyeOutlined,
  EditOutlined,
  ColumnWidthOutlined,
  ExportOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { useFileStore } from "../../store/fileStore";
import { useSettingsStore } from "../../store/settingsStore";
import "../../types/electron.d";
import "./Toolbar.scss";

const Toolbar: React.FC = () => {
  const { openFiles, activeFilePath, markFileSaved, updateFileContent } =
    useFileStore();
  const { settings, setPreviewMode } = useSettingsStore();

  const activeFile = openFiles.find((f) => f.path === activeFilePath);

  const handleSave = async () => {
    if (!activeFile) return;

    const result = await window.electronAPI.file.write(
      activeFile.path,
      activeFile.content,
    );
    if (result.success) {
      markFileSaved(activeFile.path);
      message.success("保存成功");
    } else {
      message.error("保存失败");
    }
  };

  const insertText = (
    before: string,
    after: string = "",
    placeholder: string = "",
  ) => {
    // 这里需要通过事件系统与编辑器通信
    // 简化实现：直接在内容末尾添加
    if (!activeFile) return;

    const newContent = activeFile.content + `\n${before}${placeholder}${after}`;
    updateFileContent(activeFile.path, newContent);
  };

  const handleExportHtml = async () => {
    if (!activeFile) return;

    // 生成默认文件名，去掉 .md 后缀，加上 .html
    const defaultName =
      activeFile.name.replace(/\.(md|markdown)$/i, "") + ".html";

    const result = await window.electronAPI.file.exportDialog(defaultName);

    if (result.success && result.path) {
      const filePath = result.path;
      const htmlContent = generateHtmlExport(
        activeFile.content,
        activeFile.name,
      );
      const exportResult = await window.electronAPI.export.html(
        htmlContent,
        filePath,
      );
      if (exportResult.success) {
        message.success("导出成功");
      } else {
        message.error("导出失败");
      }
    }
  };

  const generateHtmlExport = (markdown: string, title: string): string => {
    // 简单的 HTML 模板
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    h1, h2, h3, h4, h5, h6 { margin-top: 24px; margin-bottom: 16px; }
    code { background: #f5f5f5; padding: 2px 6px; border-radius: 4px; }
    pre { background: #f5f5f5; padding: 16px; border-radius: 8px; overflow-x: auto; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 16px; color: #666; }
    img { max-width: 100%; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
  <pre>${markdown}</pre>
</body>
</html>`;
  };

  const viewModeItems: MenuProps["items"] = [
    {
      key: "editor",
      icon: <EditOutlined />,
      label: "仅编辑器",
      onClick: () => setPreviewMode("editor"),
    },
    {
      key: "preview",
      icon: <EyeOutlined />,
      label: "仅预览",
      onClick: () => setPreviewMode("preview"),
    },
    {
      key: "split",
      icon: <ColumnWidthOutlined />,
      label: "分屏模式",
      onClick: () => setPreviewMode("split"),
    },
  ];

  const getViewModeIcon = () => {
    switch (settings.previewMode) {
      case "editor":
        return <EditOutlined />;
      case "preview":
        return <EyeOutlined />;
      case "split":
        return <ColumnWidthOutlined />;
    }
  };

  const getViewModeLabel = () => {
    switch (settings.previewMode) {
      case "editor":
        return "编辑";
      case "preview":
        return "预览";
      case "split":
        return "分屏";
    }
  };

  const isPreviewOnly = settings.previewMode === "preview";

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        {!isPreviewOnly && (
          <>
            <Tooltip title="保存 (⌘S)">
              <Button
                type="text"
                icon={<SaveOutlined />}
                onClick={handleSave}
                disabled={!activeFile?.isModified}
              />
            </Tooltip>

            <Divider type="vertical" />

            <Tooltip title="加粗">
              <Button
                type="text"
                icon={<BoldOutlined />}
                onClick={() => insertText("**", "**", "粗体文本")}
              />
            </Tooltip>

            <Tooltip title="斜体">
              <Button
                type="text"
                icon={<ItalicOutlined />}
                onClick={() => insertText("*", "*", "斜体文本")}
              />
            </Tooltip>

            <Tooltip title="删除线">
              <Button
                type="text"
                icon={<StrikethroughOutlined />}
                onClick={() => insertText("~~", "~~", "删除文本")}
              />
            </Tooltip>

            <Divider type="vertical" />

            <Tooltip title="无序列表">
              <Button
                type="text"
                icon={<UnorderedListOutlined />}
                onClick={() => insertText("- ", "", "列表项")}
              />
            </Tooltip>

            <Tooltip title="有序列表">
              <Button
                type="text"
                icon={<OrderedListOutlined />}
                onClick={() => insertText("1. ", "", "列表项")}
              />
            </Tooltip>

            <Divider type="vertical" />

            <Tooltip title="链接">
              <Button
                type="text"
                icon={<LinkOutlined />}
                onClick={() => insertText("[", "](url)", "链接文本")}
              />
            </Tooltip>

            <Tooltip title="图片">
              <Button
                type="text"
                icon={<PictureOutlined />}
                onClick={() => insertText("![", "](url)", "图片描述")}
              />
            </Tooltip>

            <Tooltip title="代码块">
              <Button
                type="text"
                icon={<CodeOutlined />}
                onClick={() => insertText("```\n", "\n```", "代码")}
              />
            </Tooltip>

            <Tooltip title="表格">
              <Button
                type="text"
                icon={<TableOutlined />}
                onClick={() =>
                  insertText(
                    "| 列1 | 列2 | 列3 |\n| --- | --- | --- |\n| ",
                    " | | |",
                    "内容",
                  )
                }
              />
            </Tooltip>
          </>
        )}
      </div>

      <div className="toolbar-right">
        <Dropdown menu={{ items: viewModeItems }} trigger={["click"]}>
          <Button type="text" icon={getViewModeIcon()}>
            {getViewModeLabel()} <DownOutlined />
          </Button>
        </Dropdown>

        <Tooltip title="导出 HTML">
          <Button
            type="text"
            icon={<ExportOutlined />}
            onClick={handleExportHtml}
            disabled={!activeFile}
          />
        </Tooltip>
      </div>
    </div>
  );
};

export default Toolbar;
