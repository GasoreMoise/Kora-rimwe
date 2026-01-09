'use client'

import { submitTest } from '@/app/test/actions'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Clock, Flag, XCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Option {
  id: number
  text: string
  imageUrl: string | null
  isCorrect: boolean
}

interface Question {
  id: number
  text: string
  imageUrl: string | null
  options: Option[]
}

// --- Helper to clean text (removes "a)", "b." etc) ---
const cleanOptionText = (text: string) => {
  return text.replace(/^[\(]?[a-dA-D0-9]+[\)\.]\s*/, '');
}

export function TestInterface({ testId, questions }: { testId: number, questions: Question[] }) {
  const router = useRouter()
  
  // --- STATE ---
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({}) 
  const [timeLeft, setTimeLeft] = useState(20 * 60) // 20 minutes
  const [isSubmitting, setIsSubmitting] = useState(false) // <--- NEW: Lock UI during submit

  const currentQuestion = questions[currentIndex]
  const totalQuestions = questions.length
  
  const progressPercent = ((Object.keys(answers).length) / totalQuestions) * 100

  // Scroll to top when question changes
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentIndex])

  // --- SUBMIT FUNCTION ---
  // Accepts 'autoSubmit' to skip confirmation dialog when time runs out
  const handleFinish = async (autoSubmit = false) => {
    if (isSubmitting) return

    if (!autoSubmit) {
       // Manual click: Ask for confirmation
       if (!confirm("Ese wifuza gusoza ikizamini?")) return
    }

    setIsSubmitting(true) // Lock the UI
    await submitTest(testId, answers)
  }

  // --- TIMER LOGIC (FIXED) ---
  useEffect(() => {
    // Stop timer if we are already submitting
    if (isSubmitting) return

    // If time is up, trigger AUTO SUBMIT immediately
    if (timeLeft <= 0) {
        handleFinish(true) 
        return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, isSubmitting])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  // --- INTERACTION ---
  const handleOptionSelect = (optionId: number) => {
    if (isSubmitting) return // Block interaction if submitting
    if (answers[currentQuestion.id]) return 
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionId }))
  }

  const getOptionStyles = (option: Option) => {
    const selectedOptionId = answers[currentQuestion.id]
    const hasAnswered = selectedOptionId !== undefined

    // 1. Submitting / Time Up (Disable everything visually)
    if (isSubmitting) {
        if (selectedOptionId === option.id) return "bg-gray-200 border-gray-400 text-gray-600 cursor-not-allowed"
        return "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed opacity-50"
    }

    // 2. Default (Not answered yet)
    if (!hasAnswered) {
      return "bg-white border-gray-200 text-gray-800 hover:border-[#4B3FBE] hover:shadow-md cursor-pointer shadow-sm"
    }
    // 3. Correct (Visual feedback during test - Optional, usually hidden in real exams)
    if (option.isCorrect) {
      return "bg-green-50 border-green-500 text-green-900 ring-1 ring-green-500 shadow-md"
    }
    // 4. Wrong
    if (selectedOptionId === option.id && !option.isCorrect) {
      return "bg-red-50 border-red-500 text-red-900 ring-1 ring-red-500 shadow-md"
    }
    // 5. Disabled (Other options after answering)
    return "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed opacity-70"
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans">
      
      {/* --- HEADER (Sticky) --- */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        
        {/* Top Bar Info */}
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-[#4B3FBE] text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shadow-sm">
              {testId}
            </div>
            <h1 className="text-xs md:text-sm font-bold text-gray-900 uppercase tracking-wide">
              Test {testId.toString().padStart(3, '0')}
            </h1>
          </div>
          
          {/* TIMER DISPLAY */}
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full font-mono text-sm font-bold border transition-colors 
            ${timeLeft <= 0 ? 'bg-red-600 text-white border-red-600' : 
              timeLeft < 60 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
            <Clock size={14} />
            {timeLeft <= 0 ? "00:00" : formatTime(timeLeft)}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1 bg-gray-100">
            <div 
                className="h-full bg-[#4B3FBE] transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
            ></div>
        </div>

        {/* --- NAVIGATOR GRID --- */}
        <div className="border-b border-gray-100 bg-white py-3">
          <div className="max-w-3xl mx-auto px-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined
                const isActive = idx === currentIndex

                return (
                  <button
                    key={q.id}
                    disabled={isSubmitting} // Disable navigation during submit
                    onClick={() => setCurrentIndex(idx)}
                    className={`
                      w-8 h-8 rounded-lg text-xs font-bold transition-all border flex items-center justify-center relative
                      ${isActive 
                        ? 'border-[#4B3FBE] bg-[#4B3FBE] text-white shadow-md scale-110 z-10' 
                        : (isAnswered ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300 hover:bg-gray-50')}
                      ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-6 pb-32">
        
        <div className="text-center mb-6">
           <span className="text-xs font-bold text-gray-400 uppercase tracking-widest border border-gray-200 px-3 py-1 rounded-full bg-white">
             Question {currentIndex + 1} / {totalQuestions}
           </span>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-3xl shadow-[0_4px_20px_-5px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden p-6 md:p-8">
            
            <h2 className="text-lg md:text-2xl font-bold text-gray-900 leading-snug mb-8">
              {currentQuestion.text}
            </h2>

            {currentQuestion.imageUrl && (
              <div className="mb-8 rounded-xl overflow-hidden border-2 border-gray-100 bg-gray-50 p-4 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={currentQuestion.imageUrl} 
                  alt="Question Diagram" 
                  className="max-h-[300px] w-auto object-contain mix-blend-multiply"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt, optIdx) => {
                 const isSelected = answers[currentQuestion.id] === opt.id
                 const style = getOptionStyles(opt)
                 const letter = String.fromCharCode(65 + optIdx)
                 const cleanedText = opt.text ? cleanOptionText(opt.text) : ""

                 return (
                  <button 
                    key={opt.id}
                    disabled={isSubmitting} // Disable clicking options during submit
                    onClick={() => handleOptionSelect(opt.id)}
                    className={`
                      relative p-4 rounded-xl border-2 text-left transition-all duration-150 flex items-start md:items-center gap-4 group w-full outline-none
                      ${!isSubmitting && 'active:scale-[0.98]'}
                      ${style}
                    `}
                  >
                    {/* Circle Letter */}
                    <div className={`
                      w-9 h-9 rounded-full flex items-center justify-center text-sm font-black border-2 shrink-0 transition-all
                      ${(answers[currentQuestion.id] && (isSelected || opt.isCorrect)) 
                        ? (opt.isCorrect ? 'bg-green-200 border-green-500 text-green-800' : 'bg-red-200 border-red-500 text-red-800')
                        : 'bg-gray-100 border-gray-300 text-gray-500 group-hover:border-[#4B3FBE] group-hover:text-[#4B3FBE]'}
                    `}>
                      {answers[currentQuestion.id] && opt.isCorrect ? <CheckCircle2 size={18} strokeWidth={3} /> : 
                       (answers[currentQuestion.id] && isSelected ? <XCircle size={18} strokeWidth={3} /> : 
                       letter)} 
                    </div>

                    <div className="flex-1">
                      {cleanedText && <span className="text-base md:text-lg font-semibold block leading-snug">{cleanedText}</span>}
                      {opt.imageUrl && (
                        <div className="mt-3 inline-block">
                           {/* eslint-disable-next-line @next/next/no-img-element */}
                           <img src={opt.imageUrl} alt={`Option ${letter}`} className="h-24 w-auto object-contain border-2 border-gray-200 rounded-lg bg-white p-1" />
                        </div>
                      )}
                    </div>
                  </button>
                 )
              })}
            </div>
        </div>
      </main>

      {/* --- STANDALONE FLOATING BUTTONS --- */}
      <div className="fixed bottom-6 left-0 right-0 px-6 max-w-4xl mx-auto flex justify-between items-end pointer-events-none z-50">
          
          <button 
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0 || isSubmitting}
            className="pointer-events-auto shadow-xl bg-white text-gray-700 px-6 py-3 rounded-full font-bold text-sm border border-gray-200 flex items-center gap-8 hover:bg-gray-50 hover:scale-105 active:scale-95 disabled:opacity-0 transition-all"
          >
            <ChevronLeft size={18} />
            Inyuma
          </button>

          {currentIndex === totalQuestions - 1 ? (
             <button 
               className={`pointer-events-auto shadow-xl shadow-green-200 bg-green-600 text-white px-8 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-all 
                  ${isSubmitting ? 'opacity-80 cursor-wait' : 'hover:bg-green-700 hover:scale-105 active:scale-95'}`}
               onClick={() => handleFinish(false)} // False = manual click, ask for confirm
               disabled={isSubmitting}
             >
               {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Flag size={18} />}
               {isSubmitting ? 'Biratunganywa...' : 'Gusoza'}
             </button>
          ) : (
            <button 
              onClick={() => setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
              disabled={isSubmitting}
              className="pointer-events-auto shadow-xl shadow-indigo-200 bg-[#4B3FBE] text-white px-8 py-3 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-[#3a309e] hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
            >
              Komeza
              <ChevronRight size={18} />
            </button>
          )}
      </div>

    </div>
  )
}