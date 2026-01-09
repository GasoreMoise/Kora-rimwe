import Link from 'next/link'
import { CheckCircle2, XCircle, Home, RefreshCcw } from 'lucide-react'

// In Next.js 15+, params and searchParams are Promises we must await
export default async function ResultPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>, 
  searchParams: Promise<{ score: string, passed: string }> 
}) {
  const { id } = await params
  const query = await searchParams
  
  const score = parseInt(query.score || "0")
  const passed = query.passed === "true"
  const testId = id

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      
      {/* Result Card */}
      <div className="bg-white max-w-sm w-full rounded-[32px] shadow-2xl overflow-hidden text-center relative border border-gray-100">
        
        {/* Header Color Block */}
        <div className={`h-48 w-full flex items-center justify-center ${passed ? 'bg-green-600' : 'bg-red-600'}`}>
          <div className="bg-white/20 p-6 rounded-full backdrop-blur-md shadow-inner">
            {passed ? (
              <CheckCircle2 className="text-white w-24 h-24" />
            ) : (
              <XCircle className="text-white w-24 h-24" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-8 py-10">
          <h1 className="text-3xl font-black text-gray-800 mb-2 tracking-tight">
            {passed ? "Wakoze Neza! 🎉" : "Gerageza Ubutaha 😔"}
          </h1>
          
          <p className="text-gray-500 mb-10 text-lg font-medium">
            {passed 
              ? "Watsinze iki kizamini." 
              : "Ntabwo wagejeje ku manota asabwa."}
          </p>

          {/* Big Score Display */}
          <div className="mb-12 relative inline-block">
            <span className={`text-8xl font-black ${passed ? 'text-green-600' : 'text-red-600'} tracking-tighter`}>
              {score}
            </span>
            <span className="text-gray-400 text-2xl font-bold absolute -right-6 bottom-3">/20</span>
          </div>

          {/* Buttons */}
          <div className="space-y-4">
            <Link 
              href={`/test/${testId}`} 
              className="block w-full py-4 rounded-2xl font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <RefreshCcw size={20} />
              Subiramo
            </Link>

            <Link 
              href="/dashboard" 
              className="block w-full py-4 rounded-2xl font-bold bg-[#4B3FBE] text-white hover:bg-[#3a309e] transition shadow-xl shadow-indigo-200 active:scale-95 flex items-center justify-center gap-2"
            >
              <Home size={20} />
              Ahabanza
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}