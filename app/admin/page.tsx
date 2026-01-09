import { prisma } from '@/lib/prisma'
import { approvePayment } from '@/app/payment/actions'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function AdminPanel() {
  
  // --- A. SECURITY CHECK ---
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  
  if (!userId) redirect('/login')
  
  const currentUser = await prisma.user.findUnique({ where: { id: userId } })
  
  // REPLACE THIS WITH YOUR REAL PHONE NUMBER
  const MY_PHONE_NUMBER = "0788615083" 
  
  // Access Control
  if (currentUser?.phoneNumber !== MY_PHONE_NUMBER) {
    return (
      <div className="flex h-screen items-center justify-center text-red-600 font-bold bg-white text-xl">
        ACCESS DENIED. THIS PAGE IS FOR ADMINS ONLY.
      </div>
    )
  }

  // --- B. FETCH PENDING PAYMENTS ---
  const pendingPayments = await prisma.payment.findMany({
    where: { status: "REVIEW" },
    include: { user: true },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="min-h-screen bg-gray-50 p-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Payment Requests</h1>
          <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">
            {pendingPayments.length} New
          </span>
        </div>

        {pendingPayments.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
             <p className="text-gray-400 font-medium">No pending payments.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingPayments.map((p) => (
              <div key={p.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 tracking-tight">{p.user.phoneNumber}</h3>
                    <p className="text-xs text-gray-400 font-medium mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-green-600 text-xl">{p.amount.toLocaleString()} RWF</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{p.type}</span>
                  </div>
                </div>

                <form action={approvePayment} className="w-full">
                  <input type="hidden" name="paymentId" value={p.id} />
                  <input type="hidden" name="userId" value={p.userId} />
                  <input type="hidden" name="planType" value={p.type} />
                  {p.targetTestId && <input type="hidden" name="testId" value={p.targetTestId} />}
                  
                  <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2">
                    Approve & Unlock Access
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}