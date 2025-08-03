// types.ts
export interface Meeting {
  id: number
  title: string
  description?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  created_at: string
}

export interface MeetingStatus {
  meeting_id: number
  status: string
  has_transcription: boolean
  has_summary: boolean
  transcription_tokens: number
  chunks_processed: number
  processing_duration: number
  files_uploaded: number
  file_info: Array<{
    name: string
    size: number
    type: string
  }>
}

export interface Summary {
  id: number
  meeting_id: number
  summary_content: string
  key_points: string[]
  action_items: Array<{
    task: string
    assignee?: string
    deadline?: string
  }>
  decisions_made: string[]
  next_steps: string[]
  participants: string[]
  main_topics: string[]
  llm_model: string
  processing_duration_seconds: number
  chunks_processed: number
  total_tokens: number
  created_at: string
}