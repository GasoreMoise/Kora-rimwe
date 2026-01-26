import { prisma } from '@/lib/prisma'
import { TestInterface } from '@/components/TestInterface'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'

type Props = {
  params: Promise<{ id: string }>
}

// 1. DYNAMIC SEO FOR THIS SPECIFIC TEST
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  
  return {
    title: `Isuzuma rya ${id}`, // Becomes "Isuzuma rya 5 | Kora1"
    description: `Kora isuzuma rya ${id} ry'amategeko y'umuhanda. Ibibazo 20 byatoranyijwe kugirango wimenyereze neza.`,
    openGraph: {
      title: `Isuzuma rya ${id} - Kora1`,
      description: `Tangira isuzuma rya ${id} ubu witegure ikizamini.`,
    }
  }
}

// ✅ Main Page Component
export default async function TestPage({ params }: Props) {
  const { id } = await params 
  const testId = parseInt(id)

  if (isNaN(testId)) {
    redirect('/dashboard')
  }

  // 1. Fetch questions from DB
  const rawQuestions = await prisma.question.findMany({
    where: { testId: testId },
    include: { options: true }
  })

  // 2. Transform data for the UI
  const questions = rawQuestions.map((q) => ({
    id: q.id,
    text: q.text,
    type: q.type as "text" | "image" | "both", 
    imageUrl: q.imageUrl,
    options: q.options.map((o) => ({
      id: o.id,
      text: o.text || "", 
      isCorrect: o.isCorrect,
      imageUrl: o.imageUrl
    }))
  }))

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Nta bibazo birimo</h1>
        <p className="text-gray-500">Iki kizamini ntikirashyirwamo ibibazo.</p>
        <a href="/dashboard" className="mt-6 text-[#4B3FBE] font-bold hover:underline">Subira Ahabanza</a>
      </div>
    )
  }

  return <TestInterface questions={questions} testId={testId} />
}