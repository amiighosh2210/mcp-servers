# OpenCode Integration Guide - MCP Database Server

## ✅ Integration Complete!

Your Database MCP Server is now configured and ready to use with OpenCode CLI!

## 📋 Configuration Summary

### OpenCode Config Location
```
~/.config/opencode/opencode.json
```

### Current Configuration
```json
{
  "mcp": {
    "database": {
      "type": "local",
      "command": [
        "node",
        "/Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/packages/database/dist/index.js"
      ],
      "env": {
        "DB_TYPE": "postgres",
        "DB_HOST": "localhost",
        "DB_PORT": "5432",
        "DB_NAME": "postgres",
        "DB_USER": "postgres",
        "DB_PASSWORD": "postgres",
        "DB_SSL": "false",
        "DB_READ_ONLY": "false"
      },
      "enabled": true
    }
  }
}
```

## 🎯 Available Tools in OpenCode

Your OpenCode session now has access to these database tools:

### 1. **db_query**
Execute SQL queries with automatic safety validation.

**Example prompts:**
- "Can you query the database for all users?"
- "Run this SQL: SELECT * FROM products WHERE price > 100"
- "Show me the count of orders by status"

### 2. **db_tables_list**
List all tables in the database.

**Example prompts:**
- "What tables are in the database?"
- "Show me all available tables"
- "List database tables"

### 3. **db_schema_get**
Get detailed schema information for a specific table.

**Example prompts:**
- "What's the schema for the users table?"
- "Show me the structure of the orders table"
- "Describe the products table columns"

### 4. **db_sample_data**
Get sample data preview from any table.

**Example prompts:**
- "Show me sample data from the users table"
- "Give me 5 example rows from products"
- "Preview data from the orders table"

### 5. **db_connection_test**
Test and verify database connectivity.

**Example prompts:**
- "Can you test the database connection?"
- "Is the database server connected?"
- "Check database health"

## 🚀 Using with OpenCode

### Method 1: Direct Questions
Simply ask OpenCode to perform database operations:

```
You: "Show me all tables in the database"

OpenCode will:
1. Use the db_tables_list tool
2. Return the list of tables
3. Format the results for you
```

### Method 2: Complex Queries
OpenCode can help you write and execute SQL:

```
You: "Find all orders from the last 7 days"

OpenCode will:
1. Analyze your request
2. Generate appropriate SQL
3. Execute with db_query tool
4. Return formatted results
```

### Method 3: Data Analysis
OpenCode can analyze your database:

```
You: "Analyze the users table and tell me about its structure"

OpenCode will:
1. Use db_schema_get to get table structure
2. Use db_sample_data to see examples
3. Provide analysis and insights
```

## 🧪 Testing the Integration

### Quick Test
Open OpenCode and try:

```bash
# In your terminal, start OpenCode
opencode

# Then ask:
"Can you test the database connection?"
```

Expected response:
```json
{
  "success": true,
  "message": "Database connection successful",
  "config": {
    "host": "localhost",
    "database": "postgres",
    "type": "postgres",
    "readOnly": false
  }
}
```

### Verify Server Logs
The MCP server logs all operations. You can see:
- Connection attempts
- Query execution
- Success/failure status
- Timing information

Logs are in structured JSON format for easy parsing.

## 🔒 Security Features

### 1. SQL Injection Prevention
The server automatically validates all queries for dangerous patterns:
- DROP statements
- TRUNCATE commands
- Unauthorized modifications
- Comment injection attempts

### 2. Read-Only Mode
To restrict to SELECT queries only:

Edit `~/.config/opencode/opencode.json`:
```json
"env": {
  ...
  "DB_READ_ONLY": "true"
}
```

### 3. Query Timeouts
All queries have a 30-second timeout by default to prevent long-running operations.

Customize in config:
```json
"env": {
  ...
  "DB_QUERY_TIMEOUT": "60000"  // 60 seconds
}
```

## 📊 Example Workflows

### Workflow 1: Database Exploration
```
You: "I want to explore the database structure"

OpenCode will:
1. List all tables
2. Show schema for each table
3. Provide sample data
4. Summarize findings
```

### Workflow 2: Data Analysis
```
You: "Analyze user activity patterns"

OpenCode will:
1. Query relevant tables
2. Perform aggregations
3. Generate insights
4. Suggest optimizations
```

### Workflow 3: Query Optimization
```
You: "Optimize this query: SELECT * FROM orders WHERE created_at > '2024-01-01'"

OpenCode will:
1. Analyze the query
2. Check table schema
3. Suggest indexes
4. Recommend improvements
```

## 🛠️ Troubleshooting

### Server Not Responding
1. Check if PostgreSQL is running:
   ```bash
   docker ps | grep postgres
   ```

2. Verify server can start:
   ```bash
   cd /Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite
   export $(cat .env | xargs)
   node packages/database/dist/index.js
   ```

3. Check OpenCode logs:
   ```bash
   opencode --debug
   ```

### Connection Failed
1. Verify database credentials in `~/.config/opencode/opencode.json`
2. Test connection manually:
   ```bash
   psql -h localhost -U postgres -d postgres
   ```

### Tool Not Found
1. Restart OpenCode completely
2. Verify config file:
   ```bash
   cat ~/.config/opencode/opencode.json
   ```

### Permission Denied
1. Ensure server is executable:
   ```bash
   chmod +x /Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/packages/database/dist/index.js
   ```

## 🔄 Updating Configuration

To change database settings without rebuilding:

1. Edit OpenCode config:
   ```bash
   nano ~/.config/opencode/opencode.json
   ```

2. Update environment variables:
   ```json
   "env": {
     "DB_HOST": "your-new-host",
     "DB_NAME": "your-database",
     "DB_PASSWORD": "your-password"
   }
   ```

3. Restart OpenCode

## 📚 Resources

- **Server Location**: `/Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/packages/database/dist/index.js`
- **Config Location**: `~/.config/opencode/opencode.json`
- **Environment File**: `/Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/.env`
- **Documentation**: `/Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/README.md`

## 🎉 Success!

Your MCP Database Server is now fully integrated with OpenCode! 

**Start using it now:**
```bash
opencode
```

Then ask: **"Show me all tables in the database"**

---

**Built with**: TypeScript, MCP SDK, PostgreSQL, OpenCode CLI
**Version**: 1.0.0
