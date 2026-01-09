'use client'

import { useState } from 'react'
import { submitManualPayment } from '@/app/payment/actions' 
import { Check, Loader2, Zap, Calendar, Star, FileText, Smartphone, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

const PLANS = [
  {
    id: "SINGLE_TEST",
    name: "Ikizamini 1",
    price: 200,
    features: ["Fungura ikizamini 1", "Gikore iteka ryose", "Igiciro gito"],
    icon: FileText,
    color: "bg-gray-700",
    limitText: "Ubona Ikizamini 1"
  },
  {
    id: "DAILY",
    name: "Umunsi 1",
    price: 1000,
    features: ["Amasuzuma 7 (1/3)", "Amasaha 24", "Subiramo ibyo wishe"],
    icon: Zap,
    color: "bg-blue-500",
    limitText: "Uhabwa 1/3 cy'ibizamini"
  },
  {
    id: "WEEKLY",
    name: "Icyumweru",
    price: 3000,
    features: ["Amasuzuma 10 (1/2)", "Iminsi 7", "Wigira ku makosa"],
    icon: Calendar,
    color: "bg-purple-600",
    limitText: "Uhabwa 1/2 cy'ibizamini",
    popular: true
  },
  {
    id: "MONTHLY",
    name: "Ukwezi",
    price: 6000,
    features: ["Amasuzuma YOSE (20+)", "Iminsi 30", "Support yihariye"],
    icon: Star,
    color: "bg-orange-500",
    limitText: "Uhabwa ibizamini byose"
  }
]

export function SubscriptionView() {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleManualBuy = async (plan: any) => {
    // 1. Confirm they actually paid
    if (!confirm(`Ese wamaze kwishyura ${plan.price} Frw kuri MoMo Code?`)) return

    setLoadingId(plan.id)

    // Logic for single test target (assuming Test 2 for MVP demo)
    const targetTestId = plan.id === "SINGLE_TEST" ? 2 : undefined

    // 2. Submit to Server
    await submitManualPayment(plan.price, plan.id, targetTestId)
    
    setLoadingId(null)
    alert("Murakoze! Twakiriye ubusabe bwanyu. Admin aragenzura ubwishyu nonaha, mukomeze murebe muri Dashboard.")
    router.push('/') // Send them back to grid
  }

  return (
    <div className="py-6 pb-24">
      
      {/* --- INSTRUCTIONS BOX --- */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 mb-8 text-center max-w-lg mx-auto shadow-sm">
        <div className="flex justify-center mb-3 text-yellow-600">
           <Smartphone size={32} />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">Uko wishyura (Manual):</h3>
        <div className="text-gray-700 text-sm space-y-2 mt-3">
            <p>1. Kanda <strong>*182*8*1*1910169#</strong> (Cg Wandike Code Yawe)</p>
            <p>2. Shyiramo amafaranga ahwanye na plan wahisemo.</p>
            <p>3. Garuka hano ukande buto ya <strong>"Nishyuye"</strong>.</p>
        </div>
      </div>

      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Hitamo Ifatabuguzi</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div 
            key={plan.id}
            className={`relative bg-white rounded-2xl p-5 border-2 flex flex-col transition-all ${plan.popular ? 'border-[#4B3FBE] shadow-xl scale-105 z-10' : 'border-gray-100 shadow-sm'}`}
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
              onClick={() => handleManualBuy(plan)}
              disabled={loadingId !== null}
              className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2
                ${plan.popular ? 'bg-[#4B3FBE] text-white hover:bg-[#3a309e]' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
              `}
            >
              {loadingId === plan.id ? <Loader2 className="animate-spin" size={16}/> : "Nishyuye (Confirm)"}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}