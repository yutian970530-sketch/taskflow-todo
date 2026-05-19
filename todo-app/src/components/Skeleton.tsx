/**
 * 加载骨架屏组件
 */
export function Skeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-gray-200 bg-gray-100 p-4 dark:border-gray-800 dark:bg-gray-900/50"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 h-5 w-5 rounded-md bg-gray-300 dark:bg-gray-800" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded bg-gray-300 dark:bg-gray-800" />
              <div className="h-3 w-full rounded bg-gray-200 dark:bg-gray-800/50" />
            </div>
            <div className="h-5 w-14 rounded-full bg-gray-300 dark:bg-gray-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
