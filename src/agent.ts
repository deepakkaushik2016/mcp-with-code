/**
 * Agent
 * Uses Claude to generate code that utilizes MCP tools
 */

import Anthropic from '@anthropic-ai/sdk';
import { generateToolsDescription } from './discovery.js';
import { executeCode, validateCode } from './executor.js';

export interface AgentConfig {
  apiKey: string;
  model?: string;
}

export interface AgentResponse {
  message: string;
  generatedCode?: string;
  executionResult?: any;
  error?: string;
}

export class Agent {
  private client: Anthropic;
  private model: string;
  private conversationHistory: Anthropic.MessageParam[] = [];

  constructor(config: AgentConfig) {
    this.client = new Anthropic({
      apiKey: config.apiKey
    });
    this.model = config.model || 'claude-3-5-sonnet-20241022';
  }

  /**
   * Process a user message and generate/execute code
   */
  async processMessage(userMessage: string): Promise<AgentResponse> {
    try {
      // Get available tools description
      const toolsDescription = await generateToolsDescription();

      // Build system prompt
      const systemPrompt = `You are an AI agent that helps users by writing TypeScript code that uses available MCP (Model Context Protocol) tools.

${toolsDescription}

When the user asks you to do something, you should:
1. Analyze what MCP tools are needed
2. Write TypeScript code that imports and uses those tools
3. Return ONLY the code, wrapped in a typescript code block

Important guidelines:
- Import tools from their server paths (e.g., import { getWeather } from './servers/weather/index.js')
- Write async/await code since all MCP functions are async
- Return the final result from your code
- Keep code simple and focused on the task
- Handle errors appropriately
- Do NOT include explanations outside the code block
- The code will be executed automatically

Example:
User: "Get the weather in San Francisco and calculate the temperature in Fahrenheit"

\`\`\`typescript
import { getWeather } from './servers/weather/index.js';
import { multiply, add } from './servers/calculator/index.js';

const weather = await getWeather('San Francisco');
const fahrenheit = await add(await multiply(weather.temperature, 9/5), 32);

return {
  city: weather.city,
  celsius: weather.temperature,
  fahrenheit: Math.round(fahrenheit * 100) / 100,
  condition: weather.condition
};
\`\`\``;

      // Add user message to conversation
      this.conversationHistory.push({
        role: 'user',
        content: userMessage
      });

      // Call Claude
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: this.conversationHistory
      });

      // Extract the assistant's response
      const assistantMessage = response.content[0];
      if (assistantMessage.type !== 'text') {
        throw new Error('Unexpected response type from Claude');
      }

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: assistantMessage.text
      });

      // Extract code from response
      const code = this.extractCode(assistantMessage.text);

      if (!code) {
        return {
          message: assistantMessage.text,
          error: 'No code block found in response'
        };
      }

      console.log('\n=== Generated Code ===');
      console.log(code);
      console.log('=====================\n');

      // Validate code
      const validation = validateCode(code);
      if (!validation.valid) {
        return {
          message: 'Code validation failed',
          generatedCode: code,
          error: validation.error
        };
      }

      // Execute code
      console.log('Executing generated code...\n');
      const executionResult = await executeCode(code);

      if (!executionResult.success) {
        return {
          message: 'Code execution failed',
          generatedCode: code,
          error: executionResult.error
        };
      }

      // Print logs
      if (executionResult.logs.length > 0) {
        console.log('=== Execution Logs ===');
        executionResult.logs.forEach(log => console.log(log));
        console.log('====================\n');
      }

      return {
        message: 'Code executed successfully',
        generatedCode: code,
        executionResult: executionResult.output
      };
    } catch (error: any) {
      console.error('Agent error:', error);
      return {
        message: 'Agent encountered an error',
        error: error.message
      };
    }
  }

  /**
   * Extract TypeScript code from markdown code blocks
   */
  private extractCode(text: string): string | null {
    const codeBlockRegex = /```(?:typescript|ts)\n([\s\S]*?)```/;
    const match = text.match(codeBlockRegex);

    if (match && match[1]) {
      return match[1].trim();
    }

    return null;
  }

  /**
   * Reset conversation history
   */
  resetConversation(): void {
    this.conversationHistory = [];
  }

  /**
   * Get conversation history
   */
  getConversationHistory(): Anthropic.MessageParam[] {
    return [...this.conversationHistory];
  }
}
