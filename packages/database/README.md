# MCP Database Server

Production-ready MCP server for PostgreSQL database operations. Exposes database functionality as LLM-callable tools through the Model Context Protocol.

## Features

- **Read & Write Operations**: Execute SQL queries (with safety validation)
- **Schema Inspection**: Get table structures, columns, indexes
- **Data Sampling**: Preview table data
- **Connection Management**: Built-in connection pooling and health checks
- **Security**: SQL injection prevention, read-only mode, query timeouts
- **MCP Primitives**: Tools, Resources, and Prompts

## Installation

```bash
cd packages/database
pnpm install
pnpm build
```

## Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Required environment variables:

- `DB_TYPE`: Database type (currently supports 'postgres')
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `DB_NAME`: Database name
- `DB_USER`: Database user
- `DB_PASSWORD`: Database password
- `DB_READ_ONLY`: Set to 'true' for read-only mode

## Usage

### Standalone

```bash
pnpm start
```

### With Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": ["/path/to/mcp-server-suite/packages/database/dist/index.js"],
      "env": {
        "DB_TYPE": "postgres",
        "DB_HOST": "localhost",
        "DB_PORT": "5432",
        "DB_NAME": "mydb",
        "DB_USER": "postgres",
        "DB_PASSWORD": "password",
        "DB_READ_ONLY": "false"
      }
    }
  }
}
```

### With OpenCode CLI

```bash
opencode config set mcp.database.command "node"
opencode config set mcp.database.args "['/path/to/dist/index.js']"
```

## Tools

### `db_query`

Execute SQL queries with automatic validation and safety checks.

**Parameters:**
- `query` (string, required): SQL query to execute
- `params` (array, optional): Parameters for prepared statements

**Example:**
```sql
SELECT * FROM users WHERE id = $1
```

### `db_tables_list`

List all tables in the database.

**Parameters:**
- `schema` (string, optional): Schema name (default: 'public')

### `db_schema_get`

Get detailed schema information for a specific table.

**Parameters:**
- `table_name` (string, required): Table name
- `schema` (string, optional): Schema name (default: 'public')

### `db_sample_data`

Get sample data from a table.

**Parameters:**
- `table_name` (string, required): Table name
- `limit` (number, optional): Number of rows (default: 10)

### `db_connection_test`

Test database connectivity.

## Resources

- `db://connection/info`: Database connection information
- `db://schema/{table_name}`: Table schema details

## Prompts

- `query_optimizer`: Help optimize SQL queries
- `data_analysis`: Generate analysis queries for tables

## Security Features

1. **SQL Injection Prevention**: Validates queries for dangerous patterns
2. **Read-Only Mode**: Restrict to SELECT queries only
3. **Query Timeouts**: Prevent long-running queries
4. **Connection Pooling**: Efficient resource management
5. **Input Sanitization**: Clean table/column names

## Development

```bash
# Watch mode
pnpm dev

# Run tests
pnpm test

# Lint
pnpm lint
```

## License

MIT
