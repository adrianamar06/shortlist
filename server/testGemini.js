
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config({ path: '.env.local' })

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

const models = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.7-flash',
  'gemini-2.5-flash-lite'
]

const prompt = `
Extract the company, position, location and skills
from this job description. Return only JSON.

Company: Example Technologies
Position: Software Engineering Intern
Location: Tampa, Florida
Skills: JavaScript, React, Git, Python and SQL.
`

async function testModels() {
  for (const model of models) {
    console.log('\n-------------------------')
    console.log('Testing:', model)

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt
      })

      console.log('SUCCESS!')
      console.log(response.text)
      console.log('\nWorking model:', model)

      return

    } catch (error) {
      console.log('FAILED:', error.status)
      console.log(error.message)
    }
  }

  console.log('\nNone of the tested models worked.')
}

testModels()
