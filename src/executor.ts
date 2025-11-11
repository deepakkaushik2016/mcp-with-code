/**
 * Code Executor
 * Safely executes generated TypeScript code
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ExecutionResult {
  success: boolean;
  output?: any;
  error?: string;
  logs: string[];
}

/**
 * Execute generated TypeScript code
 * @param code - The TypeScript code to execute
 * @returns Execution result with output or error
 */
export async function executeCode(code: string): Promise<ExecutionResult> {
  const logs: string[] = [];
  const originalConsoleLog = console.log;

  // Create a temporary file for the generated code
  const tempDir = path.join(__dirname, '..', 'temp');
  await fs.mkdir(tempDir, { recursive: true });

  const tempFile = path.join(tempDir, `generated_${Date.now()}.ts`);

  try {
    // Wrap code to capture output
    const wrappedCode = `
import * as console from 'console';

// Store original console.log
const logs: string[] = [];
const originalLog = console.log;
console.log = (...args: any[]) => {
  const message = args.map(arg =>
    typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
  ).join(' ');
  logs.push(message);
  originalLog(...args);
};

async function main() {
${code}
}

main()
  .then((result) => {
    if (result !== undefined) {
      console.log('__RESULT__:', JSON.stringify(result));
    }
  })
  .catch((error) => {
    console.error('__ERROR__:', error.message);
    process.exit(1);
  });
`;

    await fs.writeFile(tempFile, wrappedCode);

    // Execute the code using tsx
    const { stdout, stderr } = await execAsync(`npx tsx ${tempFile}`, {
      cwd: path.join(__dirname, '..'),
      timeout: 30000 // 30 second timeout
    });

    // Parse output
    const output = stdout + stderr;
    const lines = output.split('\n');

    let result: any = undefined;
    const executionLogs: string[] = [];

    for (const line of lines) {
      if (line.includes('__RESULT__:')) {
        const resultStr = line.split('__RESULT__:')[1].trim();
        try {
          result = JSON.parse(resultStr);
        } catch {
          result = resultStr;
        }
      } else if (line.includes('__ERROR__:')) {
        const errorMsg = line.split('__ERROR__:')[1].trim();
        return {
          success: false,
          error: errorMsg,
          logs: executionLogs
        };
      } else if (line.trim()) {
        executionLogs.push(line);
      }
    }

    return {
      success: true,
      output: result,
      logs: executionLogs
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
      logs
    };
  } finally {
    // Cleanup temp file
    try {
      await fs.unlink(tempFile);
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Validate that code only uses allowed imports
 */
export function validateCode(code: string): { valid: boolean; error?: string } {
  // Check for dangerous patterns
  const dangerousPatterns = [
    /require\s*\(/,
    /eval\s*\(/,
    /Function\s*\(/,
    /process\.exit/,
    /child_process/,
    /fs\.unlink.*\.\./,
    /fs\.rmdir.*\.\./,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(code)) {
      return {
        valid: false,
        error: `Code contains potentially dangerous pattern: ${pattern}`
      };
    }
  }

  // Check that imports are from allowed sources
  const importRegex = /import\s+.*\s+from\s+['"](.+)['"]/g;
  let match;

  while ((match = importRegex.exec(code)) !== null) {
    const importPath = match[1];

    // Allow imports from our servers directory
    if (importPath.startsWith('./servers/') || importPath.startsWith('../servers/')) {
      continue;
    }

    // Disallow other imports for security
    return {
      valid: false,
      error: `Imports must be from the servers directory. Invalid import: ${importPath}`
    };
  }

  return { valid: true };
}
