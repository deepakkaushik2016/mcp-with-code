/**
 * Calculator MCP Server
 * Provides mathematical computation capabilities
 */

/**
 * Add two numbers
 * @param a - First number
 * @param b - Second number
 * @returns Sum of a and b
 */
export async function add(a: number, b: number): Promise<number> {
  console.log(`[Calculator MCP] Adding ${a} + ${b}`);
  await new Promise(resolve => setTimeout(resolve, 50));
  return a + b;
}

/**
 * Subtract two numbers
 * @param a - First number
 * @param b - Second number
 * @returns Difference of a and b
 */
export async function subtract(a: number, b: number): Promise<number> {
  console.log(`[Calculator MCP] Subtracting ${a} - ${b}`);
  await new Promise(resolve => setTimeout(resolve, 50));
  return a - b;
}

/**
 * Multiply two numbers
 * @param a - First number
 * @param b - Second number
 * @returns Product of a and b
 */
export async function multiply(a: number, b: number): Promise<number> {
  console.log(`[Calculator MCP] Multiplying ${a} * ${b}`);
  await new Promise(resolve => setTimeout(resolve, 50));
  return a * b;
}

/**
 * Divide two numbers
 * @param a - First number (dividend)
 * @param b - Second number (divisor)
 * @returns Quotient of a and b
 * @throws Error if division by zero
 */
export async function divide(a: number, b: number): Promise<number> {
  console.log(`[Calculator MCP] Dividing ${a} / ${b}`);
  await new Promise(resolve => setTimeout(resolve, 50));

  if (b === 0) {
    throw new Error('Division by zero is not allowed');
  }

  return a / b;
}

/**
 * Calculate power
 * @param base - Base number
 * @param exponent - Exponent
 * @returns base raised to the power of exponent
 */
export async function power(base: number, exponent: number): Promise<number> {
  console.log(`[Calculator MCP] Calculating ${base}^${exponent}`);
  await new Promise(resolve => setTimeout(resolve, 50));
  return Math.pow(base, exponent);
}

/**
 * Calculate square root
 * @param n - Number to find square root of
 * @returns Square root of n
 * @throws Error if n is negative
 */
export async function sqrt(n: number): Promise<number> {
  console.log(`[Calculator MCP] Calculating sqrt(${n})`);
  await new Promise(resolve => setTimeout(resolve, 50));

  if (n < 0) {
    throw new Error('Cannot calculate square root of negative number');
  }

  return Math.sqrt(n);
}
