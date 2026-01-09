'use client'

import { submitTest } from '@/app/test/actions'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Clock, Flag, XCircle, CheckCircle2, Loader2, Home } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Image from 'next/image' // Needed for the logo in the instructions header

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

const cleanOptionText = (text: string) => {
  return text.replace(/^[\(]?[a-dA-D0-9]+[\)\.]\s*/, '');
}

export function TestInterface({ testId, questions }: { testId: number, questions: Question[] }) {
  const router = useRouter()
  
  // --- STATE ---
  const [hasStarted, setHasStarted] = useState(false) // <--- NEW: Controls the Instructions View
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({}) 
  const [timeLeft, setTimeLeft] = useState(20 * 60) 
  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentQuestion = questions[currentIndex]
  const totalQuestions = questions.length
  const progressPercent = ((Object.keys(answers).length) / totalQuestions) * 100

  // Scroll to top when question changes
  useEffect(() => {
    if (hasStarted) window.scrollTo(0, 0)
  }, [currentIndex, hasStarted])

  // --- TIMER LOGIC ---
  useEffect(() => {
    // 1. Don't run timer if test hasn't started yet
    if (!hasStarted) return
    
    // 2. Don't run if submitting
    if (isSubmitting) return

    // 3. Auto-submit if time is up
    if (timeLeft <= 0) {
        handleFinish(true) 
        return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, isSubmitting, hasStarted]) // Added hasStarted dependency

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const handleOptionSelect = (optionId: number) => {
    if (isSubmitting) return 
    if (answers[currentQuestion.id]) return 
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionId }))
  }

  const handleFinish = async (autoSubmit = false) => {
    if (isSubmitting) return
    if (!autoSubmit && !confirm("Ese wifuza gusoza ikizamini?")) return

    setIsSubmitting(true)
    await submitTest(testId, answers)
  }

  const getOptionStyles = (option: Option) => {
    const selectedOptionId = answers[currentQuestion.id]
    const hasAnswered = selectedOptionId !== undefined

    if (isSubmitting) {
        if (selectedOptionId === option.id) return "bg-gray-200 border-gray-400 text-gray-600 cursor-not-allowed"
        return "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed opacity-50"
    }
    if (!hasAnswered) return "bg-white border-gray-200 text-gray-800 hover:border-[#4B3FBE] hover:shadow-md cursor-pointer shadow-sm"
    if (option.isCorrect) return "bg-green-50 border-green-500 text-green-900 ring-1 ring-green-500 shadow-md"
    if (selectedOptionId === option.id && !option.isCorrect) return "bg-red-50 border-red-500 text-red-900 ring-1 ring-red-500 shadow-md"
    return "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed opacity-70"
  }

  // --- VIEW 1: INSTRUCTIONS (Amabwiriza) ---
  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans">
        {/* Header matching the image */}
        <header className="bg-[#4B3FBE] px-6 py-4 flex items-center gap-3 shadow-md">
           <div className="w-10 h-10 bg-white/10 rounded-md flex items-center justify-center border border-white/20">
               <Image src="/logos/Logo1.png" alt="Logo" width={24} height={24} className="object-contain" />
           </div>
           <span className="text-white font-bold text-xl tracking-wide">Kora1</span>
        </header>

        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center max-w-3xl mx-auto">
           
           {/* Title with Underline */}
           <div className="mb-12 relative inline-block">
             <h1 className="text-lg md:text-2xl font-bold text-gray-900 relative z-10">Amabwiriza</h1>
             <div className="absolute bottom-1 left-0 right-0 h-3 bg-blue-100 -z-10 rounded-sm transform -rotate-1"></div>
           </div>

           {/* Instructions List */}
           <div className="text-left space-y-6 text-lg md:text-xl font-medium text-gray-800 mb-16 max-w-2xl leading-relaxed">
             <p className="flex gap-3">
               <span className="font-bold text-[#4B3FBE]">1.</span> 
               <span>Iri suzuma rigizwe n’ibibazo myakumyabiri (20).</span>
             </p>
             <p className="flex gap-3">
               <span className="font-bold text-[#4B3FBE]">2.</span> 
               <span>Amanota yose hamwe ni 20. Buri kibazo gifite inota rimwe.</span>
             </p>
             <p className="flex gap-3">
               <span className="font-bold text-[#4B3FBE]">3.</span> 
               <span>Iri suzuma rikorwa mu minota 20 guhera igihe watangiriye.</span>
             </p>
             <p className="flex gap-3">
               <span className="font-bold text-[#4B3FBE]">4.</span> 
               <span>Gutsinda bisaba kugira nibura guhera kuri 12/20 (60%).</span>
             </p>
           </div>

           {/* Actions */}
           <div className="flex flex-col gap-4 w-full max-w-xs">
             <button 
               onClick={() => setHasStarted(true)}
               className="w-full bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 rounded-lg text-xl shadow-xl shadow-indigo-200 transition-all hover:scale-105 active:scale-95"
             >
               Tangira
             </button>
             
             {/* Ideal Addition: Go Back button in case they clicked wrong test */}
             <button 
               onClick={() => router.back()}
               className="w-full bg-white hover:bg-gray-50 text-gray-500 font-bold py-3 rounded-lg text-sm border border-gray-200 transition-colors flex items-center justify-center gap-2"
             >
               <Home size={16} /> Subira ahabanza
             </button>
           </div>

        </main>
      </div>
    )
  }

  // --- VIEW 2: ACTUAL TEST ---
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans">
      
      {/* --- HEADER (Sticky) --- */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-[#4B3FBE] text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shadow-sm">
              {testId}
            </div>
            <h1 className="text-xs md:text-sm font-bold text-gray-900 uppercase tracking-wide">
              Test {testId.toString().padStart(3, '0')}
            </h1>
          </div>
          
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full font-mono text-sm font-bold border transition-colors 
            ${timeLeft <= 0 ? 'bg-red-600 text-white border-red-600' : 
              timeLeft < 60 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
            <Clock size={14} />
            {timeLeft <= 0 ? "00:00" : formatTime(timeLeft)}
          </div>
        </div>

        <div className="w-full h-1 bg-gray-100">
            <div className="h-full bg-[#4B3FBE] transition-all duration-500 ease-out" style={{ width: `${progressPercent}%` }}></div>
        </div>

        {/* Navigator Grid */}
        <div className="border-b border-gray-100 bg-white py-3">
          <div className="max-w-3xl mx-auto px-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined
                const isActive = idx === currentIndex
                return (
                  <button
                    key={q.id}
                    disabled={isSubmitting}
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

        <div className="bg-white rounded-3xl shadow-[0_4px_20px_-5px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden p-6 md:p-8">
            <h2 className="text-lg md:text-2xl font-bold text-gray-900 leading-snug mb-8">
              {currentQuestion.text}
            </h2>

            {currentQuestion.imageUrl && (
              <div className="mb-8 rounded-xl overflow-hidden border-2 border-gray-100 bg-gray-50 p-4 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={currentQuestion.imageUrl} alt="Diagram" className="max-h-[300px] w-auto object-contain mix-blend-multiply" />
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
                    disabled={isSubmitting}
                    onClick={() => handleOptionSelect(opt.id)}
                    className={`
                      relative p-4 rounded-xl border-2 text-left transition-all duration-150 flex items-start md:items-center gap-4 group w-full outline-none
                      ${!isSubmitting && 'active:scale-[0.98]'}
                      ${style}
                    `}
                  >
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

      <div className="fixed bottom-6 left-0 right-0 px-6 max-w-4xl mx-auto flex justify-between items-end pointer-events-none z-50">
          <button 
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0 || isSubmitting}
            className="pointer-events-auto shadow-xl bg-white text-gray-700 px-6 py-3 rounded-full font-bold text-sm border border-gray-200 flex items-center gap-8 hover:bg-gray-50 hover:scale-105 active:scale-95 disabled:opacity-0 transition-all"
          >
            <ChevronLeft size={18} /> Inyuma
          </button>

          {currentIndex === totalQuestions - 1 ? (
             <button 
               className={`pointer-events-auto shadow-xl shadow-green-200 bg-green-600 text-white px-8 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-all 
                  ${isSubmitting ? 'opacity-80 cursor-wait' : 'hover:bg-green-700 hover:scale-105 active:scale-95'}`}
               onClick={() => handleFinish(false)}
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
              Komeza <ChevronRight size={18} />
            </button>
          )}
      </div>

    </div>
  )
}