'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
// import axios from 'axios' 

// --- 1. USER SUBMITS MANUAL PAYMENT (Direct MoMo) ---
export async function submitManualPayment(amount: number, planType: string, testId?: number) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')

  // Create a record marked as 'REVIEW'
  await prisma.payment.create({
    data: {
      userId: user.id,
      amount: amount,
      status: "REVIEW", 
      type: planType,
      targetTestId: testId,
      providerRef: `MANUAL-${Date.now()}` 
    }
  })

  revalidatePath('/')
  
  return { success: true }
}

// --- 2. ADMIN APPROVES PAYMENT ---
export async function approvePayment(formData: FormData) {
  const paymentId = formData.get('paymentId') as string
  const userId = formData.get('userId') as string
  const planType = formData.get('planType') as string
  
  // A. Mark Payment as Success
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "SUCCESS" }
  })

  // B. FETCH PAYMENT DETAILS (To get the specific test ID)
  const paymentRecord = await prisma.payment.findUnique({
    where: { id: paymentId }
  })
  
  // If the user bought a specific test, we grab that ID.
  const specificTestId = paymentRecord?.targetTestId || null

  // C. GRANT ACCESS (Create/Update Subscription)
  const now = new Date()
  let expiry = new Date()

  // Calculate Expiry based on Plan Type
  if (planType === "DAILY") {
    expiry = new Date(now.getTime() + 24 * 60 * 60 * 1000) // +24 Hours
  } else if (planType === "WEEKLY") {
    expiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // +7 Days
  } else if (planType === "MONTHLY") {
    expiry = new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000) // +28 Days
  } else if (planType === "ONE_TIME" || planType === "SINGLE_TEST") {
    // Single use gives 24 hours to START the test
    expiry = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  }

  // Normalize "SINGLE_TEST" to "ONE_TIME"
  const normalizedPlanType = (planType === "SINGLE_TEST") ? "ONE_TIME" : planType

  // Upsert the Subscription
  await prisma.subscription.upsert({
    where: { userId: userId },
    update: {
      planType: normalizedPlanType,
      startDate: now,
      expiresAt: expiry,
      targetTestId: specificTestId // <--- 🆕 SAVE THE SPECIFIC ID
    },
    create: {
      userId: userId,
      planType: normalizedPlanType,
      startDate: now,
      expiresAt: expiry,
      targetTestId: specificTestId // <--- 🆕 SAVE THE SPECIFIC ID
    }
  })
  
  // Refresh Admin Panel and Dashboard
  revalidatePath('/admin')
  revalidatePath('/dashboard')
}

// --- 3. ADMIN REJECTS PAYMENT ---
export async function rejectPayment(formData: FormData) {
  const paymentId = formData.get('paymentId') as string
  
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "REJECTED" }
  })
  
  revalidatePath('/admin')
}

/* ================================================================
   PAYPACK INTEGRATION (Future Proofed)
   I have updated this commented section to match the new DB Schema.
   When you enable it later, it will just work.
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
      // 1. UPDATE PAYMENT
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: "SUCCESS" }
      })

      // 2. GRANT ACCESS
      const now = new Date()
      let expiry = new Date()

      if (payment.type === "DAILY") expiry.setDate(now.getDate() + 1)
      if (payment.type === "WEEKLY") expiry.setDate(now.getDate() + 7)
      if (payment.type === "MONTHLY") expiry.setDate(now.getDate() + 30)
      if (payment.type === "SINGLE_TEST") expiry.setDate(now.getDate() + 1)

      const normalizedPlanType = (payment.type === "SINGLE_TEST") ? "ONE_TIME" : payment.type

      await prisma.subscription.upsert({
        where: { userId: payment.userId },
        update: {
            planType: normalizedPlanType,
            startDate: now,
            expiresAt: expiry
        },
        create: {
            userId: payment.userId,
            planType: normalizedPlanType,
            startDate: now,
            expiresAt: expiry
        }
      })
      
      revalidatePath('/')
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