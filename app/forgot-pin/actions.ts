'use server'

import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { sendPindoSMS } from '@/lib/sms'
import bcrypt from 'bcryptjs'

// 1. SEND OTP
export async function requestResetOtp(formData: FormData) {
  const phone = formData.get('phone') as string
  const cleanPhone = phone.replace(/\s/g, '')

  // Validate Phone
  if (!/^07\d{8}$/.test(cleanPhone)) {
    return { error: "Numero ntabwo yuzuye. (Urugero: 078...)" }
  }

  // Check if user exists
  const user = await prisma.user.findUnique({ where: { phoneNumber: cleanPhone } })
  if (!user) {
    return { error: "Iyi numero ntabwo yanditse." }
  }

  // Generate OTP
  const otp = Math.floor(10000 + Math.random() * 90000).toString() // 5 digits
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 mins

  // Save OTP to DB
  await prisma.user.update({
    where: { id: user.id },
    data: { otpCode: otp, otpExpiresAt: expiresAt }
  })

  // Send SMS (Or Console Log if using the fallback)
  const message = `Kora1: Koresha ${otp} guhindura PIN yawe.`
  const sent = await sendPindoSMS(cleanPhone, message)
  
  if (!sent) {
    console.log(`🔐 RESET OTP FOR ${cleanPhone}: ${otp}`) // Fallback for testing
  }

  // Redirect to Verification Page
  redirect(`/forgot-pin/verify?phone=${cleanPhone}`)
}

// 2. VERIFY OTP
export async function verifyResetOtp(phone: string, code: string) {
  const user = await prisma.user.findUnique({ where: { phoneNumber: phone } })

  if (!user || user.otpCode !== code) {
    return { error: "Kode sibyo." }
  }
  
  if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
      return { error: "Kode yarangiye." }
  }

  // Success: Redirect to Reset Page (Pass phone as param)
  redirect(`/forgot-pin/reset?phone=${phone}&code=${code}`)
}

// 3. UPDATE PIN
export async function updatePin(phone: string, code: string, pin: string, confirmPin: string) {
  if (pin !== confirmPin) {
      return { error: "Amagambo y'ibanga ntabwo ahura." }
  }
  
  // Validation: Accept 4-6 digits (Previous app logic used 4, Image says 6)
  if (pin.length < 4) {
      return { error: "PIN igomba kuba byibuze imibare 4." }
  }

  // Double check OTP one last time for security
  const user = await prisma.user.findUnique({ where: { phoneNumber: phone } })
  if (!user || user.otpCode !== code) {
      return { error: "Ikibazo kuri system. Ongera utangire." }
  }

  // Hash new PIN
  const hashedPin = await bcrypt.hash(pin, 10)

  // Update User
  await prisma.user.update({
      where: { phoneNumber: phone },
      data: { 
          pinHash: hashedPin,
          otpCode: null // Clear OTP so it can't be used again
      }
  })

  redirect('/login?reset=success')
}