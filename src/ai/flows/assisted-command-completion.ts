'use server';

/**
 * @fileOverview This file implements the AssistedCommandCompletion flow, which provides command suggestions
 * based on the user's input in the CLI. It exports the `getCommandSuggestions` function,
 * the `CommandSuggestionsInput` type, and the `CommandSuggestionsOutput` type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CommandSuggestionsInputSchema = z.object({
  partialCommand: z.string().describe('The partial command entered by the user in the CLI.'),
  context: z
    .string()
    .optional()
    .describe('Additional context about the current state of the virtual OS.'),
});

export type CommandSuggestionsInput = z.infer<typeof CommandSuggestionsInputSchema>;

const CommandSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of command suggestions based on the input.'),
});

export type CommandSuggestionsOutput = z.infer<typeof CommandSuggestionsOutputSchema>;

export async function getCommandSuggestions(input: CommandSuggestionsInput): Promise<CommandSuggestionsOutput> {
  return assistedCommandCompletionFlow(input);
}

const assistedCommandCompletionPrompt = ai.definePrompt({
  name: 'assistedCommandCompletionPrompt',
  input: {schema: CommandSuggestionsInputSchema},
  output: {schema: CommandSuggestionsOutputSchema},
  prompt: `You are a helpful assistant that suggests commands for a virtual operating system's command-line interface (CLI).

  The user has entered the following partial command:
  {{partialCommand}}

  Here is some context about the current state of the virtual OS (if available):
  {{#if context}}
    {{context}}
  {{else}}
    No context available.
  {{/if}}

  Suggest a list of possible commands that the user might be trying to type, based on the partial command and context.
  Return the suggestions as a JSON array of strings.
  Do not provide any explanation, just return a plain JSON array.
  The commands available are ls, cd, mkdir, rm, edit, and run.
  If the context contains directory or file information, consider prioritizing suggestions that are relevant to the available files or directories.
  `,
});

const assistedCommandCompletionFlow = ai.defineFlow(
  {
    name: 'assistedCommandCompletionFlow',
    inputSchema: CommandSuggestionsInputSchema,
    outputSchema: CommandSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await assistedCommandCompletionPrompt(input);
    return output!;
  }
);
