'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { requestResetOtp } from './actions'
import { useState } from 'react'

export default function ForgotPinPage() {
  const [error, setError] = useState("")

  async function handleSubmit(formData: FormData) {
    setError("")
    const res = await requestResetOtp(formData)
    if (res?.error) {
      setError(res.error)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative">
      
      <Link href="/login" className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors">
        {/* Force Icon to be Black */}
        <X size={32} className="text-black" />
      </Link>

      <div className="max-w-md w-full text-center mt-10">
        {/* 1. Force Heading to Black */}
        <h1 className="text-3xl font-bold mb-8 font-serif text-black">
          Hindura ijambo banga
        </h1>

        {/* 2. Force Paragraph to Black/Dark Gray */}
        <p className="text-xl font-medium leading-relaxed mb-12 text-black">
          Injizamo nimero ya telephone yawe, urabona ubutumwa bugufi burimo kode igufasha guhindura ijambo banga.
        </p>

        {error && (
            <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-md font-bold text-sm">
                {error}
            </div>
        )}

        <form action={handleSubmit} className="space-y-8 flex flex-col items-center">
          {/* 3. Force Input Text to Dark Gray */}
          <input 
            name="phone"
            type="tel"
            placeholder="07xx xxx xxx"
            className="w-full bg-[#E5E5E5] placeholder-gray-500 text-center text-gray-900 font-bold text-lg py-4 px-4 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#4B3FBE]"
            required
          />

          <button 
            type="submit"
            className="bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 px-16 rounded-sm text-lg transition-colors min-w-[200px]"
          >
            Emeza
          </button>
        </form>
      </div>
    </div>
  )
}