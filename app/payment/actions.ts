'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
// import axios from 'axios' // Kept for later if you re-enable Paypack

// --- 1. USER SUBMITS MANUAL PAYMENT (Direct MoMo) ---
export async function submitManualPayment(amount: number, planType: string, testId?: number) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')

  // Create a record marked as 'REVIEW' so it shows up in your Admin Panel
  await prisma.payment.create({
    data: {
      userId: user.id,
      amount: amount,
      status: "REVIEW", // <--- Important: Shows as Pending Admin Review
      type: planType,
      targetTestId: testId,
      providerRef: `MANUAL-${Date.now()}` // Internal reference
    }
  })

  // Revalidate to ensure UI reflects changes if needed
  revalidatePath('/')
  
  return { success: true }
}

// --- 2. ADMIN APPROVES PAYMENT (Used in Admin Panel) ---
export async function approvePayment(formData: FormData) {
  const paymentId = formData.get('paymentId') as string
  const userId = formData.get('userId') as string
  const planType = formData.get('planType') as string
  const testIdString = formData.get('testId') as string
  const testId = testIdString ? parseInt(testIdString) : null

  // A. Mark Payment as Success
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "SUCCESS" }
  })

  // B. Grant Access (Unlock Logic)
  if (planType === "SINGLE_TEST" && testId) {
     // Unlock Single Test
     await prisma.user.update({
       where: { id: userId },
       data: { unlockedTests: { push: testId } }
     })
  } else {
     // Unlock Subscription
     const now = new Date()
     let expiry = new Date()
     
     if (planType === "DAILY") expiry.setDate(now.getDate() + 1)
     if (planType === "WEEKLY") expiry.setDate(now.getDate() + 7)
     if (planType === "MONTHLY") expiry.setDate(now.getDate() + 30)
     
     // Correctly cast the subscription type
     await prisma.user.update({
       where: { id: userId },
       data: { subscription: planType as any, subExpiresAt: expiry }
     })
  }
  
  // Refresh the Admin Page and the Main Dashboard so data is fresh
  revalidatePath('/admin')
  revalidatePath('/')
}

/* ================================================================
   PAYPACK INTEGRATION (DISABLED FOR NOW)
   Uncomment this section below when Paypack is reliable again.
   ================================================================
*/

/*
const PAYPACK_AUTH_URL = "https://payments.paypack.rw/api/auth/agents/authorize"
const PAYPACK_CASHIN_URL = "https://payments.paypack.rw/api/transactions/cashin"
const PAYPACK_EVENTS_URL = "https://payments.paypack.rw/api/events/transactions" 

async function getPaypackToken() {
  try {
    const res = await axios.post(PAYPACK_AUTH_URL, {
      client_id: process.env.PAYPACK_CLIENT_ID,
      client_secret: process.env.PAYPACK_CLIENT_SECRET,
    })
    return res.data.access
  } catch (error) {
    console.error("Paypack Auth Failed:", error)
    return null
  }
}

export async function initiatePayment(amount: number, planType: string, testId?: number) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')

  const payment = await prisma.payment.create({
    data: {
      userId: user.id,
      amount: amount,
      status: "PENDING",
      type: planType,
      targetTestId: testId
    }
  })

  const token = await getPaypackToken()
  if (!token) return { error: "System Error: Could not connect to Payment Provider." }

  try {
    const response = await axios.post(
      PAYPACK_CASHIN_URL, 
      {
        amount: amount,
        number: user.phoneNumber, 
        environment: "production" 
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )

    await prisma.payment.update({
      where: { id: payment.id },
      data: { providerRef: response.data.ref }
    })

    return { success: true, paymentId: payment.id, message: "Check your phone to confirm." }

  } catch (error: any) {
    console.error("Paypack Cashin Error:", error.response?.data || error.message)
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } })
    return { error: "Failed to send prompt to phone." }
  }
}

export async function verifyPaymentStatus(paymentId: string) {
  const payment = await prisma.payment.findUnique({ 
    where: { id: paymentId },
    include: { user: true }
  })

  if (!payment || !payment.providerRef) return { status: "FAILED" }

  if (payment.status === "SUCCESS") return { status: "SUCCESS" }

  const token = await getPaypackToken()
  
  try {
    const res = await axios.get(`${PAYPACK_EVENTS_URL}/${payment.providerRef}`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    const transaction = res.data
    const paypackStatus = transaction.status 

    if (paypackStatus === "successful") {
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: "SUCCESS" }
      })

      if (payment.type === "SINGLE_TEST" && payment.targetTestId) {
        const currentUnlocks = payment.user.unlockedTests || []
        if (!currentUnlocks.includes(payment.targetTestId)) {
           await prisma.user.update({
             where: { id: payment.userId },
             data: { unlockedTests: { push: payment.targetTestId } }
           })
        }
      } else {
        const now = new Date()
        let expiry = new Date()
        if (payment.type === "DAILY") expiry.setDate(now.getDate() + 1)
        if (payment.type === "WEEKLY") expiry.setDate(now.getDate() + 7)
        if (payment.type === "MONTHLY") expiry.setDate(now.getDate() + 30)

        const subType = payment.type as "DAILY" | "WEEKLY" | "MONTHLY"

        await prisma.user.update({
          where: { id: payment.userId },
          data: { 
            subscription: subType,
            subExpiresAt: expiry
          }
        })
      }
      revalidatePath('/') // Force refresh
      return { status: "SUCCESS" }
      
    } else if (paypackStatus === "failed") {
        await prisma.payment.update({
            where: { id: paymentId },
            data: { status: "FAILED" }
        })
        return { status: "FAILED" }
    }

    return { status: "PENDING" }

  } catch (error: any) {
    if (error.response && error.response.status === 404) {
        return { status: "PENDING" }
    }
    console.error("Verification Error", error.message)
    return { status: "PENDING" }
  }
}
*/