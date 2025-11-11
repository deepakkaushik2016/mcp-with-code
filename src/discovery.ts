/**
 * Tool Discovery System
 * Scans the servers directory to find available MCP tools
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ToolInfo {
  server: string;
  name: string;
  description: string;
  importPath: string;
  parameters: string[];
}

/**
 * Extract JSDoc comments and function signatures from TypeScript code
 */
function parseToolsFromCode(code: string, serverName: string, filePath: string): ToolInfo[] {
  const tools: ToolInfo[] = [];

  // Regex to match exported async functions with JSDoc comments
  const functionRegex = /\/\*\*\s*([\s\S]*?)\s*\*\/\s*export\s+async\s+function\s+(\w+)\s*\((.*?)\)/g;

  let match;
  while ((match = functionRegex.exec(code)) !== null) {
    const [, jsdoc, functionName, params] = match;

    // Extract description from JSDoc
    const descriptionMatch = jsdoc.match(/\*\s*([^\n@]+)/);
    const description = descriptionMatch ? descriptionMatch[1].trim() : 'No description';

    // Parse parameters
    const paramNames = params
      .split(',')
      .map(p => p.trim().split(':')[0].trim())
      .filter(p => p.length > 0);

    tools.push({
      server: serverName,
      name: functionName,
      description,
      importPath: `../servers/${serverName}/index.js`,
      parameters: paramNames
    });
  }

  return tools;
}

/**
 * Discover all available tools from MCP servers
 */
export async function discoverTools(): Promise<ToolInfo[]> {
  const serversDir = path.join(__dirname, 'servers');
  const allTools: ToolInfo[] = [];

  try {
    const servers = await fs.readdir(serversDir);

    for (const server of servers) {
      const serverPath = path.join(serversDir, server);
      const stats = await fs.stat(serverPath);

      if (stats.isDirectory()) {
        const indexPath = path.join(serverPath, 'index.ts');

        try {
          const code = await fs.readFile(indexPath, 'utf-8');
          const tools = parseToolsFromCode(code, server, indexPath);
          allTools.push(...tools);
        } catch (error) {
          console.warn(`Could not read tools from ${server}:`, error);
        }
      }
    }
  } catch (error) {
    console.error('Error discovering tools:', error);
  }

  return allTools;
}

/**
 * Generate a formatted string describing all available tools
 */
export async function generateToolsDescription(): Promise<string> {
  const tools = await discoverTools();

  if (tools.length === 0) {
    return 'No tools available.';
  }

  let description = '# Available MCP Tools\n\n';

  // Group by server
  const serverGroups = new Map<string, ToolInfo[]>();
  for (const tool of tools) {
    if (!serverGroups.has(tool.server)) {
      serverGroups.set(tool.server, []);
    }
    serverGroups.get(tool.server)!.push(tool);
  }

  for (const [server, serverTools] of serverGroups) {
    description += `## ${server}\n\n`;

    for (const tool of serverTools) {
      description += `### ${tool.name}(${tool.parameters.join(', ')})\n`;
      description += `${tool.description}\n`;
      description += `Import: \`import { ${tool.name} } from '${tool.importPath}';\`\n\n`;
    }
  }

  return description;
}

/**
 * Get the import path for a specific tool
 */
export function getToolImportPath(serverName: string): string {
  return `./servers/${serverName}/index.js`;
}
