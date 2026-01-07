import { PrismaClient } from '@prisma/client'
// FIX: Use curly braces { } for named import
import { TestInterface } from '@/components/TestInterface' 
import { notFound } from 'next/navigation'

const prisma = new PrismaClient()

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  
  // 1. Await the params (Next.js 15/16 Requirement)
  const resolvedParams = await params
  const testId = parseInt(resolvedParams.id)

  if (isNaN(testId)) return notFound()

  // 2. Fetch Questions
  const questions = await prisma.question.findMany({
    where: {
      testId: testId
    },
    include: {
      options: true
    },
    orderBy: {
      id: 'asc'
    }
  })

  // 3. Validation
  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4 p-10 text-center bg-gray-50">
        <h1 className="text-2xl font-bold text-red-600">Test Not Found</h1>
        <p className="text-gray-600">
          We could not find any questions for Test <span className="font-mono font-bold">{testId}</span>.
        </p>
        <a href="/" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Go Back Home
        </a>
      </div>
    )
  }

  // 4. Render Interface
  return (
    <TestInterface 
      testId={testId} 
      questions={questions} 
    />
  )
}