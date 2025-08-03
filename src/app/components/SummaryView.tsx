'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Users, 
  CheckSquare, 
  ArrowRight, 
  Brain, 
  Clock, 
  Hash,
  Download,
  Share2,
  Copy,
  Star,
  Target
} from 'lucide-react'
import { Meeting, Summary } from '../types'
import { api } from '../lib/api'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

interface SummaryViewProps {
  meeting: Meeting
}

export default function SummaryView({ meeting }: SummaryViewProps) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSummary()
  }, [meeting.id])

  const loadSummary = async () => {
    try {
      const response = await api.get(`/meetings/${meeting.id}/summary`)
      setSummary(response.data)
    } catch (error) {
      console.error('Failed to load summary:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-dark-700">Loading summary...</div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="text-center text-dark-700">
        <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>Summary not available</p>
      </div>
    )
  }

  const summaryCards = [
    {
      title: 'Participants',
      icon: Users,
      items: summary.participants,
      color: 'accent-blue',
      bgColor: 'bg-accent-blue/10'
    },
    {
      title: 'Main Topics',
      icon: Hash,
      items: summary.main_topics,
      color: 'accent-purple',
      bgColor: 'bg-accent-purple/10'
    },
    {
      title: 'Key Points',
      icon: Star,
      items: summary.key_points,
      color: 'accent-orange',
      bgColor: 'bg-accent-orange/10'
    },
    {
      title: 'Decisions Made',
      icon: Target,
      items: summary.decisions_made,
      color: 'primary-500',
      bgColor: 'bg-primary-500/10'
    },
    {
      title: 'Next Steps',
      icon: ArrowRight,
      items: summary.next_steps,
      color: 'accent-pink',
      bgColor: 'bg-accent-pink/10'
    }
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="dashboard-card p-6"
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{meeting.title}</h2>
            {meeting.description && (
              <p className="text-dark-700">{meeting.description}</p>
            )}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => copyToClipboard(summary.summary_content)}
              className="dashboard-button-secondary flex items-center space-x-2"
            >
              <Copy size={16} />
              <span>Copy</span>
            </button>
            <button className="dashboard-button-secondary flex items-center space-x-2">
              <Share2 size={16} />
              <span>Share</span>
            </button>
            <button className="dashboard-button flex items-center space-x-2">
              <Download size={16} />
              <span>Export</span>
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-dark-700 text-sm">
          <div className="flex items-center space-x-2">
            <Clock size={16} />
            <span>{formatDistanceToNow(new Date(summary.created_at), { addSuffix: true })}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Brain size={16} />
            <span>{summary.chunks_processed} chunks processed</span>
          </div>
          <div className="flex items-center space-x-2">
            <Hash size={16} />
            <span>{summary.total_tokens.toLocaleString()} tokens</span>
          </div>
        </div>
      </motion.div>

      {/* Main Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="dashboard-card p-8"
      >
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
          <FileText size={24} className="text-primary-500" />
          <span>Meeting Summary</span>
        </h3>
        <div className="prose prose-invert max-w-none">
          <p className="text-dark-800 leading-relaxed text-lg whitespace-pre-line">
            {summary.summary_content}
          </p>
        </div>
      </motion.div>

      {/* Action Items */}
      {summary.action_items && summary.action_items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="dashboard-card p-6"
        >
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
            <CheckSquare size={24} className="text-primary-500" />
            <span>Action Items</span>
          </h3>
          <div className="space-y-3">
            {summary.action_items.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-start space-x-3 p-4 rounded-xl bg-dark-300 hover:bg-dark-400 transition-colors"
              >
                <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-white font-medium">{item.task}</p>
                  <div className="flex items-center space-x-4 mt-1 text-dark-700 text-sm">
                    {item.assignee && <span>Assigned to: {item.assignee}</span>}
                    {item.deadline && <span>Due: {item.deadline}</span>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {summaryCards.map((card, index) => {
          const Icon = card.icon
          if (!card.items || card.items.length === 0) return null

          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className={`dashboard-card p-6 ${card.bgColor}`}
            >
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <Icon size={20} className={`text-${card.color}`} />
                <span>{card.title}</span>
              </h4>
              <div className="space-y-2">
                {card.items.slice(0, 5).map((item, itemIndex) => (
                  <motion.div
                    key={itemIndex}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * itemIndex }}
                    className="text-dark-800 text-sm p-3 rounded-lg bg-dark-200 hover:bg-dark-300 transition-colors"
                  >
                    {item}
                  </motion.div>
                ))}
                {card.items.length > 5 && (
                  <div className="text-dark-700 text-xs text-center pt-2">
                    +{card.items.length - 5} more
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}