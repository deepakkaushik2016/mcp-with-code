# MCP Agent Code Generator

A hello-world demonstration of agent-generated code execution with Model Context Protocol (MCP) servers, inspired by [Anthropic's blog post on Code Execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp).

## Overview

This project demonstrates how an AI agent can:
1. Discover available MCP tools from multiple servers
2. Generate TypeScript code based on natural language requests
3. Execute the generated code to utilize multiple MCPs
4. Return results to the user

Instead of directly invoking tools, the agent writes code that imports and uses MCP functions, allowing for complex data processing and multi-tool orchestration.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Input                          │
│           "Get weather in SF and convert to °F"             │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                      Agent (Claude)                         │
│  - Discovers available MCP tools                            │
│  - Generates TypeScript code to accomplish task             │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                   Generated Code                            │
│  import { getWeather } from './servers/weather/index.js';   │
│  import { multiply, add } from './servers/calculator/...';  │
│                                                             │
│  const weather = await getWeather('San Francisco');         │
│  const f = await add(await multiply(weather.temp, 9/5),32); │
│  return { city: weather.city, fahrenheit: f };              │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                   Code Executor                             │
│  - Validates code safety                                    │
│  - Executes in isolated environment                         │
│  - Captures output and logs                                 │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌──────────────────┬──────────────────┬──────────────────────┐
│   Weather MCP    │  Calculator MCP  │  Filesystem MCP      │
│  - getWeather()  │  - add()         │  - readFile()        │
│  - getForecast() │  - subtract()    │  - writeFile()       │
│                  │  - multiply()    │  - listFiles()       │
│                  │  - divide()      │  - deleteFile()      │
└──────────────────┴──────────────────┴──────────────────────┘
```

## Features

- **Multiple MCP Servers**: Includes weather, calculator, and filesystem MCPs
- **Tool Discovery**: Automatically discovers and catalogs available tools
- **Code Generation**: Claude generates TypeScript code to solve tasks
- **Safe Execution**: Validates and executes generated code in isolation
- **Progressive Disclosure**: Only loads tool definitions needed for the task
- **Interactive Mode**: Chat with the agent to build complex workflows

## Getting Started

### Prerequisites

- Node.js 18+
- TypeScript 5+
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd mcp-with-code
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your Anthropic API key:
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### Running Examples

Run the predefined examples:
```bash
npm run dev
```

This will execute several example queries:
- Get weather and convert temperature
- Perform calculations
- Save data to files
- List workspace files

### Interactive Mode

Start an interactive chat session:
```bash
npm run dev -- --interactive
```

Then type natural language requests like:
- "Get the weather in London and save it to weather.json"
- "Calculate the square root of 144"
- "Read the weather.json file and tell me the temperature"

Type `exit` to quit or `reset` to clear conversation history.

## Project Structure

```
mcp-with-code/
├── src/
│   ├── servers/           # MCP server implementations
│   │   ├── weather/       # Weather MCP
│   │   │   └── index.ts   # Weather tools (getWeather, getForecast)
│   │   ├── calculator/    # Calculator MCP
│   │   │   └── index.ts   # Math tools (add, subtract, multiply, etc.)
│   │   └── filesystem/    # Filesystem MCP
│   │       └── index.ts   # File tools (readFile, writeFile, etc.)
│   ├── agent.ts           # Main agent logic with Claude
│   ├── discovery.ts       # Tool discovery system
│   ├── executor.ts        # Code execution engine
│   └── index.ts           # Application entry point
├── workspace/             # Sandboxed file workspace (created at runtime)
├── temp/                  # Temporary code execution files
├── package.json
├── tsconfig.json
└── README.md
```

## How It Works

### 1. Tool Discovery

The `discovery.ts` module scans the `src/servers/` directory and extracts:
- Available MCP servers
- Exported functions (tools)
- Function signatures and parameters
- JSDoc descriptions

### 2. Agent Code Generation

When you send a message, the agent:
1. Receives a description of all available tools
2. Analyzes your request
3. Generates TypeScript code that imports and uses the necessary MCP tools
4. Returns the code in a markdown code block

### 3. Code Execution

The `executor.ts` module:
1. Validates the generated code for safety
2. Writes it to a temporary file
3. Executes it using `tsx`
4. Captures output, logs, and errors
5. Returns results to the user

### 4. MCP Servers

Each MCP server (weather, calculator, filesystem) provides async functions that:
- Are automatically discovered by the system
- Can be imported and used in generated code
- Simulate real MCP server interactions (for this demo)

## Example Execution Flow

**User Request:**
```
"Get the weather in San Francisco and convert the temperature to Fahrenheit"
```

**Generated Code:**
```typescript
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
```

**Execution Logs:**
```
[Weather MCP] Getting weather for San Francisco
[Calculator MCP] Multiplying 18 * 1.8
[Calculator MCP] Adding 32.4 + 32
```

**Result:**
```json
{
  "city": "San Francisco",
  "celsius": 18,
  "fahrenheit": 64.4,
  "condition": "Foggy"
}
```

## Benefits of This Approach

1. **Token Efficiency**: Reduces context size by 98%+ by processing data in code rather than passing through the model
2. **Privacy**: Sensitive data stays in the execution environment
3. **Flexibility**: Agents can perform complex data transformations and multi-tool orchestration
4. **Scalability**: Supports hundreds of tools without overwhelming context
5. **Persistence**: Generated code can be saved and reused

## Extending the System

### Adding a New MCP Server

1. Create a new directory in `src/servers/`:
```bash
mkdir src/servers/myserver
```

2. Create an `index.ts` file with exported async functions:
```typescript
/**
 * My Server MCP
 * Description of what this server does
 */

/**
 * Do something useful
 * @param param1 - First parameter
 * @returns Result
 */
export async function doSomething(param1: string): Promise<any> {
  // Implementation
  return result;
}
```

3. The tool will be automatically discovered and available to the agent!

## Limitations

This is a hello-world demo with some limitations:

- **Mock MCP Servers**: The MCP servers are simulated, not real MCP protocol implementations
- **Basic Sandboxing**: Code execution uses basic validation, not full sandboxing
- **No Persistence**: Conversation history is in-memory only
- **Limited Error Handling**: Production systems need more robust error handling

## Real-World Applications

This architecture enables:
- **Data Integration**: Pull from Google Drive, process, push to Salesforce
- **Multi-Step Workflows**: Chain operations across dozens of tools
- **Complex Transformations**: Filter, aggregate, and process large datasets locally
- **Privacy-Preserving AI**: Keep sensitive data out of model context

## References

- [Anthropic: Code Execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)
- [Model Context Protocol Documentation](https://modelcontextprotocol.io/)
- [Anthropic Claude API](https://docs.anthropic.com/)

## License

MIT

## Contributing

Contributions welcome! This is a demo project to help understand the MCP code execution pattern.
