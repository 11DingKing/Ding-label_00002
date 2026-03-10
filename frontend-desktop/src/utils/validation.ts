/**
 * 文件名校验工具
 */

// Windows 非法字符
const WINDOWS_INVALID_CHARS = /[\\/:*?"<>|]/
// Unix 路径分隔符
const UNIX_PATH_SEPARATOR = /\//
// 保留名称 (Windows)
const WINDOWS_RESERVED_NAMES = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i

export interface ValidationResult {
  valid: boolean
  error?: string
}

/**
 * 校验文件名是否合法
 */
export function validateFileName(name: string): ValidationResult {
  const trimmedName = name.trim()
  
  // 检查是否为空
  if (!trimmedName) {
    return { valid: false, error: '文件名不能为空' }
  }
  
  // 检查长度
  if (trimmedName.length > 255) {
    return { valid: false, error: '文件名长度不能超过 255 个字符' }
  }
  
  // 检查 Windows 非法字符
  if (WINDOWS_INVALID_CHARS.test(trimmedName)) {
    return { valid: false, error: '文件名不能包含以下字符: \\ / : * ? " < > |' }
  }
  
  // 检查 Unix 路径分隔符
  if (UNIX_PATH_SEPARATOR.test(trimmedName)) {
    return { valid: false, error: '文件名不能包含路径分隔符 /' }
  }
  
  // 检查 Windows 保留名称
  const nameWithoutExt = trimmedName.split('.')[0]
  if (WINDOWS_RESERVED_NAMES.test(nameWithoutExt)) {
    return { valid: false, error: '文件名不能使用系统保留名称' }
  }
  
  // 检查是否以点或空格开头/结尾
  if (trimmedName.startsWith('.') && trimmedName.length === 1) {
    return { valid: false, error: '文件名不能只是一个点' }
  }
  
  if (trimmedName.endsWith('.') || trimmedName.endsWith(' ')) {
    return { valid: false, error: '文件名不能以点或空格结尾' }
  }
  
  return { valid: true }
}

/**
 * 校验文件夹名是否合法
 */
export function validateFolderName(name: string): ValidationResult {
  return validateFileName(name)
}
