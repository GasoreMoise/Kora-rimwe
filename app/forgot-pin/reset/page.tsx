'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { updatePin } from '../actions'
import { useSearchParams } from 'next/navigation'
import { useState, Suspense } from 'react' // <--- 1. Import Suspense

// 2. Rename your main logic to "ResetPinContent"
function ResetPinContent() {
  const searchParams = useSearchParams()
  const phone = searchParams.get('phone') || ""
  const code = searchParams.get('code') || ""
  const [error, setError] = useState("")

  async function handleSubmit(formData: FormData) {
    const pin = formData.get('pin') as string
    const confirm = formData.get('confirm') as string
    const res = await updatePin(phone, code, pin, confirm)
    if (res?.error) setError(res.error)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative">
      <Link href="/login" className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full">
        <X size={32} className="text-black" />
      </Link>

      <div className="max-w-md w-full text-center mt-10">
        <h1 className="text-3xl font-bold mb-8 font-serif text-black">Hindura ijambo banga</h1>

        <p className="text-xl font-medium leading-relaxed mb-10 text-black">
           Hindura ijambo banga. Injizamo ijambo banga rishya riri hejuru y’inyuguti 6.
        </p>

        <form action={handleSubmit} className="space-y-6 flex flex-col items-center">
          <input 
            name="pin"
            type="password"
            placeholder="Ijambo banga..."
            className="w-full bg-[#E5E5E5] placeholder-gray-500 text-center text-gray-900 font-bold text-lg py-4 px-4 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#4B3FBE]"
            required
          />
          
          <input 
            name="confirm"
            type="password"
            placeholder="Emeza nanone ijambo banga..."
            className="w-full bg-[#E5E5E5] placeholder-gray-500 text-center text-gray-900 font-bold text-lg py-4 px-4 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#4B3FBE]"
            required
          />

          {error && <p className="text-red-600 font-bold">{error}</p>}

          <button 
            type="submit"
            className="bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 px-12 rounded-sm text-lg transition-colors min-w-[200px] mt-4"
          >
            Emeza
          </button>
        </form>
      </div>
    </div>
  )
}

// 3. Export the Page wrapped in Suspense
export default function ResetPinPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <ResetPinContent />
    </Suspense>
  )
}