'use client'

import { useState } from 'react'
import { Lock, X, CreditCard, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export function LockedCard({ label }: { label: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* 1. THE TRIGGER (The Locked Card) */}
      <button
        onClick={() => setIsOpen(true)}
        className="group w-full aspect-square bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center relative opacity-70 hover:opacity-100 hover:shadow-md hover:border-[#4B3FBE]/30 transition-all duration-300"
      >
         <span className="font-bold text-gray-400 text-2xl tracking-tighter group-hover:text-[#4B3FBE] transition-colors">{label}</span>
         <Lock size={20} className="text-gray-400 mt-2 group-hover:text-[#4B3FBE] transition-colors" />
         
         {/* Small 'Locked' Label on Hover */}
         <div className="absolute bottom-3 opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 bg-gray-100 rounded-full">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Rirafunze</span>
         </div>
      </button>

      {/* 2. THE MODAL OVERLAY */}
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          
          {/* Modal Content */}
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 relative">
             
             {/* Close X Button */}
             <button
               onClick={() => setIsOpen(false)}
               className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"
             >
               <X size={20} />
             </button>

             <div className="p-8 flex flex-col items-center text-center">
                {/* Icon */}
                <div className="w-20 h-20 bg-[#4B3FBE]/10 rounded-full flex items-center justify-center mb-6 text-[#4B3FBE] shadow-inner">
                  <Lock size={36} />
                </div>

                {/* Text */}
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Iri suzuma rirafunze</h2>
                <p className="text-gray-500 mb-8 leading-relaxed font-medium">
                  Ukeneye ifatabuguzi kugirango ukore iri suzuma. <br/>
                  Gura ifatabuguzi ubashe gukora amasuzuma yose uko ari 20.
                </p>

                {/* Actions */}
                <div className="w-full gap-3 flex flex-col">
                   <Link
                     href="/dashboard?view=plans"
                     onClick={() => setIsOpen(false)} // Close modal when navigating
                     className="w-full bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200 hover:scale-[1.02] active:scale-[0.98]"
                   >
                     <CreditCard size={20} />
                     Gura Ifatabuguzi
                     <ChevronRight size={18} className="opacity-60" />
                   </Link>
                   
                   <button
                     onClick={() => setIsOpen(false)}
                     className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold py-4 rounded-xl transition-colors"
                   >
                     Funga
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </>
  )
}