import { genkit, z } from 'genkit';
import { config } from 'dotenv';
import { googleAI } from '@genkit-ai/google-genai';

// Ensure environment variables are loaded immediately
config();
config({ path: '.env.local' });

const g = global as any;

export const ai = g.ai || (g.ai = genkit({
  plugins: [googleAI()],
}));

export { z };

/**
 * Unified Production Schema.
 * ALL AI features must return this exact structure.
 */
export const StandardAIOutputSchema = z.object({
  response: z.string().describe("The main response text, formatted as a single string with markdown/newlines as needed."),
  imageUrl: z.string().optional().describe("Data URI of a generated image, if applicable."),
  suggestedActions: z.array(z.object({
    label: z.string(),
    type: z.enum(['create_task', 'start_focus', 'view_analytics', 'none']),
    payload: z.any().optional(),
  })).optional(),
});

export type StandardAIOutput = z.infer<typeof StandardAIOutputSchema>;

interface GenerateOptions {
  prompt: string;
  system?: string;
  outputSchema?: any;
  media?: { url: string; contentType: string }[];
  model?: string;
}

// Simple in-memory cache for repeated queries to improve speed and reduce costs
const AI_CACHE = new Map<string, { data: StandardAIOutput; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 15; // 15 minute cache for identical prompts

/**
 * Universal AI Generation Service via OpenRouter.
 * Features strict JSON enforcement, multi-model fallback, and intelligent caching.
 * Optimized for gpt-4o-mini (low latency).
 */
export async function universalAIGenerate({
  prompt,
  system,
  outputSchema = StandardAIOutputSchema,
  media,
  model = "openai/gpt-4o-mini", // Use high-speed mini model by default
}: GenerateOptions): Promise<StandardAIOutput> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey || apiKey.trim() === "" || apiKey.includes('YOUR_')) {
    return {
      response: "Neural Link Blocked: OPENROUTER_API_KEY is missing. Please configure your production environment variables to continue our lesson.",
      suggestedActions: [{ label: "Verify Setup", type: "none", payload: {} }]
    };
  }

  // Generate a cache key based on prompt and system
  const cacheKey = JSON.stringify({ prompt, system, model, hasMedia: !!media });
  const cached = AI_CACHE.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
    return cached.data;
  }

  const finalSystem = `${system || "You are the PrimeFocus AI Teacher, a helpful and patient mentor."}
  
CRITICAL SCHEMA ENFORCEMENT:
You MUST return a flat JSON object. 
DO NOT wrap the JSON in markdown code blocks.
The 'response' field must be a string containing your full answer (Markdown allowed inside).
The 'suggestedActions' field MUST be an array of objects. NEVER an array of strings.

Each action object must have:
- 'label': (string)
- 'type': 'create_task', 'start_focus', 'view_analytics', or 'none'
- 'payload': (object, optional)

Required JSON Format: 
{
  "response": "Detailed answer here...",
  "suggestedActions": [
    { "label": "Action Title", "type": "none", "payload": {} }
  ]
}`;

  const modelsToTry = [model, "meta-llama/llama-3.1-8b-instruct:free"];
  let lastError: any = null;

  for (const targetModel of modelsToTry) {
    try {
      const result = await executeRequest(targetModel, apiKey, { prompt, system: finalSystem, outputSchema, media });
      
      // Store in cache for future identical requests
      AI_CACHE.set(cacheKey, { data: result, timestamp: Date.now() });
      
      return result;
    } catch (e: any) {
      lastError = e;
      console.warn(`[Neural Link] Model ${targetModel} failed: ${e.message}. Trying fallback...`);
      if (e.message.includes("401") || e.message.includes("402")) break;
      continue;
    }
  }

  return {
    response: `Neural Link Error: ${lastError?.message || "All models failed to respond. Please check your OpenRouter link."}`,
    suggestedActions: []
  };
}

async function executeRequest(targetModel: string, apiKey: string, options: Omit<GenerateOptions, 'model'>) {
  const { prompt, system, media } = options;
  const controller = new AbortController();
  // 45s timeout for enterprise responsiveness
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://primefocus.ai",
        "X-Title": "PrimeFocus AI"
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: targetModel,
        messages: [
          ...(system ? [{ role: "system", content: system }] : []),
          { 
            role: "user", 
            content: media 
              ? [
                  { type: "text", text: prompt },
                  ...media.map(m => ({ 
                    type: "image_url", 
                    image_url: { url: m.url } 
                  }))
                ]
              : prompt 
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenRouter Error (${response.status}): ${errText}`);
    }

    const result = await response.json();
    const content = result.choices[0]?.message?.content;
    
    if (!content) throw new Error("Empty neural response.");

    try {
      const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
      const parsed = JSON.parse(cleanContent);
      
      // Secondary validation and repair layer
      let finalResponse = parsed.response || "";
      let finalActions = Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : [];

      // If response is missing but other logical keys exist, migrate them
      if (!finalResponse) {
        const potentialContent = parsed.suggestions || parsed.tasks || parsed.email_draft || parsed.data || parsed.content || parsed;
        finalResponse = typeof potentialContent === 'string' ? potentialContent : JSON.stringify(potentialContent, null, 2);
      }

      // Repair suggestedActions if they are strings
      finalActions = finalActions.map((action: any) => {
        if (typeof action === 'string') {
          return { label: action, type: 'none', payload: {} };
        }
        if (typeof action === 'object' && action !== null) {
          return {
            label: action.label || "Action",
            type: ['create_task', 'start_focus', 'view_analytics', 'none'].includes(action.type) ? action.type : 'none',
            payload: action.payload || {}
          };
        }
        return { label: "View Details", type: "none", payload: {} };
      });
      
      return {
        response: finalResponse,
        suggestedActions: finalActions,
        imageUrl: parsed.imageUrl
      };
    } catch (e) {
      // Fallback for plain text responses that failed to parse as JSON
      return { response: content, suggestedActions: [] };
    }
  } catch (e: any) {
    clearTimeout(timeout);
    if (e.name === 'AbortError') {
      throw new Error("Neural timeout: The AI service took too long to respond. Please try again with a shorter prompt.");
    }
    throw e;
  }
}
