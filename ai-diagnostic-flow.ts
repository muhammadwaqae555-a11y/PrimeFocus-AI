'use server';
/**
 * @fileOverview A diagnostic flow to verify production OpenRouter connectivity.
 */

import { ai, universalAIGenerate, z } from '@/ai/genkit';

const DiagnosticInputSchema = z.object({
  ping: z.string().default('Neural Handshake'),
});
export type DiagnosticInput = z.infer<typeof DiagnosticInputSchema>;

const DiagnosticOutputSchema = z.object({
  status: z.enum(['Connected', 'Key Missing', 'Invalid Key', 'Connection Error']),
  details: z.string().describe('Detailed explanation of the connection status.'),
  envCheck: z.object({
    keyDetected: z.boolean(),
    keyLength: z.number(),
    maskedKey: z.string(),
  }),
  timestamp: z.string(),
});
export type DiagnosticOutput = z.infer<typeof DiagnosticOutputSchema>;

export async function aiDiagnosticCheck(input: DiagnosticInput = { ping: 'Neural Handshake' }): Promise<DiagnosticOutput> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const keyDetected = !!(apiKey && apiKey.trim().length > 0 && !apiKey.includes('YOUR_'));
  const keyLength = apiKey?.length || 0;
  const maskedKey = keyDetected ? `${apiKey!.substring(0, 4)}...${apiKey!.substring(keyLength - 4)}` : "None";

  const envCheck = { keyDetected, keyLength, maskedKey };

  if (!keyDetected) {
    return {
      status: 'Key Missing',
      details: 'OPENROUTER_API_KEY is not set or is a placeholder in your environment variables.',
      envCheck,
      timestamp: new Date().toISOString(),
    };
  }

  try {
    // Real API handshake test
    const result = await universalAIGenerate({
      system: "You are a diagnostic assistant. Respond with 'Neural Link Established' and nothing else.",
      prompt: `Connection test: ${input.ping}`,
    });
    
    const details = result.response || 'Link Verified';

    return {
      status: 'Connected',
      details: details,
      envCheck,
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    return {
      status: 'Connection Error',
      details: error.message || 'The OpenRouter endpoint rejected the request. Check your key and credits.',
      envCheck,
      timestamp: new Date().toISOString(),
    };
  }
}

const aiDiagnosticFlow = ai.defineFlow(
  {
    name: 'aiDiagnosticFlow',
    inputSchema: DiagnosticInputSchema,
    outputSchema: DiagnosticOutputSchema,
  },
  async (input) => {
    return aiDiagnosticCheck(input);
  }
);
