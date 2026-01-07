import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

// 1. THIS IS YOUR EXACT STORAGE URL
// We constructed this by combining your Project URL with the storage path pattern.
const STORAGE_BASE_URL = "https://omddwexbakmlatfsowph.supabase.co/storage/v1/object/public/images/"

async function main() {
  console.log('🌱 Starting seed...')

  // 2. Read the JSON file
  // Make sure 'final_questions.json' is inside the 'prisma' folder
  const filePath = path.join(__dirname, 'final_questions.json')
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Error: Could not find file at ${filePath}`)
    console.error('   Please copy final_questions.json into the prisma/ folder.')
    process.exit(1)
  }

  const rawData = fs.readFileSync(filePath, 'utf-8')
  const questions = JSON.parse(rawData)

  console.log(`📦 Found ${questions.length} questions to import.`)

  // 3. Clear existing data to prevent duplicates
  // We delete Options first because they belong to Questions (Foreign Key constraint)
  await prisma.option.deleteMany({})
  await prisma.question.deleteMany({})
  console.log('🧹 Cleared existing database.')

  // 4. Insert Questions Loop
  let count = 0
  for (const q of questions) {
    
    // Logic: If the JSON says "q42_img0.png", we turn it into "https://.../q42_img0.png"
    let qImageUrl = null
    if (q.imageUrl) {
        qImageUrl = `${STORAGE_BASE_URL}${q.imageUrl}`
    }

    // Logic: Process Options similarly
    const optionsData = q.options.map((opt: any) => {
        let optImageUrl = null
        if (opt.image) {
            optImageUrl = `${STORAGE_BASE_URL}${opt.image}`
        }
        
        // Handle potentially empty text for image-only options
        const textContent = opt.text ? opt.text : ""

        return {
            text: textContent,
            imageUrl: optImageUrl,
            isCorrect: opt.isCorrect
        }
    })

    // Database Insert
    await prisma.question.create({
      data: {
        id: q.db_id, // We use the ID from the JSON to keep the specific order (1-396)
        text: q.text,
        imageUrl: qImageUrl,
        type: q.type === "IMAGE_Q" ? "IMAGE_Q" : (q.type === "IMAGE_OPT" ? "IMAGE_OPT" : "TEXT"),
        testId: q.testId,
        options: {
            create: optionsData
        }
      }
    })
    
    count++
    if (count % 50 === 0) process.stdout.write('.') // Progress dots
  }

  console.log(`\n✅ Seeding finished. Inserted ${count} questions.`)
}

main()
  .catch((e) => {
    console.error("\n❌ Seeding Failed:")
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })