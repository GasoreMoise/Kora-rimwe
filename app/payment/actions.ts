'use server'

import { prisma } from '@/lib/prisma' // <--- IMPORT SHARED INSTANCE
import axios from 'axios'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

// REMOVED: const prisma = new PrismaClient()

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