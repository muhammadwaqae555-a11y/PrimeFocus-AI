'use server';
/**
 * @fileOverview A Genkit flow for generating a personalized daily work plan via OpenRouter.
 */

import { ai, z, universalAIGenerate, StandardAIOutputSchema, StandardAIOutput } from '@/ai/genkit';

export async function aiDailyPlanGeneration(input: {
  pendingTasks: any[];
  upcomingGoals: any[];
  currentDate: string;
  userPreferences?: string;
}): Promise<StandardAIOutput> {
  return aiDailyPlanGenerationFlow(input);
}

const aiDailyPlanGenerationFlow = ai.defineFlow(
  {
    name: 'aiDailyPlanGenerationFlow',
    inputSchema: z.object({
      pendingTasks: z.array(z.any()),
      upcomingGoals: z.array(z.any()),
      currentDate: z.string(),
      userPreferences: z.string().optional(),
    }),
    outputSchema: StandardAIOutputSchema,
  },
  async (input) => {
    const systemPrompt = `You are an AI Executive Coach. Create a high-performance daily execution plan. 
    
Categorize tasks into 'Critical Path', 'Deep Work', and 'Administrative'. Provide time-blocking suggestions. 

CRITICAL OUTPUT RULES:
- Return a flat JSON object.
- 'response': Entire formatted plan as a single string.
- 'suggestedActions': Array of objects with { "label": string, "type": "create_task" | "start_focus" | "view_analytics" | "none", "payload": object }.
- NEVER return an array of strings for actions.`;

    const prompt = `
      Today's Date: ${input.currentDate}
      Pending Tasks: ${JSON.stringify(input.pendingTasks)}
      Strategic Goals: ${JSON.stringify(input.upcomingGoals)}
      User Preferences: ${input.userPreferences || 'Standard High-Performance'}
    `;

    return await universalAIGenerate({
      system: systemPrompt,
      prompt,
      outputSchema: StandardAIOutputSchema
    });
  }
);
