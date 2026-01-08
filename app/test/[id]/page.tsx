import { prisma } from '@/lib/prisma' // Use the shared instance
import { TestInterface } from '@/components/TestInterface'
import { redirect } from 'next/navigation'

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const testId = parseInt(id)

  if (isNaN(testId)) {
    redirect('/')
  }

  // 1. Fetch questions from DB
  const rawQuestions = await prisma.question.findMany({
    where: { testId: testId },
    include: { options: true }
  })

  // 2. Transform data to satisfy TypeScript
  // We convert 'null' text to empty string "" because the DB allows nulls but the UI expects strings
  const questions = rawQuestions.map((q) => ({
    id: q.id,
    text: q.text,
    type: q.type as "text" | "image" | "both", // Cast string to specific literal if needed
    imageUrl: q.imageUrl,
    options: q.options.map((o) => ({
      id: o.id,
      text: o.text || "", // <--- THE FIX: Fallback to empty string if null
      isCorrect: o.isCorrect,
      imageUrl: o.imageUrl
    }))
  }))

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Nta bibazo birimo</h1>
        <p className="text-gray-500">Iki kizamini ntikirashyirwamo ibibazo.</p>
        <a href="/" className="mt-6 text-[#4B3FBE] font-bold hover:underline">Subira Ahabanza</a>
      </div>
    )
  }

  return <TestInterface questions={questions} testId={testId} />
}