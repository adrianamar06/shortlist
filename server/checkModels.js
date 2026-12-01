
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config({ path: '.env.local' })

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

async function checkModels() {
  try {
    const models = await ai.models.list()

    console.log('\nAvailable Gemini models:\n')

    for await (const model of models) {
      if (
        model.supportedActions?.includes('generateContent')
      ) {
        console.log(model.name)
      }
    }

  } catch (error) {
    console.error('Error:', error.message)
  }
}

checkModels()
