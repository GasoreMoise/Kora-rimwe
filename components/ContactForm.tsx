'use client'

import { useState } from 'react'
import { sendContactMessage } from '@/app/contact/actions'
import { Send, CheckCircle, Loader2 } from 'lucide-react'

export function ContactForm() {
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE')
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(formData: FormData) {
    setStatus('LOADING')
    
    // Call the server action
    const result = await sendContactMessage(formData)

    if (result.success) {
      setStatus('SUCCESS')
    } else {
      setStatus('ERROR')
      setErrorMessage(result.error || 'Something went wrong')
    }
  }

  if (status === 'SUCCESS') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center animate-in fade-in h-full flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
           <CheckCircle size={32} />
        </div>
        <h3 className="text-xl font-bold text-green-800 mb-2">Ubutumwa bwoherejwe!</h3>
        <p className="text-green-600">Murakoze kutwandikira. Turabasubiza mu kanya.</p>
        <button 
          onClick={() => setStatus('IDLE')}
          className="mt-6 text-sm font-bold text-green-700 hover:underline"
        >
          Ohereza ubundi butumwa
        </button>
      </div>
    )
  }

  return (
    <form action={handleSubmit} className="space-y-4 bg-white p-6 md:p-8 rounded-2xl shadow-lg shadow-indigo-900/5 border border-gray-100 text-gray-800">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Izina ryawe</label>
          <input 
            name="name" 
            required 
            type="text" 
            placeholder="Urugero: Mugisha Jean" 
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#4B3FBE] focus:ring-2 focus:ring-[#4B3FBE]/20 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Nimero ya telephone</label>
          <input 
            name="phone" 
            type="tel" 
            placeholder="078..." 
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#4B3FBE] focus:ring-2 focus:ring-[#4B3FBE]/20 outline-none transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
        <input 
          name="email" 
          required 
          type="email" 
          placeholder="example@gmail.com" 
          className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#4B3FBE] focus:ring-2 focus:ring-[#4B3FBE]/20 outline-none transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">Ubutumwa</label>
        <textarea 
          name="message" 
          required 
          rows={4} 
          placeholder="Andika ubutumwa bwawe hano..." 
          className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#4B3FBE] focus:ring-2 focus:ring-[#4B3FBE]/20 outline-none transition-all resize-none"
        ></textarea>
      </div>

      {status === 'ERROR' && (
        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium">
          {errorMessage}
        </div>
      )}

      <button 
        type="submit" 
        disabled={status === 'LOADING'}
        className="w-full bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {status === 'LOADING' ? (
          <>
            <Loader2 size={20} className="animate-spin" /> Kohereza...
          </>
        ) : (
          <>
            <Send size={20} /> Ohereza Ubutumwa
          </>
        )}
      </button>
    </form>
  )
}