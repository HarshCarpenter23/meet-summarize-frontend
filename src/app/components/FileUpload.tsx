'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, FileAudio, X, Loader2, Cloud } from 'lucide-react'
import { api } from '../lib/api'
import { Meeting } from '../types'
import toast from 'react-hot-toast'

interface FileUploadProps {
  onUploadSuccess: (meeting: Meeting) => void
}

export default function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [meetingTitle, setMeetingTitle] = useState('')
  const [meetingDescription, setMeetingDescription] = useState('')

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a'],
      'video/*': ['.mp4', '.mov']
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setSelectedFile(acceptedFiles[0])
        if (!meetingTitle) {
          setMeetingTitle(acceptedFiles[0].name.replace(/\.[^/.]+$/, ''))
        }
      }
    }
  })

  const handleUpload = async () => {
    if (!selectedFile || !meetingTitle) {
      toast.error('Please select a file and enter a meeting title')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    try {
      const meetingResponse = await api.post('/meetings', {
        title: meetingTitle,
        description: meetingDescription
      })

      const meeting = meetingResponse.data

      const formData = new FormData()
      formData.append('file', selectedFile)

      await api.post(`/meetings/${meeting.id}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            setUploadProgress(progress)
          }
        }
      })

      onUploadSuccess(meeting)
      
      setSelectedFile(null)
      setMeetingTitle('')
      setMeetingDescription('')
      setUploadProgress(0)

    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="dashboard-card p-8"
      >
        <div className="space-y-6">
          {/* Upload Zone */}
          <div
            {...getRootProps()}
            className={`upload-zone p-12 text-center cursor-pointer ${
              isDragActive ? 'active' : ''
            }`}
          >
            <input {...getInputProps()} />
            
            {selectedFile ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="relative inline-block">
                  <FileAudio className="w-16 h-16 text-primary-500 mx-auto" />
                  <div className="absolute -top-2 -right-2 bg-primary-500 rounded-full p-1">
                    <Cloud className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div>
                  <p className="text-white font-medium text-lg">{selectedFile.name}</p>
                  <p className="text-dark-700 text-sm">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedFile(null)
                  }}
                  className="dashboard-button-secondary !p-2 rounded-full"
                >
                  <X size={16} />
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <Upload className="w-16 h-16 text-dark-600 mx-auto" />
                <div>
                  <p className="text-white text-lg font-medium">
                    {isDragActive ? 'Drop your file here' : 'Drag & drop your meeting file'}
                  </p>
                  <p className="text-dark-700">or click to browse</p>
                  <p className="text-dark-600 text-sm mt-2">
                    Supports MP3, WAV, M4A, MP4, MOV files
                  </p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-dark-800 text-sm font-medium mb-2">
                Meeting Title *
              </label>
              <input
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder="Enter meeting title"
                className="w-full input-field"
              />
            </div>
            
            <div>
              <label className="block text-dark-800 text-sm font-medium mb-2">
                Description (Optional)
              </label>
              <textarea
                value={meetingDescription}
                onChange={(e) => setMeetingDescription(e.target.value)}
                placeholder="Add meeting description or notes"
                rows={3}
                className="w-full input-field resize-none"
              />
            </div>
          </div>

          {/* Progress */}
          {uploading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="flex justify-between text-dark-800 text-sm">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-dark-300 rounded-full h-2 overflow-hidden">
                <motion.div
                  className="progress-bar"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>
          )}

          {/* Submit */}
          <motion.button
            onClick={handleUpload}
            disabled={!selectedFile || !meetingTitle || uploading}
            className="w-full dashboard-button disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            whileHover={{ scale: uploading ? 1 : 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {uploading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>Upload & Process</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}