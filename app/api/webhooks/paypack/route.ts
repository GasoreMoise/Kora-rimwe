import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Paypack sends a POST request here when a payment completes
export async function POST(request: Request) {
  try {
    const event = await request.json()
    
    // Log the event for debugging
    console.log("🔔 WEBHOOK RECEIVED:", event)

    // Paypack structure usually has event.data.ref and event.data.status
    const transaction = event.data
    
    if (!transaction || !transaction.ref) {
      return NextResponse.json({ message: "Invalid Data" }, { status: 400 })
    }

    // 1. Find the Payment record by the Provider Reference (ref)
    const payment = await prisma.payment.findFirst({
      where: { providerRef: transaction.ref },
      include: { user: true }
    })

    if (!payment) {
      console.log("⚠️ Payment record not found for ref:", transaction.ref)
      return NextResponse.json({ message: "Payment not found" }, { status: 404 })
    }

    // 2. If Payment is successful, Grant Access
    if (transaction.status === "successful") {
      
      // A. Mark Payment as Success
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS" }
      })

      // B. Unlock Logic (Same as our manual check)
      if (payment.type === "SINGLE_TEST" && payment.targetTestId) {
        
        // Single Test Unlock
        const currentUnlocks = payment.user.unlockedTests || []
        // Only add if not already unlocked
        if (!currentUnlocks.includes(payment.targetTestId)) {
           await prisma.user.update({
             where: { id: payment.userId },
             data: { unlockedTests: { push: payment.targetTestId } }
           })
           console.log(`✅ Unlocked Test ${payment.targetTestId} for ${payment.user.phoneNumber}`)
        }

      } else {
        // Subscription Unlock (Daily/Weekly/Monthly)
        const now = new Date()
        let expiry = new Date()
        
        if (payment.type === "DAILY") expiry.setDate(now.getDate() + 1)
        if (payment.type === "WEEKLY") expiry.setDate(now.getDate() + 7)
        if (payment.type === "MONTHLY") expiry.setDate(now.getDate() + 30)

        // Cast string to specific Enum
        const subType = payment.type as "DAILY" | "WEEKLY" | "MONTHLY"

        await prisma.user.update({
          where: { id: payment.userId },
          data: { 
            subscription: subType,
            subExpiresAt: expiry
          }
        })
        console.log(`✅ Activated ${subType} subscription for ${payment.user.phoneNumber}`)
      }

    } else if (transaction.status === "failed") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" }
      })
      console.log(`❌ Payment Failed for ${payment.user.phoneNumber}`)
    }

    // Tell Paypack we received the message
    return NextResponse.json({ received: true })

  } catch (error) {
    console.error("Webhook Error:", error)
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 })
  }
}