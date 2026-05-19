/**
 * 任务优先级类型
 */
export type Priority = 'high' | 'medium' | 'low';

/**
 * 筛选状态类型
 */
export type FilterType = 'all' | 'completed' | 'active';

/**
 * 待办事项数据模型
 */
export interface Todo {
  /** 唯一标识符 */
  id: string;
  /** 任务标题 */
  title: string;
  /** 任务描述（可选） */
  description: string;
  /** 是否已完成 */
  completed: boolean;
  /** 优先级 */
  priority: Priority;
  /** 截止日期（ISO 字符串，可为空） */
  dueDate: string | null;
  /** 创建时间（ISO 字符串） */
  createdAt: string;
  /** 更新时间（ISO 字符串） */
  updatedAt: string;
}
