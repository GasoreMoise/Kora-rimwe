'use client'

import Link from 'next/link' // <--- Import Link
import { useState } from 'react'
import { checkPhone, verifyOTP, createPinAndLogin, loginWithPin } from './auth-actions'
import { Smartphone, Lock, ArrowRight, Loader2, KeyRound, MessageSquare } from 'lucide-react'

export default function LoginPage() {
  const [step, setStep] = useState<"PHONE" | "OTP" | "CREATE_PIN" | "LOGIN_PIN">("PHONE")
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // 1. Handle Phone Submit
  const handlePhoneSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); setError("")
    
    const formData = new FormData(e.currentTarget)
    const res = await checkPhone(formData)
    
    setLoading(false)
    if (res?.error) {
      setError(res.error)
    } else if (res?.status === "EXISTING_USER") {
      setPhone(res.phone)
      setStep("LOGIN_PIN")
    } else if (res?.status === "NEW_USER") {
      setPhone(res.phone)
      setStep("OTP")
    }
  }

  // 2. Handle OTP Verification
  const handleVerifyOTP = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); setError("")
    const formData = new FormData(e.currentTarget)
    const code = formData.get("otp") as string

    const res = await verifyOTP(phone, code)
    setLoading(false)

    if (res?.error) setError(res.error)
    else setStep("CREATE_PIN")
  }

  // 3. Handle PIN Creation
  const handleCreatePin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); setError("")
    const formData = new FormData(e.currentTarget)
    const pin = formData.get("pin") as string
    
    // Server action will redirect if successful
    const res = await createPinAndLogin(phone, pin)
    if (res?.error) {
      setLoading(false)
      setError(res.error)
    }
  }

  // 4. Handle Login with PIN
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); setError("")
    const formData = new FormData(e.currentTarget)
    const pin = formData.get("pin") as string
    
    const res = await loginWithPin(phone, pin)
    if (res?.error) {
      setLoading(false)
      setError(res.error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="bg-white max-w-sm w-full rounded-[32px] shadow-xl p-8 border border-gray-100">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-[#4B3FBE] mb-2">Kora1</h1>
          <p className="text-gray-400 text-sm">
            {step === "PHONE" && "Injiza numero ya telephone"}
            {step === "OTP" && "Injiza kode woherejwe (Reba Terminal)"}
            {step === "CREATE_PIN" && "Shiraho PIN uzajya ukoresha"}
            {step === "LOGIN_PIN" && "Injiza PIN yawe winjire"}
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-bold text-center">
            {error}
          </div>
        )}

        {/* --- FORM 1: PHONE --- */}
        {step === "PHONE" && (
          <form onSubmit={handlePhoneSubmit} className="space-y-6">
            <div className="relative">
              <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
              <input name="phone" type="tel" placeholder="078..." required autoFocus
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-800 outline-none focus:border-[#4B3FBE] focus:ring-4 focus:ring-[#4B3FBE]/10"
              />
            </div>
            <Button loading={loading} text="Komeza" />
          </form>
        )}

        {/* --- FORM 2: OTP --- */}
        {step === "OTP" && (
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div className="relative">
              <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
              <input name="otp" type="number" placeholder="XXXXX" required autoFocus
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-800 outline-none focus:border-[#4B3FBE] focus:ring-4 focus:ring-[#4B3FBE]/10 tracking-widest"
              />
            </div>
            <Button loading={loading} text="Emeza Kode" />
          </form>
        )}

        {/* --- FORM 3: CREATE PIN --- */}
        {step === "CREATE_PIN" && (
          <form onSubmit={handleCreatePin} className="space-y-6">
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
              <input name="pin" type="password" maxLength={4} placeholder="PIN (imibare 4)" required autoFocus
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-800 outline-none focus:border-[#4B3FBE] focus:ring-4 focus:ring-[#4B3FBE]/10 tracking-widest"
              />
            </div>
            <Button loading={loading} text="Shiraho PIN Utangire" />
          </form>
        )}

        {/* --- FORM 4: LOGIN PIN --- */}
        {step === "LOGIN_PIN" && (
          <form onSubmit={handleLogin} className="space-y-6">
             {/* Show Phone Number being used */}
            <div className="text-center bg-gray-50 py-2 rounded-lg text-sm font-bold text-gray-500 mb-2">
              {phone}
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
              <input name="pin" type="password" maxLength={4} placeholder="PIN yawe" required autoFocus
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-800 outline-none focus:border-[#4B3FBE] focus:ring-4 focus:ring-[#4B3FBE]/10 tracking-widest"
              />
            </div>
            
            <Button loading={loading} text="Injira" />
            
            {/* Added: Forgot PIN & Change Number Links */}
            <div className="flex flex-col gap-2 items-center mt-4">
                <Link href="/forgot-pin" className="text-[#4B3FBE] font-bold text-sm hover:underline">
                  Wibagiwe PIN?
                </Link>
                
                <button type="button" onClick={() => setStep("PHONE")} className="text-sm text-gray-400 hover:text-[#4B3FBE] font-bold py-2">
                  Hindura Numero
                </button>
            </div>
          </form>
        )}

      </div>
      
    </div>
  )
}

function Button({ loading, text }: { loading: boolean, text: string }) {
  return (
    <button disabled={loading} type="submit" 
      className="w-full bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70"
    >
      {loading ? <Loader2 className="animate-spin" /> : <>{text} <ArrowRight size={20} /></>}
    </button>
  )
}