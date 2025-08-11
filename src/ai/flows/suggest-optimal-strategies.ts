'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting optimal staking and yield farming strategies.
 *
 * The flow takes into account the user's risk tolerance and investment goals to provide personalized recommendations.
 *
 * @interface SuggestOptimalStrategiesInput - The input type for the suggestOptimalStrategies function.
 * @interface SuggestOptimalStrategiesOutput - The output type for the suggestOptimalStrategies function.
 * @function suggestOptimalStrategies - The main function that triggers the flow and returns the strategy suggestions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalStrategiesInputSchema = z.object({
  riskTolerance: z
    .enum(['low', 'medium', 'high'])
    .describe('The user’s risk tolerance: low, medium, or high.'),
  investmentGoals: z
    .string()
    .describe(
      'The user’s investment goals, e.g., long-term growth, income generation.'
    ),
  availableTokens: z
    .string()
    .describe(
      'A list of tokens the user has available for staking/farming, comma separated'
    ),
});
export type SuggestOptimalStrategiesInput = z.infer<
  typeof SuggestOptimalStrategiesInputSchema
>;

const SuggestOptimalStrategiesOutputSchema = z.object({
  strategySuggestions: z
    .string()
    .describe(
      'A list of suggested staking/farming strategies tailored to the user’s risk tolerance and investment goals.'
    ),
  rationale: z
    .string()
    .describe(
      'The AI’s reasoning for suggesting the given strategies, including consideration of real-time market data and protocol security.'
    ),
});
export type SuggestOptimalStrategiesOutput = z.infer<
  typeof SuggestOptimalStrategiesOutputSchema
>;

export async function suggestOptimalStrategies(
  input: SuggestOptimalStrategiesInput
): Promise<SuggestOptimalStrategiesOutput> {
  return suggestOptimalStrategiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalStrategiesPrompt',
  input: {schema: SuggestOptimalStrategiesInputSchema},
  output: {schema: SuggestOptimalStrategiesOutputSchema},
  prompt: `You are an AI assistant that specializes in providing optimal staking and yield farming strategies based on a user's risk tolerance, investment goals, and available tokens.

  Consider real-time market data, APY fluctuations, and protocol security audits to formulate your suggestions.

  Risk Tolerance: {{{riskTolerance}}}
  Investment Goals: {{{investmentGoals}}}
  Available Tokens: {{{availableTokens}}}

  Provide a list of strategy suggestions and a rationale for each suggestion.
  Be concise and to the point.
  Format the suggested strategies as a list.
  `,
});

const suggestOptimalStrategiesFlow = ai.defineFlow(
  {
    name: 'suggestOptimalStrategiesFlow',
    inputSchema: SuggestOptimalStrategiesInputSchema,
    outputSchema: SuggestOptimalStrategiesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
