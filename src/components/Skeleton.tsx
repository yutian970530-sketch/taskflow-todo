/**
 * 加载骨架屏组件 —— 在数据加载时展示占位动画
 */
export function Skeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 animate-pulse"
        >
          <div className="flex items-start gap-3">
            {/* 复选框占位 */}
            <div className="mt-0.5 h-5 w-5 rounded-md bg-gray-800" />
            <div className="flex-1 space-y-2">
              {/* 标题占位 */}
              <div className="h-4 w-2/3 rounded bg-gray-800" />
              {/* 描述占位 */}
              <div className="h-3 w-full rounded bg-gray-800/50" />
            </div>
            {/* 优先级标签占位 */}
            <div className="h-5 w-14 rounded-full bg-gray-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
