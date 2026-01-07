'use server'

import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers' // <--- New Import

const prisma = new PrismaClient()

export async function submitTest(testId: number, userAnswers: Record<number, number>) {
  
  // 1. GET THE REAL USER FROM COOKIE
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  // Security: If they somehow submitted without being logged in, send them to login
  if (!userId) {
    redirect('/login')
  }

  // 2. Fetch Correct Answers from DB
  const questions = await prisma.question.findMany({
    where: { testId: testId },
    include: { options: true }
  })

  // 3. Calculate Score
  let score = 0
  questions.forEach(question => {
    const selectedOptionId = userAnswers[question.id]
    if (selectedOptionId) {
      const correctOption = question.options.find(o => o.isCorrect)
      if (correctOption && correctOption.id === selectedOptionId) {
        score++
      }
    }
  })

  const passed = score >= 12 

  // 4. Save Attempt to the REAL User
  await prisma.testAttempt.create({
    data: {
      userId: userId, // <--- Now uses the logged-in user's ID
      testId: testId,
      score: score,
      passed: passed,
      status: "COMPLETED"
    }
  })

  // 5. Redirect to Result Page
  redirect(`/test/${testId}/result?score=${score}&passed=${passed}`)
}