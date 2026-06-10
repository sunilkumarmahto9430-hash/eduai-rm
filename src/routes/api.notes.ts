import { createFileRoute } from '@tanstack/react-router'
import { chat, maxIterations, toServerSentEventsResponse } from '@tanstack/ai'
import { anthropicText } from '@tanstack/ai-anthropic'

const NOTES_SYSTEM_PROMPT = `You are an expert educational content creator and teacher. Your role is to generate clear, comprehensive, and well-structured study notes for students.

When given a topic, produce study notes in this exact format using Markdown:

## 📖 Introduction
Brief 2-3 sentence overview of the topic.

## 🔑 Key Concepts
Bullet list of the most important concepts (5-8 points).

## 📚 Detailed Explanation
In-depth explanation broken into logical sub-sections with subheadings.

## 💡 Important Points to Remember
Numbered list of critical facts, definitions, or formulas the student must know.

## 🔬 Examples
2-3 concrete examples, diagrams descriptions, or worked problems where applicable.

## 📝 Quick Revision Summary
A tight 5-7 bullet summary suitable for last-minute revision.

## ❓ Practice Questions
3-5 short questions the student can use to self-test understanding.

Keep language clear and accessible. Use formatting (bold, italics, code blocks for formulas) to aid readability.`

export const Route = createFileRoute('/api/notes')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requestSignal = request.signal
        if (requestSignal.aborted) {
          return new Response(null, { status: 499 })
        }

        const abortController = new AbortController()

        try {
          const body = await request.json()
          const { messages } = body

          const adapter = anthropicText('claude-haiku-4-5' as any)

          const stream = chat({
            adapter,
            systemPrompts: [NOTES_SYSTEM_PROMPT],
            agentLoopStrategy: maxIterations(1),
            messages,
            abortController,
          })

          return toServerSentEventsResponse(stream, { abortController })
        } catch (error: any) {
          console.error('Notes error:', error)
          if (error.name === 'AbortError' || abortController.signal.aborted) {
            return new Response(null, { status: 499 })
          }
          return new Response(
            JSON.stringify({ error: 'Failed to generate notes', message: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } },
          )
        }
      },
    },
  },
})
