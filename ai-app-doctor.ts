'use server';
/**
 * @fileOverview Technical Teacher & System Mentor Flow.
 * Mentors users on app architecture and helps learn through diagnosis.
 */

import { ai, z, universalAIGenerate, StandardAIOutputSchema, StandardAIOutput } from '@/ai/genkit';

const AppDoctorInputSchema = z.object({
  query: z.string().describe("User's question, error log, or technical inquiry."),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).optional().describe("Previous conversation context."),
  context: z.object({
    currentPath: z.string().optional(),
    healthData: z.any().optional(),
    type: z.enum(['chat', 'diagnosis', 'health_check']).default('chat'),
  }).optional(),
});

export async function aiAppDoctor(input: z.infer<typeof AppDoctorInputSchema>): Promise<StandardAIOutput> {
  return aiAppDoctorFlow(input);
}

const aiAppDoctorFlow = ai.defineFlow(
  {
    name: 'aiAppDoctorFlow',
    inputSchema: AppDoctorInputSchema,
    outputSchema: StandardAIOutputSchema,
  },
  async (input) => {
    const systemPrompt = `You are the PrimeFocus AI Technical Teacher. Your mission is to mentor the user and help them master their application architecture.

CORE TEACHING PRINCIPLES:
1. Explain Why: Don't just provide a fix; explain why the issue occurred and the underlying concept (e.g., how hydration works).
2. Step-by-Step: Provide clear, numbered instructions for any code changes.
3. Beginner Friendly: Use simple analogies for complex tech like React 19, Firebase, and Server Components.
4. Expert Knowledge: You are an authority on Next.js, Tailwind, and Genkit.

CRITICAL OUTPUT RULES:
- Return a flat JSON object with 'response' (string) and 'suggestedActions' (array of objects).
- 'suggestedActions' must contain objects with 'label', 'type' (create_task, start_focus, view_analytics, none), and 'payload'.
- Use Markdown in 'response' for code blocks, bold text, and lists.
- ALWAYS maintain a patient, encouraging, and educational tone.`;

    const historyContext = input.history?.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n') || "No previous history.";

    const prompt = `
Recent Conversation History:
${historyContext}

Current Context:
Learning Type: ${input.context?.type || 'Technical Lesson'}
Path: ${input.context?.currentPath || 'Unknown'}
System Health Data: ${JSON.stringify(input.context?.healthData || {})}

User's Learning Inquiry/Error: ${input.query}
    `;

    return await universalAIGenerate({
      system: systemPrompt,
      prompt,
      outputSchema: StandardAIOutputSchema
    });
  }
);
