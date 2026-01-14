import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const event = await request.json()
    
    // 1. Verify it's a transaction event
    if (event.kind !== 'transaction:processed') {
      return NextResponse.json({ received: true })
    }

    const transaction = event.data
    // Paypack uses 'ref' to store our internal payment ID
    const paymentId = transaction.ref 

    // 2. Find the payment record
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { user: true }
    })

    if (!payment) {
      console.error(`Payment not found for ref: ${paymentId}`)
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // 3. Handle Successful Payment
    if (transaction.status === 'successful') {
      
      // A. Update Payment Status
      await prisma.payment.update({
        where: { id: paymentId },
        data: { 
            status: 'SUCCESS',
            providerRef: transaction.id // Store Paypack's ID
        }
      })

      // B. Grant Access (Create/Update Subscription)
      const now = new Date()
      let expiry = new Date()

      // Calculate Expiry
      if (payment.type === "DAILY") {
        expiry = new Date(now.getTime() + 24 * 60 * 60 * 1000) 
      } else if (payment.type === "WEEKLY") {
        expiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      } else if (payment.type === "MONTHLY") {
        expiry = new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000)
      } else if (payment.type === "SINGLE_TEST" || payment.type === "ONE_TIME") {
        // Single use gets 24h validity window (consumed on use)
        expiry = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      }

      // Normalize Type
      const planType = (payment.type === "SINGLE_TEST") ? "ONE_TIME" : payment.type

      // Create or Update Subscription
      await prisma.subscription.upsert({
        where: { userId: payment.userId },
        update: {
          planType: planType,
          startDate: now,
          expiresAt: expiry
        },
        create: {
          userId: payment.userId,
          planType: planType,
          startDate: now,
          expiresAt: expiry
        }
      })
      
      console.log(`✅ Payment confirmed via Webhook for user: ${payment.userId}`)
    } 
    
    // 4. Handle Failed Payment
    else if (transaction.status === 'failed') {
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'FAILED' }
      })
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook Error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}