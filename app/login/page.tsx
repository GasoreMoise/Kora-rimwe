'use client'

import { loginUser } from './actions'
import { Smartphone, ArrowRight, Loader2 } from 'lucide-react'
import { useFormStatus } from 'react-dom'

// This component handles the loading spinner automatically
function SubmitButton() {
  const { pending } = useFormStatus()
  
  return (
    <button 
      disabled={pending}
      type="submit" 
      className="w-full bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
    >
      {pending ? (
        <>
          <Loader2 className="animate-spin" />
          Tegereza...
        </>
      ) : (
        <>
          Tangira Nonaha <ArrowRight size={20} />
        </>
      )}
    </button>
  )
}

// THIS is the default export the error was looking for
export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      
      {/* Brand Logo / Text */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black text-[#4B3FBE] tracking-tight mb-2">Kora1</h1>
        <p className="text-gray-500 font-medium">Imyitozo y'ibizamini by'uruhushya</p>
      </div>

      {/* Login Card */}
      <div className="bg-white max-w-sm w-full rounded-[32px] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] p-8 border border-gray-100">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Murakaza neza!</h2>
          <p className="text-gray-400 text-sm">
            Injiza numero yawe ya telephone kugirango utangire.
          </p>
        </div>

        {/* The Form calls the Server Action */}
        <form action={loginUser} className="space-y-6">
          
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-bold text-gray-700 ml-1">
              Numero ya Telephone
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <Smartphone size={20} />
              </div>
              <input 
                name="phone"
                type="tel" 
                placeholder="078..." 
                required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-800 outline-none focus:border-[#4B3FBE] focus:ring-4 focus:ring-[#4B3FBE]/10 transition-all placeholder:text-gray-300"
              />
            </div>
          </div>

          <SubmitButton />
          
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            By clicking start, you agree to our Terms & Conditions.
          </p>
        </div>

      </div>
    </div>
  )
}