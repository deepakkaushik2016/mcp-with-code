/**
 * Filesystem MCP Server
 * Provides file read/write capabilities in a sandboxed workspace
 */

import * as fs from 'fs/promises';
import * as path from 'path';

const WORKSPACE_DIR = path.join(process.cwd(), 'workspace');

// Ensure workspace directory exists
await fs.mkdir(WORKSPACE_DIR, { recursive: true });

/**
 * Read a file from the workspace
 * @param filename - Name of the file to read
 * @returns File contents as a string
 */
export async function readFile(filename: string): Promise<string> {
  console.log(`[Filesystem MCP] Reading file: ${filename}`);
  const filePath = path.join(WORKSPACE_DIR, filename);

  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`File not found: ${filename}`);
    }
    throw error;
  }
}

/**
 * Write content to a file in the workspace
 * @param filename - Name of the file to write
 * @param content - Content to write to the file
 * @returns Success message
 */
export async function writeFile(filename: string, content: string): Promise<string> {
  console.log(`[Filesystem MCP] Writing file: ${filename}`);
  const filePath = path.join(WORKSPACE_DIR, filename);

  await fs.writeFile(filePath, content, 'utf-8');
  return `Successfully wrote to ${filename}`;
}

/**
 * List all files in the workspace
 * @returns Array of filenames
 */
export async function listFiles(): Promise<string[]> {
  console.log(`[Filesystem MCP] Listing files in workspace`);

  try {
    const files = await fs.readdir(WORKSPACE_DIR);
    return files;
  } catch (error) {
    return [];
  }
}

/**
 * Delete a file from the workspace
 * @param filename - Name of the file to delete
 * @returns Success message
 */
export async function deleteFile(filename: string): Promise<string> {
  console.log(`[Filesystem MCP] Deleting file: ${filename}`);
  const filePath = path.join(WORKSPACE_DIR, filename);

  try {
    await fs.unlink(filePath);
    return `Successfully deleted ${filename}`;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`File not found: ${filename}`);
    }
    throw error;
  }
}

/**
 * Check if a file exists in the workspace
 * @param filename - Name of the file to check
 * @returns True if file exists, false otherwise
 */
export async function fileExists(filename: string): Promise<boolean> {
  console.log(`[Filesystem MCP] Checking if file exists: ${filename}`);
  const filePath = path.join(WORKSPACE_DIR, filename);

  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
