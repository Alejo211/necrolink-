import React, { useState, useEffect } from "react"
import type { Photo } from "@/offline/db/database"

interface PhotoUploadProps {
  onPhotosSelected: (files: File[]) => void
  initialPhotos?: File[]
  maxPhotos?: number
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({
  onPhotosSelected,
  initialPhotos = [],
  maxPhotos = 5,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>(initialPhotos)
  const [previews, setPreviews] = useState<{ id: string; url: string }[]>([])

  useEffect(() => {
    // Create previews for initial photos
    const newPreviews = initialPhotos.map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
    }))
    setPreviews(newPreviews)
    return () => {
      // Cleanup object URLs
      newPreviews.forEach((p) => URL.revokeObjectURL(p.url))
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newFiles = Array.from(files)
    
    // Check if we can add more photos
    if (selectedFiles.length + newFiles.length > maxPhotos) {
      alert(`Maximum ${maxPhotos} photos allowed`)
      return
    }

    const updatedFiles = [...selectedFiles, ...newFiles]
    setSelectedFiles(updatedFiles)
    onPhotosSelected(updatedFiles)

    // Create previews for new files
    const newPreviews = newFiles.map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
    }))
    setPreviews((prev) => [...prev, ...newPreviews])
  }

  const handleRemovePhoto = (index: number) => {
    const fileToRemove = selectedFiles[index]
    URL.revokeObjectURL(previews[index].url)
    
    const updatedFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(updatedFiles)
    onPhotosSelected(updatedFiles)

    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Photos (Optional)</label>
        <p className="text-xs text-gray-400 mb-2">Maximum {maxPhotos} photos, 2MB each</p>
        
        <div className="flex items-center justify-center w-full">
          <label 
            htmlFor="photo-upload" 
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700 hover:bg-gray-600 transition-colors"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-gray-500">JPEG, PNG, or GIF</p>
            </div>
            <input 
              id="photo-upload" 
              type="file" 
              className="hidden" 
              multiple 
              accept="image/*" 
              onChange={handleFileSelect} 
              disabled={selectedFiles.length >= maxPhotos}
            />
          </label>
        </div>
      </div>

      {/* Photo Previews */}
      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {previews.map((photo, index) => (
            <div key={photo.id} className="relative group">
              <img 
                src={photo.url} 
                alt="Preview" 
                className="w-full h-24 object-cover rounded-md" 
              />
              <button
                type="button"
                onClick={() => handleRemovePhoto(index)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                disabled={selectedFiles.length <= 1}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
