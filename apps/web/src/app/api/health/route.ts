/**
 * Health check endpoint
 * Returns application status and basic system information
 * @packageDocumentation
 */

import { NextResponse } from 'next/server';

/**
 * GET handler for health check endpoint
 * @returns JSON response with health status
 * @throws {Error} If health check fails
 * @example
 * ```typescript
 * // Response format:
 * {
 *   success: true,
 *   timestamp: "2024-01-01T00:00:00.000Z",
 *   status: "healthy",
 *   version: "1.0.0",
 *   uptime: 3600,
 *   environment: "development"
 * }
 * ```
 */
async function healthCheckHandler() {
  try {
    const startTime = Date.now();
    
    // Basic health checks
    const healthChecks = {
      timestamp: new Date().toISOString(),
      status: 'healthy',
      version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: Math.floor(process.uptime()),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      },
      responseTime: Date.now() - startTime,
    };

    return NextResponse.json({
      success: true,
      ...healthChecks,
    }, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json({
      success: false,
      timestamp: new Date().toISOString(),
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  }
}

export const GET = healthCheckHandler;