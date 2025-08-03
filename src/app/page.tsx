'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  FileAudio, 
  Clock, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Plus,
  Search,
  Filter,
  MoreVertical,
  TrendingUp,
  Activity,
  Zap,
  RefreshCw,
  Loader2
} from 'lucide-react'
import FileUpload from './components/FileUpload'
import MeetingCard from './components/MeetingCard'
import ProcessingStatus from './components/ProcessingStatus'
import SummaryView from './components/SummaryView'
import Sidebar from './components/Sidebar'
import { Meeting } from './types'
import { api } from './lib/api'
import toast from 'react-hot-toast'

export default function Home() {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [view, setView] = useState<'overview' | 'upload' | 'meetings' | 'summary'>('overview')

  const loadMeetings = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true)
    setRefreshing(true)
    
    try {
      const response = await api.get('/meetings')
      const fetchedMeetings = response.data
      setMeetings(fetchedMeetings)
      
      // Update selected meeting if it exists
      if (selectedMeeting) {
        const updatedSelected = fetchedMeetings.find((m: Meeting) => m.id === selectedMeeting.id)
        if (updatedSelected) {
          setSelectedMeeting(updatedSelected)
        }
      }
    } catch (error) {
      console.error('Failed to load meetings:', error)
      toast.error('Failed to load meetings')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [selectedMeeting])

  useEffect(() => {
    loadMeetings(true)
  }, [])

  const handleUploadSuccess = (meeting: Meeting) => {
    setMeetings(prev => [meeting, ...prev])
    setSelectedMeeting(meeting)
    setView('meetings')
    toast.success('Meeting uploaded successfully!')
  }

  const handleMeetingSelect = (meeting: Meeting) => {
    setSelectedMeeting(meeting)
    if (meeting.status === 'completed') {
      setView('summary')
    } else {
      setView('meetings')
    }
  }

  const handleProcessingUpdate = useCallback(() => {
    // Reload meetings when processing status changes
    loadMeetings(false)
  }, [loadMeetings])

  const stats = [
    {
      title: 'Total Meetings',
      value: meetings.length,
      icon: FileAudio,
      color: 'accent-blue',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Completed',
      value: meetings.filter(m => m.status === 'completed').length,
      icon: CheckCircle,
      color: 'accent-green',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Processing',
      value: meetings.filter(m => m.status === 'processing').length,
      icon: Clock,
      color: 'accent-orange',
      change: '+3%',
      trend: 'up'
    },
    {
      title: 'Failed',
      value: meetings.filter(m => m.status === 'failed').length,
      icon: AlertCircle,
      color: 'accent-red',
      change: '-2%',
      trend: 'down'
    }
  ]

  const recentMeetings = meetings.slice(0, 5)

  return (
    <div className="flex h-screen bg-dark-100">
      {/* Sidebar */}
      <Sidebar currentView={view} onViewChange={setView} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-dark-200 border-b border-dark-300 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">
                {view === 'overview' && 'Overview'}
                {view === 'upload' && 'Upload Meeting'}
                {view === 'meetings' && 'Meetings'}
                {view === 'summary' && 'Meeting Summary'}
              </h1>
              <p className="text-dark-700 mt-1">
                {view === 'overview' && 'AI-powered meeting insights dashboard'}
                {view === 'upload' && 'Upload and process your meeting recordings'}
                {view === 'meetings' && 'Manage your meeting recordings'}
                {view === 'summary' && 'Detailed meeting analysis and insights'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                className="dashboard-button-secondary"
                onClick={() => loadMeetings(false)}
                disabled={refreshing}
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              </button>
              <button className="dashboard-button-secondary">
                <Search size={16} />
              </button>
              <button className="dashboard-button-secondary">
                <Filter size={16} />
              </button>
              <button 
                className="dashboard-button w-full flex items-center justify-center"
                onClick={() => setView('upload')}
              >
                <Plus size={16} className="mr-2" />
                New Meeting
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2 text-dark-700">
                <Loader2 className="animate-spin" size={20} />
                <span>Loading meetings...</span>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {view === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, index) => {
                      const Icon = stat.icon
                      return (
                        <motion.div
                          key={stat.title}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="metric-card"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-xl bg-dark-300 ${stat.color}`}>
                              <Icon size={24} />
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-white">{stat.value}</div>
                              <div className={`text-sm flex items-center ${
                                stat.trend === 'up' ? 'text-primary-500' : 'text-accent-red'
                              }`}>
                                <TrendingUp size={12} className="mr-1" />
                                {stat.change}
                              </div>
                            </div>
                          </div>
                          <div className="text-dark-700 text-sm">{stat.title}</div>
                        </motion.div>
                      )
                    })}
                  </div>

                  {/* Recent Activity */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Meetings */}
                    <div className="dashboard-card p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold text-white">Recent Meetings</h3>
                        <button 
                          className="text-primary-500 hover:text-primary-400 text-sm font-medium"
                          onClick={() => setView('meetings')}
                        >
                          View All
                        </button>
                      </div>
                      <div className="space-y-4">
                        {recentMeetings.length === 0 ? (
                          <div className="text-center py-8">
                            <FileAudio className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                            <p className="text-dark-700">No meetings yet</p>
                            <button 
                              className="text-primary-500 text-sm mt-2"
                              onClick={() => setView('upload')}
                            >
                              Upload your first meeting
                            </button>
                          </div>
                        ) : (
                          recentMeetings.map((meeting, index) => (
                            <motion.div
                              key={meeting.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="flex items-center justify-between p-3 rounded-lg bg-dark-300 hover:bg-dark-400 transition-colors cursor-pointer"
                              onClick={() => handleMeetingSelect(meeting)}
                            >
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-lg bg-dark-200 flex items-center justify-center">
                                  <FileAudio size={16} className="text-dark-700" />
                                </div>
                                <div>
                                  <div className="text-white font-medium truncate max-w-48">{meeting.title}</div>
                                  <div className="text-dark-700 text-sm">
                                    {new Date(meeting.created_at).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className={`px-2 py-1 rounded-full text-xs font-medium status-${meeting.status}`}>
                                {meeting.status}
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="dashboard-card p-6">
                      <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
                      <div className="space-y-4">
                        <button 
                          className="w-full dashboard-button flex items-center justify-center"
                          onClick={() => setView('upload')}
                        >
                          <Upload size={20} className="mr-3" />
                          Upload New Meeting
                        </button>
                        <button 
                          className="w-full dashboard-button-secondary flex items-center justify-center"
                          onClick={() => setView('meetings')}
                        >
                          <Activity size={20} className="mr-3" />
                          View All Meetings
                        </button>
                        <div className="grid grid-cols-2 gap-3 mt-6">
                          <div className="bg-dark-300 rounded-lg p-4 text-center">
                            <Zap className="w-8 h-8 text-primary-500 mx-auto mb-2" />
                            <div className="text-white font-medium">AI Processing</div>
                            <div className="text-dark-700 text-sm">Advanced NLP</div>
                          </div>
                          <div className="bg-dark-300 rounded-lg p-4 text-center">
                            <Users className="w-8 h-8 text-accent-blue mx-auto mb-2" />
                            <div className="text-white font-medium">Smart Insights</div>
                            <div className="text-dark-700 text-sm">Auto Summary</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {view === 'upload' && (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <FileUpload onUploadSuccess={handleUploadSuccess} />
                </motion.div>
              )}

              {view === 'meetings' && (
                <motion.div
                  key="meetings"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Processing Status - Only show if there's a processing meeting */}
                  {selectedMeeting && ['processing', 'pending'].includes(selectedMeeting.status) && (
                    <ProcessingStatus meeting={selectedMeeting} onUpdate={handleProcessingUpdate} />
                  )}
                  
                  <div className="grid gap-4">
                    {meetings.length === 0 ? (
                      <div className="dashboard-card p-12 text-center">
                        <FileAudio className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-white mb-2">No meetings yet</h3>
                        <p className="text-dark-700 mb-4">Upload your first meeting recording to get started</p>
                        <button 
                          className="dashboard-button"
                          onClick={() => setView('upload')}
                        >
                          Upload Meeting
                        </button>
                      </div>
                    ) : (
                      meetings.map((meeting, index) => (
                        <motion.div
                          key={meeting.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * index }}
                        >
                          <MeetingCard 
                            meeting={meeting} 
                            onClick={() => handleMeetingSelect(meeting)}
                            isSelected={selectedMeeting?.id === meeting.id}
                          />
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {view === 'summary' && selectedMeeting && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <SummaryView meeting={selectedMeeting} />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  )
}