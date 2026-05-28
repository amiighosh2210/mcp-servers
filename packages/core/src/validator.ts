/**
 * Validates and sanitizes SQL to prevent injection attacks
 */
export class SQLValidator {
  private static readonly DANGEROUS_PATTERNS = [
    /;\s*drop\s+/i,
    /;\s*delete\s+from\s+/i,
    /;\s*truncate\s+/i,
    /;\s*alter\s+/i,
    /;\s*create\s+/i,
    /;\s*grant\s+/i,
    /;\s*revoke\s+/i,
    /--/,
    /\/\*/,
    /xp_/i,
    /sp_/i,
  ];

  /**
   * Checks if a query contains dangerous patterns
   */
  static isDangerous(query: string): boolean {
    return this.DANGEROUS_PATTERNS.some((pattern) => pattern.test(query));
  }

  /**
   * Validates a query for read-only operations
   */
  static isReadOnly(query: string): boolean {
    const trimmed = query.trim().toLowerCase();
    return (
      trimmed.startsWith('select') ||
      trimmed.startsWith('show') ||
      trimmed.startsWith('describe') ||
      trimmed.startsWith('explain')
    );
  }

  /**
   * Validates a query is safe to execute
   */
  static validate(query: string, readOnly: boolean = false): void {
    if (!query || query.trim().length === 0) {
      throw new Error('Query cannot be empty');
    }

    if (this.isDangerous(query)) {
      throw new Error('Query contains dangerous patterns and was blocked');
    }

    if (readOnly && !this.isReadOnly(query)) {
      throw new Error('Only SELECT queries are allowed in read-only mode');
    }
  }

  /**
   * Sanitizes table/column names
   */
  static sanitizeIdentifier(identifier: string): string {
    // Remove any non-alphanumeric characters except underscore and dot
    return identifier.replace(/[^a-zA-Z0-9_.]/g, '');
  }
}
