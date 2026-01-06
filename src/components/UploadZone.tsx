'use client'

import { useState, useRef, CSSProperties } from 'react'
import { FiUpload, FiFile, FiX } from 'react-icons/fi'

interface UploadZoneProps {
  onFileSelect: (file: File, content: string) => void
  isProcessing?: boolean
}

export function UploadZone({ onFileSelect, isProcessing }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const processFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file only')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      alert('File size must not exceed 10MB')
      return
    }

    setSelectedFile(file)
    setPreview(`${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`)

    // For now, we'll pass the file itself
    // In a real app, you'd want to extract text from PDF
    onFileSelect(file, file.name)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      processFile(files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0])
    }
  }

  const clearFile = () => {
    setSelectedFile(null)
    setPreview('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div
      style={{
        padding: '24px',
        background: '#ffffff',
        borderRadius: '8px',
        border: isDragging ? '2px solid #3498db' : '2px dashed #bdc3c7',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
      } as CSSProperties}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isProcessing && fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        style={{ display: 'none' }}
        onChange={handleFileInput}
        disabled={isProcessing}
      />

      {!selectedFile ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            padding: '24px',
          } as CSSProperties}
        >
          <FiUpload size={40} color="#3498db" />
          <div>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600', color: '#2c3e50' }}>
              Drag & Drop PDF Here
            </h3>
            <p style={{ margin: 0, fontSize: '12px', color: '#7f8c8d' }}>
              or click to browse (Max 10MB)
            </p>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
          } as CSSProperties}
        >
          <FiFile size={32} color="#27ae60" />
          <div style={{ flex: 1 }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '600', color: '#2c3e50' }}>
              {selectedFile.name}
            </p>
            <p style={{ margin: 0, fontSize: '12px', color: '#7f8c8d' }}>
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          {!isProcessing && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                clearFile()
              }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                color: '#e74c3c',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <FiX size={20} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
