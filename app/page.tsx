import Link from 'next/link'
import { logoutUser } from './login/actions'
import { Lock, User, LogOut, LayoutGrid, CreditCard } from 'lucide-react'
import { PrismaClient } from '@prisma/client'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SubscriptionView } from '@/components/SubscriptionView'

const prisma = new PrismaClient()
const PRIMARY_BG = "bg-gradient-to-br from-[#4B3FBE] to-[#3a309e]" 
const ACCENT_COLOR = "text-[#4B3FBE]"

// --- ACCESS LOGIC CONFIG ---
const ACCESS_LEVELS = {
  FREE: 1,    // Only Test 1
  DAILY: 7,   // Tests 1-7
  WEEKLY: 10, // Tests 1-10
  MONTHLY: 20 // All Tests
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  
  // 1. Resolve Params (Next.js 15 Requirement)
  const resolvedSearchParams = await searchParams
  const currentView = resolvedSearchParams.view || 'tests' // Default to 'tests'

  // 2. AUTHENTICATION CHECK
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) {
    redirect('/login')
  }

  // 3. FETCH REAL USER DATA
  const dbUser = await prisma.user.findUnique({
    where: { id: userId }
  })

  if (!dbUser) {
    redirect('/login')
  }

  // 4. PREPARE USER OBJECT
  const currentUser = {
    phone: dbUser.phoneNumber,
    subscription: dbUser.subscription, 
    name: "Kora User" 
  }

  // 5. LOCKING LOGIC
  const tests = Array.from({ length: 20 }, (_, i) => i + 1)

  const isLocked = (testNum: number) => {
    // A. Check Global Subscription Level
    const subLimit = ACCESS_LEVELS[currentUser.subscription as keyof typeof ACCESS_LEVELS] || 1
    
    // B. Check Specific Unlocked Tests (Single Purchases)
    // If dbUser.unlockedTests is null/undefined, default to [1]
    const specificUnlocks = dbUser.unlockedTests || [1]
    
    // If specifically unlocked OR within subscription limit -> UNLOCKED
    if (specificUnlocks.includes(testNum)) return false 
    if (testNum <= subLimit) return false

    return true // LOCKED
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      
      {/* --- HEADER --- */}
      <header className={`${PRIMARY_BG} text-white w-full shadow-lg relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>

        {/* Top Bar */}
        <div className="max-w-4xl mx-auto flex justify-between items-center p-6 relative z-10">
          <div className="font-bold text-2xl tracking-tight flex items-center gap-2">Kora1</div>
          
          <div className="flex items-center gap-3">
             {/* Desktop User Pill */}
             <div className="hidden md:flex gap-6 text-sm font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
               <div className="flex items-center gap-2 opacity-95"><User size={16} /><span>{currentUser.name}</span></div>
               <div className="w-[1px] bg-white/20 h-4"></div>
               <div className="flex items-center gap-2 opacity-95"><span>{currentUser.phone}</span></div>
             </div>

             {/* Mobile User Pill */}
             <div className="md:hidden flex text-sm font-bold bg-white/10 px-3 py-2 rounded-lg backdrop-blur-sm border border-white/10"><span>{currentUser.phone}</span></div>
             
             {/* Logout Button */}
             <form action={logoutUser}>
               <button type="submit" className="bg-white/10 hover:bg-white/20 p-2 rounded-full backdrop-blur-sm border border-white/10 transition-colors flex items-center justify-center group" title="Sohoka">
                 <LogOut size={18} className="opacity-80 group-hover:opacity-100" />
               </button>
             </form>
          </div>
        </div>

        {/* Hero Text */}
        <div className="max-w-2xl mx-auto text-center px-6 pt-6 pb-20 relative z-10">
          <h1 className="text-xl md:text-2xl font-semibold leading-relaxed tracking-wide opacity-95">
             Murakaza neza, {currentUser.name}.<br />
             <span className="opacity-80 text-lg font-normal mt-2 block">
               Koresha ifatabuguzi rya {currentUser.subscription}
             </span>
          </h1>
        </div>
      </header>

      {/* --- TABS --- */}
      <div className="max-w-4xl mx-auto px-6 w-full -mt-10 z-20 relative">
        <div className="flex w-full md:w-auto shadow-lg rounded-t-xl overflow-hidden bg-white">
          <Link 
            href="/?view=tests" 
            className={`flex-1 md:flex-none md:w-48 py-4 font-bold text-lg tracking-wide flex items-center justify-center gap-2 transition-colors border-b-4
              ${currentView === 'tests' ? 'bg-white text-[#4B3FBE] border-[#4B3FBE]' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'}
            `}
          >
            <LayoutGrid size={20} /> Amasuzuma
          </Link>
          <Link 
            href="/?view=plans" 
            className={`flex-1 md:flex-none md:w-48 py-4 font-bold text-lg tracking-wide flex items-center justify-center gap-2 transition-colors border-b-4
              ${currentView === 'plans' ? 'bg-white text-[#4B3FBE] border-[#4B3FBE]' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'}
            `}
          >
            <CreditCard size={20} /> Ifatabuguzi
          </Link>
        </div>
      </div>

      {/* --- CONTENT AREA --- */}
      <main className="max-w-4xl mx-auto px-6 py-8 pb-20 w-full">
        
        {/* VIEW 1: TESTS GRID */}
        {currentView === 'tests' && (
          <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 gap-4 md:gap-5">
            {tests.map((num) => {
              const locked = isLocked(num)
              const label = num.toString().padStart(3, '0')

              // LOCKED STATE
              if (locked) {
                return (
                  <div key={num} className="aspect-square bg-gray-100 rounded-xl border border-gray-200 flex flex-col items-center justify-center relative opacity-60">
                    <span className="font-bold text-gray-400 text-2xl tracking-tighter">{label}</span>
                    <Lock size={20} className="text-gray-400 mt-2" />
                  </div>
                )
              }

              // UNLOCKED STATE
              return (
                <Link href={`/test/${num}`} key={num} className="group relative aspect-square bg-white rounded-xl shadow-sm hover:shadow-lg border border-gray-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:-translate-y-1">
                  <span className={`font-bold text-3xl tracking-tighter ${ACCENT_COLOR} group-hover:scale-110 transition-transform`}>{label}</span>
                  
                  {/* Indicators */}
                  {(dbUser.unlockedTests?.includes(num) && num !== 1) && <div className="absolute top-2 right-2 w-2 h-2 bg-[#4B3FBE] rounded-full" title="Unlocked by Single Purchase"></div>}
                  {num === 1 && <div className="absolute bottom-3 px-3 py-1 bg-[#4B3FBE]/10 rounded-full"><span className="text-[10px] font-bold text-[#4B3FBE] uppercase tracking-wider block">Ni ubuntu</span></div>}
                  {num !== 1 && <div className="w-1.5 h-1.5 rounded-full bg-green-400 absolute bottom-4 opacity-0 group-hover:opacity-100 transition-opacity"></div>}
                </Link>
              )
            })}
          </div>
        )}

        {/* VIEW 2: SUBSCRIPTION PLANS */}
        {currentView === 'plans' && (
           <SubscriptionView />
        )}

      </main>

      {/* --- FOOTER --- */}
      <footer className="text-center py-8 mt-auto">
        <p className="text-xs text-gray-400 font-medium">
          Copyright korarimwe 2025. All Rights Reserved
        </p>
      </footer>
    </div>
  )
}