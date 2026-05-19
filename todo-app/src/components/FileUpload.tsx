import { useCallback, useRef, useState } from 'react';
import { Paperclip, X, Image, FileText, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import type { FileAttachment } from '../types/todo';
import { useTodoStore } from '../store/useTodoStore';

interface FileUploadProps {
  todoId: string;
  attachments: FileAttachment[];
  onAdd: (attachment: FileAttachment) => void;
  onRemove: (attachmentId: string) => void;
}

/**
 * 文件上传组件 —— 通过 Supabase Storage 云端存储
 */
export function FileUpload({ todoId, attachments, onAdd, onRemove }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const userId = useTodoStore((s) => s.userId);

  /**
   * 上传文件到 Supabase Storage
   */
  const uploadToSupabase = useCallback(
    async (file: File) => {
      if (!userId) return;

      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const filePath = `${userId}/${todoId}/${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('attachments')
        .upload(filePath, file, { upsert: false });

      if (uploadError) {
        console.error('Upload failed:', uploadError);
        setUploading(false);
        return;
      }

      // 获取公开 URL
      const { data: urlData } = supabase.storage
        .from('attachments')
        .getPublicUrl(filePath);

      const isImage = file.type.startsWith('image/');
      const attachment: FileAttachment = {
        id: '', // 将由 store 从数据库记录中获取
        todoId,
        userId,
        fileName: file.name,
        filePath,
        isImage,
        size: file.size,
        mimeType: file.type,
        addedAt: new Date().toISOString(),
        publicUrl: urlData.publicUrl,
      };

      onAdd(attachment);
      setUploading(false);
    },
    [userId, todoId, onAdd]
  );

  /**
   * Electron 环境下的文件选择
   */
  const handleElectronFile = useCallback(async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.openFile();
    if (!result) return;

    // Electron 返回 base64，转为 Blob 上传
    if (result.data) {
      const byteChars = atob(result.data);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNums[i] = byteChars.charCodeAt(i);
      }
      const byteArr = new Uint8Array(byteNums);
      const blob = new Blob([byteArr], { type: result.mimeType });
      const file = new File([blob], result.fileName, { type: result.mimeType });
      await uploadToSupabase(file);
    } else {
      // 非图片文件，直接存储路径引用
      const attachment: FileAttachment = {
        id: '',
        todoId,
        userId: userId || '',
        fileName: result.fileName,
        filePath: result.filePath,
        isImage: false,
        size: result.size,
        mimeType: result.mimeType,
        addedAt: new Date().toISOString(),
      };
      onAdd(attachment);
    }
  }, [userId, todoId, onAdd, uploadToSupabase]);

  /**
   * 浏览器环境下的文件选择
   */
  const handleBrowserFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      Array.from(files).forEach((file) => uploadToSupabase(file));
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [uploadToSupabase]
  );

  const handleClick = () => {
    if (window.electronAPI) {
      handleElectronFile();
    } else {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="mt-3">
      {/* 附件列表 */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-2 mb-2">
            {attachments.map((file) => (
              <motion.div
                key={file.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="group flex items-center gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-2 py-1 dark:border-gray-700 dark:bg-gray-800/50"
              >
                {file.isImage ? (
                  <Image className="h-3 w-3 text-blue-400" />
                ) : (
                  <FileText className="h-3 w-3 text-gray-400" />
                )}
                <span className="max-w-[100px] truncate text-xs text-gray-600 dark:text-gray-400">
                  {file.fileName}
                </span>
                <button
                  onClick={() => onRemove(file.id)}
                  className="rounded p-0.5 text-gray-400 opacity-0 transition-all hover:text-red-400 group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 上传按钮 */}
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
      >
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Paperclip className="h-3.5 w-3.5" />
        )}
        {uploading ? '上传中...' : '添加附件'}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt,.md"
        onChange={handleBrowserFile}
        className="hidden"
      />
    </div>
  );
}
