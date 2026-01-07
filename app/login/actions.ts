'use server'

import { PrismaClient } from '@prisma/client'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const prisma = new PrismaClient()

export async function loginUser(formData: FormData) {
  const phone = formData.get('phone') as string

  // 1. Basic Validation (Rwanda Phone Format)
  // Remove spaces, check if it starts with 07 and is 10 digits
  const cleanPhone = phone.replace(/\s/g, '') 
  const isValid = /^07\d{8}$/.test(cleanPhone)

  if (!isValid) {
    // In a simple form action, we might just redirect or throw, 
    // but for now, we will just proceed or let the database handle unique constraints.
    // Ideally, you return an error state, but let's keep it simple for the MVP.
    return
  }

  // 2. Find or Create User
  let user = await prisma.user.findUnique({
    where: { phoneNumber: cleanPhone }
  })

  if (!user) {
    user = await prisma.user.create({
      data: {
        phoneNumber: cleanPhone,
        subscription: "FREE"
      }
    })
  }

  // 3. Create Session (Cookie)
  const cookieStore = await cookies()
  cookieStore.set('userId', user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30, // 30 Days
    path: '/',
  })

  // 4. Redirect to Dashboard
  redirect('/')
}