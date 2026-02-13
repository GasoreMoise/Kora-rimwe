import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { approvePayment, rejectPayment } from '@/app/payment/actions'
import { CheckCircle, XCircle, User, Smartphone, CreditCard, Calendar, Shield } from 'lucide-react'
import Image from 'next/image' // <--- IMPORT THIS

// Force dynamic rendering so the admin panel is always fresh
export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  
  if (!userId) redirect('/login')

  // 1. Verify Admin Status
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center p-6">
        <Shield size={64} className="text-gray-300 mb-4" />
        <h1 className="text-xl font-bold text-gray-800">Access Denied</h1>
        <p className="text-gray-500">You do not have permission to view this page.</p>
        <a href="/dashboard" className="mt-6 text-[#4B3FBE] font-bold hover:underline">Go Back</a>
      </div>
    )
  }

  // 2. Fetch Pending Payments (Status = REVIEW)
  const pendingPayments = await prisma.payment.findMany({
    where: { status: 'REVIEW' },
    include: { user: true },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
           <div className="flex items-center gap-3">
              {/* --- LOGO UPDATE HERE --- */}
              <Image 
                src="/logos/Logo1.png" 
                alt="Kora1 Logo" 
                width={32} 
                height={32} 
                className="object-contain" 
              />
              <span className="font-bold text-lg text-gray-900">Admin Panel</span>
           </div>
           <div className="flex items-center gap-2 text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
              <Shield size={14} className="text-[#4B3FBE]" />
              <span>{user.phoneNumber}</span>
           </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold text-gray-900">Payment Requests</h1>
             <p className="text-gray-500 text-sm mt-1">Manage incoming subscription payments.</p>
           </div>
           <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
              {pendingPayments.length} Pending
           </div>
        </div>

        {/* EMPTY STATE */}
        {pendingPayments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center flex flex-col items-center">
             <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4 text-green-500">
               <CheckCircle size={32} />
             </div>
             <h3 className="text-lg font-bold text-gray-900">All Caught Up!</h3>
             <p className="text-gray-500 max-w-xs mx-auto mt-2">There are no pending payments to review right now.</p>
          </div>
        ) : (
          /* PAYMENT CARDS GRID */
          <div className="grid md:grid-cols-2 gap-6">
            {pendingPayments.map((payment) => (
              <div key={payment.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                
                {/* Card Header */}
                <div className="bg-gray-50/50 p-6 border-b border-gray-100 flex justify-between items-start">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#4B3FBE]/10 rounded-full flex items-center justify-center text-[#4B3FBE]">
                        <User size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{payment.user.phoneNumber}</h3>
                        <p className="text-xs text-gray-400 font-mono">User ID: ...{payment.user.id.slice(-4)}</p>
                      </div>
                   </div>
                   <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase tracking-wider">
                     {payment.type.replace('_', ' ')}
                   </span>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-gray-600">
                         <CreditCard size={18} />
                         <span className="text-sm font-medium">Amount Paid</span>
                      </div>
                      <span className="text-xl font-black text-gray-900">{payment.amount.toLocaleString()} RWF</span>
                   </div>

                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-gray-600">
                         <Calendar size={18} />
                         <span className="text-sm font-medium">Date</span>
                      </div>
                      <span className="text-sm font-bold text-gray-700">
                        {/* --- TIMEZONE FIX APPLIED HERE --- */}
                        {new Date(payment.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                          timeZone: 'Africa/Kigali'
                        })}
                      </span>
                   </div>

                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-gray-600">
                         <Smartphone size={18} />
                         <span className="text-sm font-medium">Ref / MoMo Code</span>
                      </div>
                      <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">
                        {payment.providerRef || "N/A"}
                      </span>
                   </div>
                </div>

                {/* Card Footer / Actions */}
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                   {/* REJECT BUTTON */}
                   <form action={rejectPayment} className="flex-1">
                      <input type="hidden" name="paymentId" value={payment.id} />
                      <button 
                        type="submit" 
                        className="w-full py-3 rounded-xl border border-gray-300 text-gray-600 font-bold text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <XCircle size={18} />
                        Reject
                      </button>
                   </form>

                   {/* APPROVE BUTTON */}
                   <form action={approvePayment} className="flex-1">
                      <input type="hidden" name="paymentId" value={payment.id} />
                      <input type="hidden" name="userId" value={payment.userId} />
                      <input type="hidden" name="planType" value={payment.type} />
                      <button 
                        type="submit" 
                        className="w-full py-3 rounded-xl bg-[#4B3FBE] text-white font-bold text-sm hover:bg-[#3a309e] transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                      >
                        <CheckCircle size={18} />
                        Approve
                      </button>
                   </form>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}