'use client'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  Upload, 
  FileText, 
  Settings, 
  User, 
  HelpCircle,
  LogOut,
  Zap,
  Activity
} from 'lucide-react'

interface SidebarProps {
  currentView: string
  onViewChange: (view: 'overview' | 'upload' | 'meetings' | 'summary') => void
}

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'meetings', label: 'Meetings', icon: FileText },
  ]

  const bottomItems = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help', icon: HelpCircle },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ]

  return (
    <div className="sidebar w-64 h-full flex flex-col">
      {/* Logo/Header */}
      <div className="p-6 border-b border-dark-300">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">MeetingAI</h2>
            <p className="text-dark-700 text-sm">Smart Summarizer</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id
            
            return (
              <motion.button
                key={item.id}
                onClick={() => onViewChange(item.id as any)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary-500 text-white shadow-glow-green' 
                    : 'text-dark-700 hover:text-white hover:bg-dark-300'
                }`}
                whileHover={{ x: isActive ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </motion.button>
            )
          })}
        </div>

        {/* Stats Section */}
        <div className="mt-8">
          <h3 className="text-dark-700 text-sm font-medium mb-4 px-4">STATISTICS</h3>
          <div className="space-y-3">
            <div className="bg-dark-300 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-dark-700 text-sm">This Month</span>
                <Activity size={16} className="text-primary-500" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">24</div>
              <div className="text-primary-500 text-sm">+18% from last month</div>
            </div>
            
            <div className="bg-dark-300 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-dark-700 text-sm">Processing Time</span>
                <Zap size={16} className="text-accent-blue" />
              </div>
              <div className="text-xl font-bold text-white mb-1">2.4m</div>
              <div className="text-accent-blue text-sm">Average per meeting</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-dark-300">
        <div className="space-y-1">
          {bottomItems.map((item) => {
            const Icon = item.icon
            
            return (
              <button
                key={item.id}
                className="w-full flex items-center space-x-3 px-4 py-2 text-dark-700 hover:text-white hover:bg-dark-300 rounded-lg transition-colors"
              >
                <Icon size={18} />
                <span className="text-sm">{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* User Profile */}
        <div className="mt-4 flex items-center space-x-3 p-3 bg-dark-300 rounded-xl">
          <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-medium truncate">John Doe</div>
            <div className="text-dark-700 text-xs truncate">john@example.com</div>
          </div>
        </div>
      </div>
    </div>
  )
}