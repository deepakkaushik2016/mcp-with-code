/**
 * MCP Agent Code Generator
 * Main entry point demonstrating agent-generated code execution with MCPs
 */

import 'dotenv/config';
import { Agent } from './agent.js';
import { discoverTools } from './discovery.js';
import * as readline from 'readline';

async function main() {
  console.log('='.repeat(60));
  console.log('MCP Agent Code Generator - Hello World Demo');
  console.log('='.repeat(60));
  console.log();

  // Check for API key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('Error: ANTHROPIC_API_KEY not found in environment');
    console.error('Please create a .env file with your API key');
    console.error('Example: ANTHROPIC_API_KEY=sk-ant-...');
    process.exit(1);
  }

  // Discover available tools
  console.log('Discovering available MCP tools...');
  const tools = await discoverTools();
  console.log(`Found ${tools.length} tools across ${new Set(tools.map(t => t.server)).size} servers:\n`);

  tools.forEach(tool => {
    console.log(`  - ${tool.server}/${tool.name}(${tool.parameters.join(', ')})`);
    console.log(`    ${tool.description}\n`);
  });

  console.log('='.repeat(60));
  console.log();

  // Initialize agent
  const agent = new Agent({ apiKey });

  // Example mode or interactive mode
  const args = process.argv.slice(2);
  const isInteractive = args.includes('--interactive') || args.includes('-i');

  if (isInteractive) {
    await runInteractiveMode(agent);
  } else {
    await runExamples(agent);
  }
}

/**
 * Run predefined examples
 */
async function runExamples(agent: Agent) {
  const examples = [
    "Get the weather in San Francisco and convert the temperature to Fahrenheit",
    "Calculate 15 * 8 + 42 and then divide by 2",
    "Get the weather forecast for New York for 3 days and save it to a file called 'forecast.txt'",
    "List all files in the workspace"
  ];

  console.log('Running example queries...\n');

  for (let i = 0; i < examples.length; i++) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Example ${i + 1}: ${examples[i]}`);
    console.log('='.repeat(60));

    const response = await agent.processMessage(examples[i]);

    if (response.error) {
      console.log('\n❌ Error:', response.error);
    } else {
      console.log('\n✅ Result:');
      console.log(JSON.stringify(response.executionResult, null, 2));
    }

    // Small delay between examples
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n' + '='.repeat(60));
  console.log('Examples completed!');
  console.log('\nTry interactive mode with: npm run dev -- --interactive');
  console.log('='.repeat(60));
}

/**
 * Run interactive mode
 */
async function runInteractiveMode(agent: Agent) {
  console.log('Interactive Mode');
  console.log('Type your requests or "exit" to quit\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (prompt: string): Promise<string> => {
    return new Promise(resolve => {
      rl.question(prompt, resolve);
    });
  };

  while (true) {
    const userInput = await question('\n> ');

    if (!userInput.trim()) {
      continue;
    }

    if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
      console.log('Goodbye!');
      rl.close();
      break;
    }

    if (userInput.toLowerCase() === 'reset') {
      agent.resetConversation();
      console.log('Conversation reset.');
      continue;
    }

    const response = await agent.processMessage(userInput);

    if (response.error) {
      console.log('\n❌ Error:', response.error);
    } else {
      console.log('\n✅ Result:');
      console.log(JSON.stringify(response.executionResult, null, 2));
    }
  }
}

// Run the application
main().catch(console.error);
