'use server'

import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { sendPindoSMS } from '@/lib/sms' // <--- IMPORT THE SMS HELPER

// Helper: Generate 5-digit OTP
function generateOTP() {
  return Math.floor(10000 + Math.random() * 90000).toString()
}

// STEP 1: CHECK PHONE
// Returns: "EXISTING_USER" (Ask for PIN) or "NEW_USER" (Send OTP)
export async function checkPhone(formData: FormData) {
  const phone = formData.get('phone') as string
  const cleanPhone = phone.replace(/\s/g, '') 
  
  // Basic Rwanda Phone Validation
  if (!/^07\d{8}$/.test(cleanPhone)) {
    return { error: "Numero ntabwo yuzuye. (Urugero: 078...)" }
  }

  const user = await prisma.user.findUnique({ where: { phoneNumber: cleanPhone } })

  // IF USER EXISTS AND HAS A PIN -> GO TO PIN LOGIN
  if (user && user.pinHash) {
    return { status: "EXISTING_USER", phone: cleanPhone }
  } else {
    // IF NEW USER (OR USER WITHOUT PIN) -> SEND OTP
    const otp = generateOTP()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 mins

    // Upsert: Create if new, Update if exists
    await prisma.user.upsert({
      where: { phoneNumber: cleanPhone },
      update: { otpCode: otp, otpExpiresAt: expiresAt },
      create: { 
        phoneNumber: cleanPhone, 
        otpCode: otp, 
        otpExpiresAt: expiresAt,
        subscription: "FREE"
      }
    })

    // --- INTEGRATE PINDO SMS HERE ---
    const message = `Kora1 Code: ${otp}. Do not share this code.`
    
    // Attempt to send real SMS
    const sent = await sendPindoSMS(cleanPhone, message)

    if (!sent) {
        // Fallback for development if Pindo fails or credits empty
        console.error("⚠️ SMS Failed. Falling back to console log.")
        console.log(`🔐 FALLBACK OTP FOR ${cleanPhone}: ${otp}`)
        // Optional: Return an error if you want to block login on SMS failure
        // return { error: "Ikibazo muri SMS. Mwongere my kanya." }
    } else {
        console.log(`✅ SMS SENT TO ${cleanPhone}`)
    }

    return { status: "NEW_USER", phone: cleanPhone }
  }
}

// STEP 2: VERIFY OTP (For New Users)
export async function verifyOTP(phone: string, code: string) {
  const user = await prisma.user.findUnique({ where: { phoneNumber: phone } })
  
  if (!user || user.otpCode !== code || (user.otpExpiresAt && user.otpExpiresAt < new Date())) {
    return { error: "Kode ya OTP sibyo cyangwa yarangiye." }
  }
  
  return { success: true }
}

// STEP 3: CREATE PIN & LOGIN (For New Users)
export async function createPinAndLogin(phone: string, pin: string) {
  if (pin.length !== 4) return { error: "PIN igomba kuba imibare 4." }

  const hashedPin = await bcrypt.hash(pin, 10)

  const user = await prisma.user.update({
    where: { phoneNumber: phone },
    data: { 
      pinHash: hashedPin,
      otpCode: null // Clear used OTP
    }
  })

  await createSession(user.id)
  redirect('/dashboard')
}

// STEP 4: LOGIN WITH PIN (For Existing Users)
export async function loginWithPin(phone: string, pin: string) {
  const user = await prisma.user.findUnique({ where: { phoneNumber: phone } })

  if (!user || !user.pinHash) return { error: "Konti ntibonetse." }

  const match = await bcrypt.compare(pin, user.pinHash)
  if (!match) return { error: "PIN sibyo. Ongera ugerageze." }

  await createSession(user.id)
  redirect('/dashboard')
}

// Helper to set cookie
async function createSession(userId: string) {
  const cookieStore = await cookies()
  cookieStore.set('userId', userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30, // 30 Days
    path: '/',
  })
}

export async function logoutUser() {
    const cookieStore = await cookies()
    
    // Delete the session cookie
    cookieStore.delete('userId')
    
    // Send them back to Login
    redirect('/login')
  }