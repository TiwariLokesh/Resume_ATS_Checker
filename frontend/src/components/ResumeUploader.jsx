import { useState, useCallback, useRef } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, X, Loader2 } from 'lucide-react'

export default function ResumeUploader({ onFileChange, file, error }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      if (droppedFile.type !== 'application/pdf') {
        onFileChange(null, 'Only PDF files are accepted.')
        return
      }
      onFileChange(droppedFile, null)
    }
  }, [onFileChange])

  const handleFileInput = useCallback((e) => {
    const selected = e.target.files[0]
    if (selected) {
      if (selected.type !== 'application/pdf') {
        onFileChange(null, 'Only PDF files are accepted.')
        return
      }
      onFileChange(selected, null)
    }
  }, [onFileChange])

  const handleRemove = useCallback(() => {
    onFileChange(null, null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [onFileChange])

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-3">
      {!file ? (
        <div
          className={`upload-zone ${isDragging ? 'active' : ''}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          id="resume-upload-zone"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileInput}
            className="hidden"
            id="resume-file-input"
          />

          <div className="flex flex-col items-center gap-4">
            {/* Animated upload icon */}
            <div className={`relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
              isDragging
                ? 'bg-brand-500/30 scale-110'
                : 'bg-slate-700/60 hover:bg-brand-600/20'
            }`}>
              <Upload
                size={28}
                className={`transition-colors duration-300 ${
                  isDragging ? 'text-brand-400' : 'text-slate-400'
                }`}
              />
              {isDragging && (
                <div className="absolute inset-0 rounded-2xl border-2 border-brand-400 animate-ping opacity-30" />
              )}
            </div>

            <div>
              <p className="text-slate-200 font-semibold text-base">
                {isDragging ? 'Drop your resume here' : 'Upload Resume PDF'}
              </p>
              <p className="text-slate-500 text-sm mt-1">
                Drag & drop or <span className="text-brand-400 font-medium">click to browse</span>
              </p>
              <p className="text-slate-600 text-xs mt-2">PDF only · Max 10MB</p>
            </div>
          </div>
        </div>
      ) : (
        /* File Preview Card */
        <div className="relative flex items-center gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 animate-fade-in">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <FileText size={22} className="text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-100 font-semibold text-sm truncate">{file.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <CheckCircle size={12} className="text-emerald-400" />
              <p className="text-emerald-400 text-xs font-medium">PDF verified · {formatFileSize(file.size)}</p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
            title="Remove file"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Upload Tips */}
      {!file && (
        <div className="grid grid-cols-2 gap-2 mt-2">
          {[
            '✓ ATS-friendly format',
            '✓ Text-based PDF only',
            '✓ Max 10MB file size',
            '✓ Instant analysis',
          ].map((tip) => (
            <div key={tip} className="flex items-center gap-1.5 text-xs text-slate-500">
              <span>{tip}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
