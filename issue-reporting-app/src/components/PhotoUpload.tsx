import React, { useCallback, useState } from 'react';

interface PhotoUploadProps {
  onPhotosSelect: (files: File[]) => void;
}

const MAX_FILES = 5;
const MAX_MB = 5;

const PhotoUpload: React.FC<PhotoUploadProps> = ({ onPhotosSelect }) => {
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([]);
  const [dragging, setDragging] = useState(false);

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const valid = Array.from(incoming).filter(
        (f) => f.type.startsWith('image/') && f.size <= MAX_MB * 1024 * 1024
      );
      setPreviews((prev) => {
        const combined = [...prev];
        for (const file of valid) {
          if (combined.length >= MAX_FILES) break;
          combined.push({ file, url: URL.createObjectURL(file) });
        }
        onPhotosSelect(combined.map((p) => p.file));
        return combined;
      });
    },
    [onPhotosSelect]
  );

  const remove = (index: number) => {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].url);
      const next = prev.filter((_, i) => i !== index);
      onPhotosSelect(next.map((p) => p.file));
      return next;
    });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Photos</span>
        <span className="text-xs text-gray-400">{previews.length}/{MAX_FILES} · max {MAX_MB}MB each</span>
      </div>

      {/* Drop zone */}
      <label
        className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors
          ${dragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'}
          ${previews.length >= MAX_FILES ? 'opacity-50 pointer-events-none' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <svg className="h-8 w-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-sm text-gray-500">
          <span className="font-medium text-blue-600">Click to upload</span> or drag &amp; drop
        </p>
        <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to {MAX_MB}MB</p>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
      </label>

      {/* Preview grid */}
      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((p, i) => (
            <div key={p.url} className="relative group aspect-square">
              <img
                src={p.url}
                alt={`preview ${i + 1}`}
                className="w-full h-full object-cover rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
