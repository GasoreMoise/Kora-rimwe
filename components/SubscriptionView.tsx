'use client'

import { useState, useEffect } from 'react'
import { initiatePayment, verifyPaymentStatus } from '@/app/payment/actions'
import { Check, Loader2, Zap, Calendar, Star, FileText, Smartphone } from 'lucide-react'
import { useRouter } from 'next/navigation'

const PLANS = [
  {
    id: "SINGLE_TEST",
    name: "Ikizamini 1",
    price: 200,
    features: ["Fungura ikizamini 1", "Gikore iteka ryose", "Igiciro gito"],
    icon: FileText,
    color: "bg-gray-700",
    limitText: "Unlock 1 Exam"
  },
  {
    id: "DAILY",
    name: "Umunsi 1",
    price: 1000,
    features: ["Amasuzuma 7 (1/3)", "Amasaha 24", "Subiramo ibyo wishe"],
    icon: Zap,
    color: "bg-blue-500",
    limitText: "Access 7 Exams"
  },
  {
    id: "WEEKLY",
    name: "Icyumweru",
    price: 3000,
    features: ["Amasuzuma 10 (1/2)", "Iminsi 7", "Wigira ku makosa"],
    icon: Calendar,
    color: "bg-purple-600",
    limitText: "Access 10 Exams",
    popular: true
  },
  {
    id: "MONTHLY",
    name: "Ukwezi",
    price: 6000,
    features: ["Amasuzuma YOSE (20+)", "Iminsi 30", "Support yihariye"],
    icon: Star,
    color: "bg-orange-500",
    limitText: "All Exams Access"
  }
]

export function SubscriptionView() {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)

  // Polling Effect: If we have a payment ID, verify it every 3 seconds
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (paymentId) {
      interval = setInterval(async () => {
        const res = await verifyPaymentStatus(paymentId)
        if (res.status === "SUCCESS") {
          alert("Murakoze! Kwishura byagenze neza.")
          setPaymentId(null)
          router.refresh() // Reload page to update locks
          router.push('/') // Go to grid
        }
      }, 3000)
    }
    return () => clearInterval(interval)
  }, [paymentId, router])

  const handleBuy = async (plan: typeof PLANS[0]) => {
    if (!confirm(`Ese urifuza kugura ${plan.name} ku ${plan.price} Frw?`)) return

    setLoadingId(plan.id)
    
    // Logic: If buying single test, let's assume we unlock Test #2 for this demo
    // In real app, user clicks specific lock. For MVP, we unlock #2 (or next available).
    const targetTestId = plan.id === "SINGLE_TEST" ? 2 : undefined

    const res = await initiatePayment(plan.price, plan.id, targetTestId)
    setLoadingId(null)

    if (res?.error) {
      alert(res.error)
    } else if (res?.success) {
      setPaymentId(res.paymentId) // Starts the polling
    }
  }

  // --- VIEW WHEN WAITING FOR PAYMENT ---
  if (paymentId) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-3xl border border-gray-100 shadow-xl">
        <div className="bg-yellow-100 p-4 rounded-full mb-4 animate-pulse">
          <Smartphone className="text-yellow-600" size={48} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Reba kuri Telephone yawe</h2>
        <p className="text-gray-500 max-w-xs mx-auto mb-8">
          Woherejwe ubutumwa bwo kwemeza kwishyura. Shyiramo PIN yawe ya Mobile Money.
        </p>
        
        <div className="flex items-center gap-2 text-sm text-[#4B3FBE] font-bold">
           <Loader2 className="animate-spin" />
           Tugutegereje...
        </div>

        <button 
           onClick={() => setPaymentId(null)} 
           className="mt-8 text-gray-400 text-sm hover:text-red-500 underline"
        >
          Hagarika (Cancel)
        </button>
      </div>
    )
  }

  // --- NORMAL VIEW ---
  return (
    <div className="py-6 pb-24">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Hitamo Ifatabuguzi</h2>
        <p className="text-gray-500 text-sm mt-2">Kora imyitozo utikanga.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div 
            key={plan.id}
            className={`relative bg-white rounded-2xl p-5 border-2 transition-all flex flex-col ${plan.popular ? 'border-[#4B3FBE] shadow-xl scale-105 z-10' : 'border-gray-100 shadow-sm hover:border-gray-200'}`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#4B3FBE] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Irikunzwe
              </div>
            )}

            <div className={`w-10 h-10 ${plan.color} bg-opacity-10 rounded-xl flex items-center justify-center mb-3 text-white`}>
              <plan.icon className={`${plan.color.replace('bg-', 'text-')}`} size={20} />
            </div>

            <h3 className="text-base font-bold text-gray-800">{plan.name}</h3>
            <div className="mt-1 mb-4">
              <span className="text-2xl font-black text-gray-900">{plan.price.toLocaleString()}</span>
              <span className="text-gray-400 text-xs font-bold"> Frw</span>
            </div>
            
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-2">
                {plan.limitText}
            </div>

            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-600 font-medium">
                  <Check size={14} className="text-green-500 shrink-0 mt-0.5" />
                  {feat}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleBuy(plan)}
              disabled={loadingId !== null}
              className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2
                ${plan.popular ? 'bg-[#4B3FBE] text-white hover:bg-[#3a309e]' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
              `}
            >
              {loadingId === plan.id ? <Loader2 className="animate-spin" size={16}/> : "Gura Nonaha"}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}