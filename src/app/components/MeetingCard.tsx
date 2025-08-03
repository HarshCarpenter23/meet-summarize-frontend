'use client'
import { motion } from 'framer-motion'
import { Clock, CheckCircle, AlertCircle, Loader2, Calendar, MoreVertical } from 'lucide-react'
import { Meeting } from '../types'
import { formatDistanceToNow } from 'date-fns'

interface MeetingCardProps {
  meeting: Meeting
  onClick: () => void
  isSelected?: boolean
}

export default function MeetingCard({ meeting, onClick, isSelected }: MeetingCardProps) {
  const getStatusIcon = () => {
    switch (meeting.status) {
      case 'completed':
        return <CheckCircle className="text-primary-500" size={20} />
      case 'processing':
        return <Loader2 className="text-accent-blue animate-spin" size={20} />
      case 'failed':
        return <AlertCircle className="text-accent-red" size={20} />
      default:
        return <Clock className="text-accent-orange" size={20} />
    }
  }

  const getStatusBadge = () => {
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium status-${meeting.status}`}>
        {meeting.status.charAt(0).toUpperCase() + meeting.status.slice(1)}
      </span>
    )
  }

  return (
    <motion.div
      onClick={onClick}
      className={`dashboard-card p-6 cursor-pointer transition-all duration-300 ${
        isSelected ? 'ring-2 ring-primary-500 border-primary-500' : ''
      }`}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2">{meeting.title}</h3>
          {meeting.description && (
            <p className="text-dark-700 text-sm line-clamp-2">{meeting.description}</p>
          )}
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          {getStatusIcon()}
          <button className="dashboard-button-secondary !p-2">
            <MoreVertical size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-dark-700 text-sm">
          <Calendar size={16} />
          <span>{formatDistanceToNow(new Date(meeting.created_at), { addSuffix: true })}</span>
        </div>
        {getStatusBadge()}
      </div>
    </motion.div>
  )
}