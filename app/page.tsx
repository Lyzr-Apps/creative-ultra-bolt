'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Send, Loader2 } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  metadata?: {
    confidence?: number
    topics_covered?: string[]
    processing_time?: string
  }
}

const AGENT_ID = '690c5ffd069f0575e5130f6b'

const SUGGESTED_QUERIES = [
  'What are his main technical skills?',
  'Tell me about his recent projects',
  'What programming languages does he know?',
  'Show me his work experience',
  'Does he have experience with React?'
]

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [hasAskedWelcome, setHasAskedWelcome] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Initialize with welcome message
  useEffect(() => {
    if (!hasAskedWelcome) {
      const welcomeMessage: Message = {
        id: 'welcome-' + Date.now(),
        type: 'agent',
        content:
          "Hi! I'm Shreyas's portfolio assistant. Ask me anything about his experience, skills, projects, or background. I'm here to help!",
        timestamp: new Date(),
        metadata: {
          topics_covered: ['welcome'],
        },
      }
      setMessages([welcomeMessage])
      setHasAskedWelcome(true)
    }
  }, [hasAskedWelcome])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    // Add user message
    const userMessage: Message = {
      id: 'user-' + Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: AGENT_ID,
        }),
      })

      const data = await response.json()

      // Extract response with fallbacks
      let agentResponse = ''
      let confidence = 0
      let topicsCovered: string[] = []
      let processingTime = ''

      if (data.success && data.response) {
        // Handle both string and object responses
        if (typeof data.response === 'string') {
          agentResponse = data.response
        } else if (typeof data.response === 'object') {
          agentResponse =
            data.response.response ||
            data.response.answer ||
            data.response.result ||
            JSON.stringify(data.response)

          // Extract metadata if available
          confidence = data.response.confidence ?? 0
          topicsCovered = data.response.topics_covered ?? []
          processingTime = data.response.metadata?.processing_time ?? ''
        }
      } else if (data.raw_response) {
        agentResponse = data.raw_response
      }

      // Fallback if no response found
      if (!agentResponse) {
        agentResponse =
          "I couldn't process that request. Could you please rephrase your question?"
      }

      const agentMessage: Message = {
        id: 'agent-' + Date.now(),
        type: 'agent',
        content: agentResponse,
        timestamp: new Date(),
        metadata: {
          confidence,
          topics_covered: topicsCovered,
          processing_time: processingTime,
        },
      }

      setMessages((prev) => [...prev, agentMessage])
    } catch (error) {
      console.error('Error calling agent:', error)
      const errorMessage: Message = {
        id: 'error-' + Date.now(),
        type: 'agent',
        content:
          "I encountered an error processing your request. Please try again or rephrase your question.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestedQuery = (query: string) => {
    setInputValue(query)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl h-[90vh] flex flex-col shadow-2xl border-0">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg">
          <h1 className="text-2xl font-bold">Shreyas Kapale's Portfolio Assistant</h1>
          <p className="text-blue-100 text-sm mt-1">Ask me anything about his experience, skills, and projects</p>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <p className="text-gray-400 text-lg">Loading...</p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-gray-100 text-gray-900 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                    <div className="flex items-center justify-between mt-2 gap-2">
                      <span className="text-xs opacity-70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {message.metadata?.confidence ? (
                        <span className="text-xs opacity-70">
                          Confidence: {Math.round(message.metadata.confidence * 100)}%
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Processing your question...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Suggested Queries */}
        {messages.length === 1 && !isLoading && (
          <div className="px-6 py-4 bg-slate-50 border-t border-gray-200">
            <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Suggested questions:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {SUGGESTED_QUERIES.slice(0, 4).map((query, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedQuery(query)}
                  className="text-left px-3 py-2 rounded-md bg-white text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-200 transition-colors"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              type="text"
              placeholder="Ask about Shreyas's skills, projects, experience..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isLoading}
              className="flex-1 text-sm border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
            <Button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send or click the send button
          </p>
        </div>
      </Card>
    </div>
  )
}
