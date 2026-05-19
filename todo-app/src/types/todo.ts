/**
 * 任务优先级
 */
export type Priority = 'high' | 'medium' | 'low';

/**
 * 筛选类型
 */
export type FilterType = 'all' | 'completed' | 'active';

/**
 * 任务分组
 */
export interface Group {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
}

/**
 * 文件附件
 */
export interface FileAttachment {
  id: string;
  todoId: string;
  userId: string;
  fileName: string;
  filePath: string;
  isImage: boolean;
  size: number;
  mimeType: string;
  addedAt: string;
  /** 仅在客户端缓存使用，base64 预览数据 */
  previewData?: string | null;
  /** Supabase Storage 公开 URL */
  publicUrl?: string;
}

/**
 * 待办事项
 */
export interface Todo {
  id: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  groupId: string | null;
  attachments: FileAttachment[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Electron API 类型
 */
declare global {
  interface Window {
    electronAPI?: {
      openFile: () => Promise<{
        fileName: string;
        filePath: string;
        isImage: boolean;
        data: string | null;
        size: number;
        mimeType: string;
      } | null>;
      saveImage: (base64Data: string, fileName: string) => Promise<string | null>;
    };
  }
}

export {};
