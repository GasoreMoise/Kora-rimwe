'use client'

import { useState, Suspense } from 'react'
import { verifyResetOtp } from '../actions'
import { useSearchParams } from 'next/navigation'

// 1. Rename the main logic to "VerifyOtpContent"
function VerifyOtpContent() {
  const searchParams = useSearchParams()
  const phone = searchParams.get('phone') || ""
  const [code, setCode] = useState("")
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const res = await verifyResetOtp(phone, code)
    if (res?.error) setError(res.error)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-bold mb-4 font-serif text-black">Shyiramo Kode</h1>
      <p className="text-lg mb-8 text-black">Twakoherereje kode kuri <b>{phone}</b></p>

      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-8 flex flex-col items-center">
        <input 
          type="text" 
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="XXXXX"
          maxLength={5}
          className="w-full bg-[#E5E5E5] text-center text-gray-800 font-bold text-2xl py-4 rounded-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-[#4B3FBE]"
        />
        
        {error && <p className="text-red-500 font-bold">{error}</p>}

        <button type="submit" className="bg-[#4B3FBE] text-white font-bold py-4 px-12 rounded-sm text-lg min-w-[200px]">
          Komeza
        </button>
      </form>
    </div>
  )
}

// 2. Export the Page wrapped in Suspense
export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <VerifyOtpContent />
    </Suspense>
  )
}