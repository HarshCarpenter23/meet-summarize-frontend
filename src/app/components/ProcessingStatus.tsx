'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, CheckCircle, AlertCircle, Clock, Zap, Brain, FileText, Activity } from 'lucide-react'
import { Meeting, MeetingStatus } from '../types'
import { api } from '../lib/api'

interface ProcessingStatusProps {
  meeting: Meeting
  onUpdate: () => void
}

export default function ProcessingStatus({ meeting, onUpdate }: ProcessingStatusProps) {
  const [status, setStatus] = useState<MeetingStatus | null>(null)
  const [progress, setProgress] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Only poll if meeting is not completed or failed
    if (meeting.status === 'completed' || meeting.status === 'failed') {
      return
    }

    const pollStatus = async () => {
      try {
        const response = await api.get(`/meetings/${meeting.id}/status`)
        const newStatus = response.data
        setStatus(newStatus)
        
        // Update progress based on status
        if (newStatus.status === 'processing') {
          setProgress(prev => {
            if (newStatus.has_transcription && !newStatus.has_summary) {
              return Math.min(prev + Math.random() * 5, 75) // Transcription done, working on summary
            } else if (!newStatus.has_transcription) {
              return Math.min(prev + Math.random() * 5, 50) // Still transcribing
            }
            return prev
          })
        } else if (newStatus.status === 'completed') {
          setProgress(100)
          // Call onUpdate to refresh the meetings list
          onUpdate()
          // Stop polling
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
        } else if (newStatus.status === 'failed') {
          // Stop polling on failure
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
        }
      } catch (error) {
        console.error('Failed to fetch status:', error)
        // Stop polling on persistent errors
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      }
    }

    // Initial call
    pollStatus()

    // Set up polling interval
    intervalRef.current = setInterval(pollStatus, 3000) // Poll every 3 seconds

    // Cleanup function
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [meeting.id, meeting.status, onUpdate])

  // Don't render if meeting is completed or failed
  if (!status || status.status === 'completed' || status.status === 'failed') {
    return null
  }

  const processingSteps = [
    { key: 'upload', label: 'File Upload', icon: Clock, completed: true },
    { key: 'transcribe', label: 'Transcription', icon: Zap, completed: status.has_transcription },
    { key: 'summarize', label: 'AI Summary', icon: Brain, completed: status.has_summary },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="dashboard-card p-6 mb-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
          <Activity className="animate-pulse text-primary-500" size={24} />
          <span>Processing Meeting</span>
        </h3>
        <div className="text-dark-700 text-sm">
          {status.chunks_processed > 0 && (
            <span>{status.chunks_processed} chunks processed</span>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-dark-800 text-sm mb-2">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-dark-300 rounded-full h-3 overflow-hidden">
          <motion.div
            className="progress-bar"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Processing Steps */}
      <div className="space-y-4">
        {processingSteps.map((step, index) => {
          const Icon = step.icon
          const isActive = index === processingSteps.findIndex(s => !s.completed)
          
          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center space-x-4"
            >
              <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                step.completed 
                  ? 'bg-primary-500 shadow-glow-green' 
                  : isActive 
                    ? 'bg-accent-blue shadow-glow-blue' 
                    : 'bg-dark-300'
              }`}>
                <AnimatePresence mode="wait">
                  {step.completed ? (
                    <motion.div
                      key="completed"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <CheckCircle className="text-white" size={20} />
                    </motion.div>
                  ) : isActive ? (
                    <motion.div
                      key="active"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <Loader2 className="text-white animate-spin" size={20} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="pending"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <Icon className="text-dark-600" size={20} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="flex-1">
                <div className={`font-medium transition-colors ${
                  step.completed ? 'text-white' : isActive ? 'text-dark-800' : 'text-dark-600'
                }`}>
                  {step.label}
                </div>
                {step.key === 'transcribe' && status.transcription_tokens > 0 && (
                  <div className="text-dark-700 text-sm">
                    {status.transcription_tokens.toLocaleString()} tokens processed
                  </div>
                )}
              </div>

              {/* Progress indicator */}
              {isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center space-x-1"
                >
                  <div className="w-2 h-2 bg-accent-blue rounded-full animate-pulse" />
                  <div className="w-2 h-2 bg-accent-blue rounded-full animate-pulse delay-75" />
                  <div className="w-2 h-2 bg-accent-blue rounded-full animate-pulse delay-150" />
                </motion.div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* File Info */}
      {status.file_info && status.file_info.length > 0 && (
        <div className="mt-6 pt-6 border-t border-dark-300">
          <h4 className="text-dark-800 font-medium mb-2 flex items-center space-x-2">
            <FileText size={16} />
            <span>File Information</span>
          </h4>
          {status.file_info.map((file, index) => (
            <div key={index} className="text-dark-700 text-sm flex justify-between">
              <span className="font-medium">{file.name}</span>
              <span>({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}