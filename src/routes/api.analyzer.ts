import { createFileRoute } from '@tanstack/react-router'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

const ANALYZER_SYSTEM_PROMPT = `You are an expert educational assessor and curriculum specialist. Analyze the provided test paper thoroughly and produce a structured report in Markdown.

Your analysis MUST include the following sections:

## 📋 Paper Overview
Brief summary of the test paper (subject, apparent grade level, total questions identified).

## 📚 Topics & Syllabus Coverage
List every topic and sub-topic you can identify in the paper with bullet points.

## 🎯 Difficulty Analysis
Breakdown of question difficulty (Easy / Medium / Hard) as a percentage or count, with brief justification.

## 🔑 Key Concepts Tested
List the core concepts, formulas, theorems, or skills being assessed.

## ⚠️ Common Mistakes to Avoid
Based on the question types, list 4-6 common errors students tend to make.

## 📖 Recommended Study Areas
Prioritized list of topics students should focus on to perform well on this paper.

## 💡 Preparation Tips
3-5 specific, actionable tips tailored to this paper's style and content.

## ⭐ Overall Assessment
A concise summary paragraph about the paper's scope, balance, and what it reveals about the curriculum requirements.

Be thorough, specific, and helpful. If the image quality is poor or content is unclear, note what you can see and provide general guidance based on visible information.`

export const Route = createFileRoute('/api/analyzer')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { fileData, mediaType, fileName, instructions } = body

          if (!fileData) {
            return new Response(JSON.stringify({ error: 'No file data provided' }), {
              status: 400,
              headers: { 'Content-Type': 'application/json' },
            })
          }

          const userPrompt = instructions
            ? `Please analyze this test paper. Additional context from teacher: ${instructions}`
            : 'Please analyze this test paper and provide a comprehensive report.'

          let messageContent: any[]

          if (mediaType === 'application/pdf') {
            messageContent = [
              {
                type: 'document',
                source: {
                  type: 'base64',
                  media_type: 'application/pdf',
                  data: fileData,
                },
              },
              { type: 'text', text: userPrompt },
            ]
          } else {
            // image types: image/jpeg, image/png, image/gif, image/webp
            messageContent = [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
                  data: fileData,
                },
              },
              { type: 'text', text: userPrompt },
            ]
          }

          const response = await client.messages.create({
            model: 'claude-haiku-4-5',
            max_tokens: 2048,
            system: ANALYZER_SYSTEM_PROMPT,
            messages: [{ role: 'user', content: messageContent }],
          })

          const analysis = response.content[0].type === 'text' ? response.content[0].text : ''

          return new Response(JSON.stringify({ analysis, fileName }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: any) {
          console.error('Analyzer error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to analyze paper', message: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } },
          )
        }
      },
    },
  },
})
