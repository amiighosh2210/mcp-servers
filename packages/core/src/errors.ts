/**
 * Custom error classes for MCP servers
 */

export class MCPError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'MCPError';
  }
}

export class ValidationError extends MCPError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends MCPError {
  constructor(message: string = 'Authentication failed') {
    super(message, 'AUTHENTICATION_ERROR', 401);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends MCPError {
  constructor(message: string = 'Access denied') {
    super(message, 'AUTHORIZATION_ERROR', 403);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends MCPError {
  constructor(resource: string) {
    super(`${resource} not found`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

export class ConnectionError extends MCPError {
  constructor(service: string, details?: Record<string, unknown>) {
    super(`Failed to connect to ${service}`, 'CONNECTION_ERROR', 503, details);
    this.name = 'ConnectionError';
  }
}

export class TimeoutError extends MCPError {
  constructor(operation: string) {
    super(`Operation ${operation} timed out`, 'TIMEOUT_ERROR', 504);
    this.name = 'TimeoutError';
  }
}

/**
 * Format error for MCP response
 */
export function formatError(error: unknown): { code: string; message: string; details?: Record<string, unknown> } {
  if (error instanceof MCPError) {
    return {
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  if (error instanceof Error) {
    return {
      code: 'INTERNAL_ERROR',
      message: error.message,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred',
  };
}
