import Link from 'next/link'
import { Lock, User, ChevronRight } from 'lucide-react'
import { PrismaClient } from '@prisma/client'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const prisma = new PrismaClient()

// --- CONFIGURATION ---
const PRIMARY_BG = "bg-gradient-to-br from-[#4B3FBE] to-[#3a309e]" 
const ACCENT_COLOR = "text-[#4B3FBE]"

const ACCESS_LEVELS = {
  FREE: 1,
  DAILY: 7,
  WEEKLY: 10,
  MONTHLY: 20
}

export default async function Dashboard() {
  
  // 1. AUTHENTICATION CHECK
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  // If no user is logged in, redirect to login page
  if (!userId) {
    redirect('/login')
  }

  // 2. FETCH REAL USER DATA
  const dbUser = await prisma.user.findUnique({
    where: { id: userId }
  })

  // If cookie exists but user deleted from DB, redirect to login
  if (!dbUser) {
    redirect('/login')
  }

  // 3. PREPARE USER OBJECT
  const currentUser = {
    phone: dbUser.phoneNumber,
    subscription: dbUser.subscription, 
    name: "Kora User" // Placeholder name since we only collect phone numbers
  }

  // 4. GENERATE TESTS
  const tests = Array.from({ length: 20 }, (_, i) => i + 1)

  const isLocked = (testNum: number) => {
    // Cast string to keyof ACCESS_LEVELS to satisfy TypeScript
    const limit = ACCESS_LEVELS[currentUser.subscription as keyof typeof ACCESS_LEVELS] || 1
    return testNum > limit
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      
      {/* --- HEADER --- */}
      <header className={`${PRIMARY_BG} text-white w-full shadow-lg relative overflow-hidden`}>
        
        {/* Decorative background circle */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>

        {/* Top Bar */}
        <div className="max-w-4xl mx-auto flex justify-between items-center p-6 relative z-10">
          <div className="font-bold text-2xl tracking-tight flex items-center gap-2">
            Kora1
          </div>
          <div className="flex gap-6 text-sm font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-2 opacity-95">
              <User size={16} />
              <span>{currentUser.name}</span>
            </div>
            <div className="w-[1px] bg-white/20 h-4"></div>
            <div className="flex items-center gap-2 opacity-95">
              <span>{currentUser.phone}</span>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="max-w-2xl mx-auto text-center px-6 pt-6 pb-20 relative z-10">
          <h1 className="text-xl md:text-2xl font-semibold leading-relaxed tracking-wide opacity-95">
            Ni karibu! Murakoze kwinjira muri ino gahunda.<br />
            <span className="opacity-80 text-lg md:text-xl font-normal mt-2 block">
              Tangira ukore amasuzuma ateguye nk’ikizamini<br/> ubundi utsinde ku nshuro ya mbere.
            </span>
          </h1>
          
          <Link href="/test/1">
            <button className="mt-8 group bg-white text-[#4B3FBE] hover:bg-gray-100 px-10 py-3 rounded-full shadow-xl transition-all font-bold text-base flex items-center gap-2 mx-auto">
              Tangira Nonaha
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform"/>
            </button>
          </Link>
        </div>
      </header>

      {/* --- TABS --- */}
      <div className="max-w-4xl mx-auto px-6 w-full -mt-10 z-20 relative">
        <div className="flex w-full md:w-auto shadow-lg rounded-t-xl overflow-hidden">
          <button className="flex-1 md:flex-none md:w-48 bg-[#4B3FBE] text-white py-4 font-bold text-lg tracking-wide border-b-4 border-white/20">
            Amasuzuma
          </button>
          <button className="flex-1 md:flex-none md:w-48 bg-white text-gray-600 py-4 font-bold text-lg tracking-wide hover:bg-gray-50 transition-colors border-b border-gray-200">
            Ifatabuguzi
          </button>
        </div>
      </div>

      {/* --- GRID AREA --- */}
      <main className="max-w-4xl mx-auto px-6 py-8 pb-20 w-full">
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 gap-4 md:gap-5">
          {tests.map((num) => {
            const locked = isLocked(num)
            const label = num.toString().padStart(3, '0')

            // --- LOCKED CARD ---
            if (locked) {
              return (
                <div key={num} className="aspect-square bg-gray-100 rounded-xl border border-gray-200 flex flex-col items-center justify-center relative opacity-60">
                  <span className="font-bold text-gray-400 text-2xl tracking-tighter">{label}</span>
                  <Lock size={20} className="text-gray-400 mt-2" />
                </div>
              )
            }

            // --- FREE / UNLOCKED CARD ---
            return (
              <Link 
                href={`/test/${num}`} 
                key={num}
                className="group relative aspect-square bg-white rounded-xl shadow-sm hover:shadow-lg border border-gray-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:-translate-y-1"
              >
                <span className={`font-bold text-3xl tracking-tighter ${ACCENT_COLOR} group-hover:scale-110 transition-transform`}>
                  {label}
                </span>
                
                {/* Visual Indicator for Test 001 */}
                {num === 1 && (
                  <div className="absolute bottom-3 px-3 py-1 bg-[#4B3FBE]/10 rounded-full">
                    <span className="text-[10px] font-bold text-[#4B3FBE] uppercase tracking-wider block">
                      Ni ubuntu
                    </span>
                  </div>
                )}
                
                {/* Subtle indicator for other unlocked tests */}
                {num !== 1 && (
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 absolute bottom-4 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                )}
              </Link>
            )
          })}
        </div>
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