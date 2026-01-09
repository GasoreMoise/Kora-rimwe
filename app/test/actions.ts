'use server'

import { prisma } from '@/lib/prisma' 
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function submitTest(testId: number, userAnswers: Record<number, number>) {
  
  // 1. GET USER
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) redirect('/login')

  // 2. CALCULATE SCORE
  const questions = await prisma.question.findMany({
    where: { testId: testId },
    include: { options: true }
  })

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

  // 3. SAVE TO 'TestResult' (This is the fix!)
  await prisma.testResult.create({
    data: {
      userId: userId,
      testId: testId,
      score: score,
      passed: passed
    }
  })

  // 4. UPDATE DASHBOARD IMMEDIATELY
  revalidatePath('/dashboard')

  // 5. REDIRECT
  redirect(`/test/${testId}/result?score=${score}&passed=${passed}`)
}