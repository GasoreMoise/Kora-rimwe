import Link from 'next/link'
import Image from 'next/image'
import { logoutUser } from '../login/auth-actions'
import { User, LogOut, LayoutGrid, CreditCard, Trophy, Shield } from 'lucide-react'
import { prisma } from '@/lib/prisma' 
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SubscriptionView } from '@/components/SubscriptionView'
import { LockedCard } from '@/components/LockedCard'

const PRIMARY_BG = "bg-[#4B3FBE]" 
const ACCENT_COLOR = "text-[#4B3FBE]"

// Force dynamic rendering
export const dynamic = 'force-dynamic'

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  
  const resolvedSearchParams = await searchParams
  const currentView = resolvedSearchParams.view || 'tests' 

  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  // 1. FETCH USER & REAL SCORES
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: { 
        testResults: { select: { testId: true, score: true, passed: true } },
        subscription: true
    }
  })
  
  if (!dbUser) redirect('/login')

  // 2. DETERMINE STATUS
  const isAdmin = dbUser.role === 'ADMIN'
  const subscription = dbUser.subscription
  const hasActiveSub = subscription && subscription.expiresAt > new Date()
  
  const hasDoneTest1 = dbUser.testResults.some(r => r.testId === 1)

  // 3. DEFINE PLAN LIMITS
  // (Updated based on your recent request: Daily=10, Weekly=15)
  const PLAN_LIMITS: Record<string, number> = {
    DAILY: 10,     
    WEEKLY: 15,   
    MONTHLY: 20,  
    ONE_TIME: 20  // Unlocks ALL tests so they can choose freely
  }

  // 4. CALCULATE METRICS
  const totalTests = 20
  
  let accessPercent = 0
  if (isAdmin) {
    accessPercent = 100
  } else if (hasActiveSub && subscription) {
    const limit = PLAN_LIMITS[subscription.planType] || 0
    accessPercent = Math.round((limit / 20) * 100)
  } else if (!hasDoneTest1) {
    accessPercent = 5 
  }

  const uniqueTestsTaken = new Set(dbUser.testResults.map(r => r.testId)).size
  
  let totalScoreSum = 0
  if (uniqueTestsTaken > 0) {
      const bestScores = new Map<number, number>()
      dbUser.testResults.forEach(r => {
          const currentBest = bestScores.get(r.testId) || 0
          if (r.score > currentBest) bestScores.set(r.testId, r.score)
      })
      bestScores.forEach(score => totalScoreSum += score)
  }
  
  const averageScore = uniqueTestsTaken > 0 ? Math.round(totalScoreSum / uniqueTestsTaken) : 0
  const averagePercent = Math.round((averageScore / 20) * 100)

  // 5. LOCKING LOGIC FUNCTION
  const tests = Array.from({ length: 20 }, (_, i) => i + 1)
  
  const isLocked = (testNum: number) => {
    // Rule 1: Admins see everything
    if (isAdmin) return false

    // Rule 2: Active Subscribers check their specific limit
    if (hasActiveSub && subscription) {
       // We removed the strict "targetTestId" check here.
       // Now, ONE_TIME simply falls through to the logic below.
       // Since PLAN_LIMITS['ONE_TIME'] is 20, it will return false (Unlocked) for all tests.
       
       const limit = PLAN_LIMITS[subscription.planType] || 0
       if (testNum <= limit) return false
    }

    // Rule 3: Free Test (Test 1)
    if (testNum === 1 && !hasDoneTest1) return false

    // Default: Locked
    return true
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      
      {/* --- HERO SECTION --- */}
      <header className={`${PRIMARY_BG} text-white w-full relative overflow-hidden pb-12`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        {/* Top Navbar */}
        <div className="max-w-5xl mx-auto flex justify-between items-center px-6 py-6 relative z-10 border-b border-white/10 mb-8">
          <div className="flex items-center gap-3">
             <Image src="/logos/Logo1.png" alt="Kora1 Logo" width={32} height={32} className="object-contain bg-white/10 rounded-md p-0.5" />
             <span className="font-bold text-xl tracking-wide">Kora1</span>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6 text-sm font-medium">
             {/* Admin Link */}
             {isAdmin && (
               <Link 
                 href="/admin" 
                 className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition-colors border border-white/10"
               >
                 <Shield size={16} className="text-yellow-400" />
                 <span className="hidden md:inline">Admin Panel</span>
               </Link>
             )}

             <div className="hidden md:flex items-center gap-2"><User size={18} /><span>{dbUser.phoneNumber}</span></div>
             <form action={logoutUser} className="flex items-center">
               <button type="submit" className="flex items-center gap-2 hover:text-red-200 transition-colors"><LogOut size={18} /><span>Gusohoka</span></button>
             </form>
          </div>
        </div>

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div className="text-center md:text-left space-y-6">
            <h1 className="text-2xl md:text-3xl font-bold leading-relaxed tracking-wide">
               Ni karibu ! Murakoze kwinjira muri ino gahunda !<br/>
               <span className="opacity-90 text-lg md:text-xl font-normal block mt-4">
                 Tangira ukore amasuzuma ateguye nk’ikizamini ubundi utsinde ku nshuro ya mbere.
               </span>
            </h1>
            <div className="pt-4">
              <Link href="/dashboard?view=tests" className="bg-[#2E2580] hover:bg-[#231b66] text-white font-bold py-4 px-12 rounded-lg shadow-lg transition-all inline-block hover:scale-105">
                Tangira
              </Link>
            </div>
          </div>

          {/* REAL DATA PERFORMANCE CARD */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg flex items-center gap-2"><Trophy className="text-yellow-400" /> Umusaruro Wawe</h3>
                <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-full uppercase">
                    {isAdmin ? "ADMIN" : (subscription?.planType || "FREE")}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-[#2E2580]/50 p-4 rounded-xl text-center">
                    <p className="text-xs text-gray-300 uppercase font-bold mb-1">Amasuzuma</p>
                    <p className="text-2xl font-black">{uniqueTestsTaken} <span className="text-sm text-gray-400">/ 20</span></p>
                </div>
                <div className="bg-[#2E2580]/50 p-4 rounded-xl text-center">
                    <p className="text-xs text-gray-300 uppercase font-bold mb-1">Amanota (Muri rusange)</p>
                    <p className={`text-2xl font-black ${averagePercent >= 60 ? 'text-green-400' : 'text-yellow-400'}`}>
                        {averageScore}<span className="text-sm text-white/60">/20</span>
                    </p>
                </div>
            </div>

            <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                    <span>Aho ugeze (Access)</span>
                    <span>{accessPercent}%</span>
                </div>
                <div className="w-full bg-black/20 h-3 rounded-full overflow-hidden">
                    <div className="bg-green-400 h-full rounded-full transition-all duration-1000" style={{ width: `${accessPercent}%` }}></div>
                </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- CONTENT --- */}
      <div className="max-w-5xl mx-auto px-6 w-full -mt-8 z-20 relative">
        <div className="flex w-full md:w-auto shadow-lg rounded-t-xl overflow-hidden bg-white border-b border-gray-100">
          <Link href="/dashboard?view=tests" className={`flex-1 md:flex-none md:w-48 py-4 font-bold text-lg tracking-wide flex items-center justify-center gap-2 transition-colors border-b-4 ${currentView === 'tests' ? 'bg-white text-[#4B3FBE] border-[#4B3FBE]' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'}`}>
            <LayoutGrid size={20} /> Amasuzuma
          </Link>
          <Link href="/dashboard?view=plans" className={`flex-1 md:flex-none md:w-48 py-4 font-bold text-lg tracking-wide flex items-center justify-center gap-2 transition-colors border-b-4 ${currentView === 'plans' ? 'bg-white text-[#4B3FBE] border-[#4B3FBE]' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'}`}>
            <CreditCard size={20} /> Ifatabuguzi
          </Link>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-8 pb-20 w-full">
        {currentView === 'tests' && (
          <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 gap-4 md:gap-5">
            {tests.map((num) => {
              const locked = isLocked(num)
              const label = num.toString().padStart(3, '0')

              const specificResults = dbUser.testResults.filter(r => r.testId === num)
              const bestScore = specificResults.length > 0 ? Math.max(...specificResults.map(r => r.score)) : null

              if (locked) {
                return <LockedCard key={num} label={label} />
              }

              return (
                <Link href={`/test/${num}`} key={num} className="group relative aspect-square bg-white rounded-xl shadow-sm hover:shadow-xl hover:border-[#4B3FBE]/30 border border-gray-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:-translate-y-1">
                  <span className={`font-bold text-3xl tracking-tighter ${ACCENT_COLOR} group-hover:scale-110 transition-transform`}>{label}</span>
                  
                  {/* Indicators */}
                  {(hasActiveSub && num !== 1) && <div className="absolute top-2 right-2 w-2 h-2 bg-[#4B3FBE] rounded-full" title="Unlocked by Subscription"></div>}
                  {num === 1 && !hasDoneTest1 && <div className="absolute bottom-3 px-3 py-1 bg-[#4B3FBE]/10 rounded-full"><span className="text-[10px] font-bold text-[#4B3FBE] uppercase tracking-wider block">Ubuntu</span></div>}
                  
                  {bestScore !== null && (
                      <div className={`absolute bottom-2 px-2 py-0.5 rounded text-[10px] font-bold text-white ${bestScore >= 12 ? 'bg-green-500' : 'bg-red-400'}`}>
                          {bestScore}/20
                      </div>
                  )}
                </Link>
              )
            })}
          </div>
        )}

        {currentView === 'plans' && <SubscriptionView />}
      </main>

      <footer className="text-center py-8 mt-auto"><p className="text-xs text-gray-400 font-medium">Copyright korarimwe 2026. All Rights Reserved</p></footer>
    </div>
  )
}