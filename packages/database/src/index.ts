import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { Logger } from '@mcp-servers/core';
import { loadDatabaseConfig } from './config.js';
import { PostgresClient } from './postgres.js';

const logger = new Logger({ component: 'DatabaseMCPServer' });

// Initialize configuration
const config = loadDatabaseConfig();
const dbClient = new PostgresClient(config);

// Create MCP server
const server = new Server(
  {
    name: 'mcp-server-database',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

/**
 * Tool: db_query - Execute SQL queries
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'db_query',
        description: 'Execute a SQL query against the database. Supports SELECT, INSERT, UPDATE, DELETE (if not in read-only mode).',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'The SQL query to execute',
            },
            params: {
              type: 'array',
              description: 'Optional query parameters for prepared statements',
              items: {
                type: ['string', 'number', 'boolean', 'null'],
              },
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'db_tables_list',
        description: 'List all tables in the database',
        inputSchema: {
          type: 'object',
          properties: {
            schema: {
              type: 'string',
              description: 'Database schema name (default: public)',
              default: 'public',
            },
          },
        },
      },
      {
        name: 'db_schema_get',
        description: 'Get detailed schema information for a specific table',
        inputSchema: {
          type: 'object',
          properties: {
            table_name: {
              type: 'string',
              description: 'Name of the table',
            },
            schema: {
              type: 'string',
              description: 'Database schema name (default: public)',
              default: 'public',
            },
          },
          required: ['table_name'],
        },
      },
      {
        name: 'db_sample_data',
        description: 'Get sample data from a table',
        inputSchema: {
          type: 'object',
          properties: {
            table_name: {
              type: 'string',
              description: 'Name of the table',
            },
            limit: {
              type: 'number',
              description: 'Number of rows to return (default: 10)',
              default: 10,
            },
          },
          required: ['table_name'],
        },
      },
      {
        name: 'db_connection_test',
        description: 'Test database connection',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

/**
 * Handle tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'db_query': {
        const { query, params } = args as { query: string; params?: unknown[] };
        const result = await dbClient.query(query, params);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  rowCount: result.rowCount,
                  fields: result.fields,
                  rows: result.rows,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'db_tables_list': {
        const { schema = 'public' } = args as { schema?: string };
        const tables = await dbClient.getTables(schema);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  schema,
                  tables,
                  count: tables.length,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'db_schema_get': {
        const { table_name, schema = 'public' } = args as { table_name: string; schema?: string };
        const schemaInfo = await dbClient.getTableSchema(table_name, schema);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  schema: schemaInfo,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'db_sample_data': {
        const { table_name, limit = 10 } = args as { table_name: string; limit?: number };
        const result = await dbClient.getSampleData(table_name, limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  table: table_name,
                  rowCount: result.rowCount,
                  rows: result.rows,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'db_connection_test': {
        const isConnected = await dbClient.testConnection();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: isConnected,
                  message: isConnected ? 'Database connection successful' : 'Database connection failed',
                  config: {
                    host: config.DB_HOST,
                    database: config.DB_NAME,
                    type: config.DB_TYPE,
                    readOnly: config.DB_READ_ONLY,
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    logger.error(`Tool execution failed: ${name}`, error as Error);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: false,
              error: (error as Error).message,
            },
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  }
});

/**
 * Resources: Expose database metadata
 */
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  try {
    const tables = await dbClient.getTables();
    return {
      resources: [
        {
          uri: 'db://connection/info',
          name: 'Database Connection Info',
          description: 'Current database connection information',
          mimeType: 'application/json',
        },
        ...tables.map((table) => ({
          uri: `db://schema/${table}`,
          name: `Schema: ${table}`,
          description: `Table schema for ${table}`,
          mimeType: 'application/json',
        })),
      ],
    };
  } catch (error) {
    logger.error('Failed to list resources', error as Error);
    return { resources: [] };
  }
});

/**
 * Read resource handler
 */
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    if (uri === 'db://connection/info') {
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(
              {
                type: config.DB_TYPE,
                host: config.DB_HOST,
                database: config.DB_NAME,
                readOnly: config.DB_READ_ONLY,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    const match = uri.match(/^db:\/\/schema\/(.+)$/);
    if (match) {
      const tableName = match[1];
      const schema = await dbClient.getTableSchema(tableName);
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(schema, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unknown resource URI: ${uri}`);
  } catch (error) {
    logger.error(`Failed to read resource: ${uri}`, error as Error);
    throw error;
  }
});

/**
 * Prompts: Provide helpful templates
 */
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: 'query_optimizer',
        description: 'Help optimize a SQL query',
        arguments: [
          {
            name: 'query',
            description: 'The SQL query to optimize',
            required: true,
          },
        ],
      },
      {
        name: 'data_analysis',
        description: 'Generate analysis queries for a table',
        arguments: [
          {
            name: 'table_name',
            description: 'The table to analyze',
            required: true,
          },
        ],
      },
    ],
  };
});

/**
 * Get prompt handler
 */
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'query_optimizer': {
      const query = (args?.query as string) || '';
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Please analyze and optimize this SQL query:\n\n${query}\n\nProvide:\n1. Performance analysis\n2. Optimization suggestions\n3. Index recommendations\n4. Potential issues`,
            },
          },
        ],
      };
    }

    case 'data_analysis': {
      const tableName = (args?.table_name as string) || '';
      const schema = await dbClient.getTableSchema(tableName);
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Generate analysis queries for table: ${tableName}\n\nSchema:\n${JSON.stringify(schema, null, 2)}\n\nProvide queries for:\n1. Row count\n2. Null value analysis\n3. Data distribution\n4. Common patterns`,
            },
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown prompt: ${name}`);
  }
});

/**
 * Start server
 */
async function main() {
  logger.info('Starting MCP Database Server', {
    version: '1.0.0',
    database: config.DB_NAME,
    readOnly: config.DB_READ_ONLY,
  });

  // Test connection on startup
  const connected = await dbClient.testConnection();
  if (!connected) {
    logger.error('Failed to connect to database on startup');
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info('MCP Database Server started successfully');
}

// Handle shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down...');
  await dbClient.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down...');
  await dbClient.close();
  process.exit(0);
});

main().catch((error) => {
  logger.error('Fatal error', error);
  process.exit(1);
});
