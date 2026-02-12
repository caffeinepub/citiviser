/**
 * Utility functions for handling and formatting query errors with user-friendly messages
 * while preserving detailed error information for developer debugging.
 */

export interface ErrorDetails {
  userMessage: string;
  developerMessage: string;
  isTransient: boolean;
}

/**
 * Detects if an error is likely a transient network or canister availability issue
 */
export function isTransientError(error: unknown): boolean {
  if (!error) return false;

  const errorString = error instanceof Error ? error.message : String(error);
  const lowerError = errorString.toLowerCase();

  // Common transient error patterns
  const transientPatterns = [
    'network',
    'timeout',
    'unavailable',
    'connection',
    'fetch',
    'canister is stopped',
    'canister is stopping',
    'replica',
    'subnet',
    'temporary',
    'try again',
    'service unavailable',
    'gateway timeout',
    'bad gateway',
  ];

  return transientPatterns.some((pattern) => lowerError.includes(pattern));
}

/**
 * Extracts the most specific error message from various error shapes
 */
export function extractErrorMessage(error: unknown): string {
  if (!error) {
    return 'Failed to set up your role. Please try again.';
  }

  // Try to get the most specific message
  if (error instanceof Error) {
    // Check if the error message contains backend trap messages
    if (error.message) {
      return error.message;
    }
  }

  // Try to stringify and extract meaningful info
  try {
    const errorString = String(error);
    if (errorString && errorString !== '[object Object]') {
      return errorString;
    }
  } catch {
    // Ignore stringify errors
  }

  return 'Failed to set up your role. Please try again.';
}

/**
 * Converts an error into user-friendly and developer-friendly messages
 */
export function parseQueryError(error: unknown): ErrorDetails {
  if (!error) {
    return {
      userMessage: 'An unknown error occurred. Please try again.',
      developerMessage: 'Unknown error',
      isTransient: false,
    };
  }

  const errorString = error instanceof Error ? error.message : String(error);
  const isTransient = isTransientError(error);

  // User-facing message
  let userMessage: string;
  if (isTransient) {
    userMessage = 'Service temporarily unavailable. Please try again.';
  } else if (errorString.includes('Unauthorized')) {
    userMessage = errorString; // Show the specific unauthorized message
  } else if (errorString.includes('not found')) {
    userMessage = 'The requested item was not found.';
  } else if (errorString.includes('Actor not available')) {
    userMessage = 'Service is initializing. Please wait a moment and try again.';
  } else {
    userMessage = 'An error occurred. Please try again later.';
  }

  return {
    userMessage,
    developerMessage: errorString,
    isTransient,
  };
}

/**
 * Logs detailed error information to console for debugging
 */
export function logQueryError(context: string, error: unknown): void {
  const details = parseQueryError(error);
  console.error(`[${context}] Query error:`, {
    userMessage: details.userMessage,
    developerMessage: details.developerMessage,
    isTransient: details.isTransient,
    rawError: error,
    errorMessage: error instanceof Error ? error.message : undefined,
    errorString: String(error),
  });
}
