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

  // 2. OPTIMIZATION: Fetch User & Questions in Parallel
  // We select only what is strictly needed to speed up the process.
  const [user, questions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: { 
        subscription: true, // Check for active plan
        // Check if they have already done Test 1 (for the free logic)
        testResults: { where: { testId: 1 }, select: { id: true } } 
      }
    }),
    prisma.question.findMany({
      where: { testId: testId },
      // Only fetch ID and the correct option ID (massive reduction in data transfer)
      select: { 
        id: true, 
        options: { 
            where: { isCorrect: true }, 
            select: { id: true } 
        } 
      } 
    })
  ])

  if (!user) redirect('/login')

  // 3. VALIDATE ACCESS (Backend Security)
  const isAdmin = user.role === 'ADMIN'
  const hasActiveSub = user.subscription && user.subscription.expiresAt > new Date()

  // DEFINE LIMITS (Must match Dashboard logic)
  const PLAN_LIMITS: Record<string, number> = {
    DAILY: 6,     // 1/3 of tests
    WEEKLY: 10,   // 1/2 of tests
    MONTHLY: 20,  // All tests
    ONE_TIME: 20  // Can pick any, consumed after use
  }
  
  // If not admin, strictly enforce limits
  if (!isAdmin) {
      if (hasActiveSub && user.subscription) {
         // Check if the requested test is within their plan's limit
         const planType = user.subscription.planType
         const limit = PLAN_LIMITS[planType] || 0
         
         if (testId > limit) {
           return { error: `Ifatabuguzi ryawe rigarukira ku isuzuma rya ${limit}. Ongera ifatabuguzi kugirango ukore irikurikira.` }
         }
      } else {
         // No active sub: Check Free Test logic
         if (testId === 1) {
            // If they already have a result for Test 1, they are blocked.
            if (user.testResults.length > 0) {
               return { error: "Wamaze gukora igerageza. Ishyura ukomeze." }
            }
         } else {
            // Trying to do Test 2-20 without sub
            return { error: "Ntabwo ufunguriye gukora iki kizamini." }
         }
      }
  }

  // 4. CALCULATE SCORE (Optimized Loop)
  let score = 0
  questions.forEach(q => {
    // We only fetched the ONE correct option, so it's always at index 0
    const correctOptionId = q.options[0]?.id 
    if (userAnswers[q.id] === correctOptionId) {
      score++
    }
  })

  const passed = score >= 12 

  // 5. SAVE RESULT & CONSUME "ONE_TIME" SUBSCRIPTION
  // Use a transaction to ensure both happen or neither happens
  await prisma.$transaction(async (tx) => {
    // A. Save Result
    await tx.testResult.create({
      data: {
        userId: userId,
        testId: testId,
        score: score,
        passed: passed
      }
    })

    // B. Consume Subscription (If Plan is 'ONE_TIME' and not Admin)
    if (!isAdmin && user.subscription?.planType === 'ONE_TIME') {
      await tx.subscription.delete({
        where: { userId: userId }
      })
    }
  })

  // 6. UPDATE DASHBOARD & REDIRECT
  revalidatePath('/dashboard')
  redirect(`/test/${testId}/result?score=${score}&passed=${passed}`)
}