import pg from 'pg';
import { Logger, SQLValidator } from '@mcp-servers/core';
import type { DatabaseConfig } from './config.js';

const { Pool } = pg;

export interface QueryResult {
  rows: Array<Record<string, unknown>>;
  rowCount: number;
  fields: Array<{ name: string; dataType: string }>;
}

export interface SchemaInfo {
  tableName: string;
  columns: Array<{
    name: string;
    type: string;
    nullable: boolean;
    default: string | null;
    isPrimaryKey: boolean;
  }>;
  indexes: Array<{
    name: string;
    columns: string[];
    unique: boolean;
  }>;
}

export class PostgresClient {
  private pool: pg.Pool;
  private logger: Logger;
  private readOnly: boolean;

  constructor(config: DatabaseConfig) {
    this.logger = new Logger({ component: 'PostgresClient' });
    this.readOnly = config.DB_READ_ONLY;

    this.pool = new Pool({
      host: config.DB_HOST,
      port: config.DB_PORT,
      database: config.DB_NAME,
      user: config.DB_USER,
      password: config.DB_PASSWORD,
      ssl: config.DB_SSL ? { rejectUnauthorized: false } : false,
      max: config.DB_MAX_CONNECTIONS,
      idleTimeoutMillis: config.DB_IDLE_TIMEOUT,
      connectionTimeoutMillis: config.DB_CONNECTION_TIMEOUT,
      query_timeout: config.DB_QUERY_TIMEOUT,
    });

    this.pool.on('error', (err) => {
      this.logger.error('Unexpected database pool error', err);
    });

    this.logger.info('PostgreSQL client initialized', {
      host: config.DB_HOST,
      database: config.DB_NAME,
      readOnly: this.readOnly,
    });
  }

  /**
   * Test database connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const result = await this.pool.query('SELECT NOW() as current_time, version() as version');
      this.logger.info('Database connection successful', {
        time: result.rows[0].current_time,
        version: result.rows[0].version,
      });
      return true;
    } catch (error) {
      this.logger.error('Database connection failed', error as Error);
      return false;
    }
  }

  /**
   * Execute a SQL query
   */
  async query(sql: string, params?: unknown[]): Promise<QueryResult> {
    try {
      // Validate query
      SQLValidator.validate(sql, this.readOnly);

      this.logger.debug('Executing query', { sql, params });

      const startTime = Date.now();
      const result = await this.pool.query(sql, params);
      const duration = Date.now() - startTime;

      this.logger.info('Query executed successfully', {
        rowCount: result.rowCount,
        duration: `${duration}ms`,
      });

      return {
        rows: result.rows,
        rowCount: result.rowCount || 0,
        fields: result.fields.map((field) => ({
          name: field.name,
          dataType: this.getDataTypeName(field.dataTypeID),
        })),
      };
    } catch (error) {
      this.logger.error('Query execution failed', error as Error, { sql });
      throw error;
    }
  }

  /**
   * Get list of all tables
   */
  async getTables(schema: string = 'public'): Promise<string[]> {
    const sql = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = $1 
        AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    const result = await this.query(sql, [schema]);
    return result.rows.map((row) => row.table_name as string);
  }

  /**
   * Get table schema information
   */
  async getTableSchema(tableName: string, schema: string = 'public'): Promise<SchemaInfo> {
    // Get columns
    const columnsSql = `
      SELECT 
        c.column_name,
        c.data_type,
        c.is_nullable,
        c.column_default,
        CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END as is_primary_key
      FROM information_schema.columns c
      LEFT JOIN (
        SELECT ku.column_name
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage ku 
          ON tc.constraint_name = ku.constraint_name
        WHERE tc.constraint_type = 'PRIMARY KEY'
          AND tc.table_schema = $1
          AND tc.table_name = $2
      ) pk ON c.column_name = pk.column_name
      WHERE c.table_schema = $1 AND c.table_name = $2
      ORDER BY c.ordinal_position;
    `;

    const columnsResult = await this.query(columnsSql, [schema, tableName]);

    // Get indexes
    const indexesSql = `
      SELECT 
        i.indexname as name,
        array_agg(a.attname ORDER BY x.ordinality) as columns,
        i.indexdef LIKE '%UNIQUE%' as unique
      FROM pg_indexes i
      JOIN pg_class c ON c.relname = i.tablename
      JOIN pg_index ix ON ix.indexrelid = (quote_ident(i.schemaname) || '.' || quote_ident(i.indexname))::regclass
      CROSS JOIN LATERAL unnest(ix.indkey) WITH ORDINALITY AS x(attnum, ordinality)
      JOIN pg_attribute a ON a.attnum = x.attnum AND a.attrelid = c.oid
      WHERE i.schemaname = $1 AND i.tablename = $2
      GROUP BY i.indexname, i.indexdef;
    `;

    const indexesResult = await this.query(indexesSql, [schema, tableName]);

    return {
      tableName,
      columns: columnsResult.rows.map((row) => ({
        name: row.column_name as string,
        type: row.data_type as string,
        nullable: row.is_nullable === 'YES',
        default: row.column_default as string | null,
        isPrimaryKey: row.is_primary_key as boolean,
      })),
      indexes: indexesResult.rows.map((row) => ({
        name: row.name as string,
        columns: row.columns as string[],
        unique: row.unique as boolean,
      })),
    };
  }

  /**
   * Get sample data from a table
   */
  async getSampleData(tableName: string, limit: number = 10): Promise<QueryResult> {
    const sanitizedTable = SQLValidator.sanitizeIdentifier(tableName);
    const sql = `SELECT * FROM ${sanitizedTable} LIMIT $1`;
    return this.query(sql, [limit]);
  }

  /**
   * Get row count for a table
   */
  async getRowCount(tableName: string): Promise<number> {
    const sanitizedTable = SQLValidator.sanitizeIdentifier(tableName);
    const sql = `SELECT COUNT(*) as count FROM ${sanitizedTable}`;
    const result = await this.query(sql);
    return parseInt(result.rows[0].count as string, 10);
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    await this.pool.end();
    this.logger.info('Database connection closed');
  }

  /**
   * Map PostgreSQL data type ID to name
   */
  private getDataTypeName(dataTypeID: number): string {
    const typeMap: Record<number, string> = {
      16: 'boolean',
      20: 'bigint',
      21: 'smallint',
      23: 'integer',
      25: 'text',
      700: 'real',
      701: 'double precision',
      1043: 'varchar',
      1082: 'date',
      1114: 'timestamp',
      1184: 'timestamptz',
      2950: 'uuid',
      3802: 'jsonb',
    };
    return typeMap[dataTypeID] || 'unknown';
  }
}
