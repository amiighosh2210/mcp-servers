# MCP Server Complete Capabilities - End-to-End Journey

## 🎯 Overview

Your Database MCP Server implements the full Model Context Protocol (MCP) specification with all major capabilities:

1. **Tools** - Executable functions for database operations
2. **Resources** - Static/dynamic data access
3. **Prompts** - Reusable interaction templates
4. **Sampling** - LLM interaction (client capability)
5. **Notifications** - Real-time updates

---

## 1️⃣ TOOLS - Executable Functions

Tools are the primary way to perform actions. Your MCP server exposes **5 powerful tools**.

### Tool 1: `db_query`
**Purpose**: Execute SQL queries with safety validation

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "query": {
      "type": "string",
      "description": "The SQL query to execute"
    },
    "params": {
      "type": "array",
      "description": "Optional query parameters for prepared statements",
      "items": {
        "type": ["string", "number", "boolean", "null"]
      }
    }
  },
  "required": ["query"]
}
```

**Example Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "db_query",
    "arguments": {
      "query": "SELECT * FROM \"Projects\" LIMIT 5"
    }
  }
}
```

**Example Response**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"rowCount\":5,\"fields\":[...],\"rows\":[...]}"
      }
    ]
  }
}
```

---

### Tool 2: `db_tables_list`
**Purpose**: List all tables in the database

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "schema": {
      "type": "string",
      "description": "Database schema name (default: public)",
      "default": "public"
    }
  }
}
```

**Example Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "db_tables_list",
    "arguments": {
      "schema": "public"
    }
  }
}
```

**Example Response**:
```json
{
  "success": true,
  "schema": "public",
  "tables": [
    "Projects",
    "Users",
    "WorkOrders",
    "WorkItems",
    "Gateways",
    ...
  ],
  "count": 36
}
```

---

### Tool 3: `db_schema_get`
**Purpose**: Get detailed schema information for a table

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "table_name": {
      "type": "string",
      "description": "Name of the table"
    },
    "schema": {
      "type": "string",
      "description": "Database schema name (default: public)",
      "default": "public"
    }
  },
  "required": ["table_name"]
}
```

**Example Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "db_schema_get",
    "arguments": {
      "table_name": "Projects",
      "schema": "public"
    }
  }
}
```

**Example Response**:
```json
{
  "success": true,
  "schema": {
    "tableName": "Projects",
    "columns": [
      {
        "name": "Id",
        "type": "uuid",
        "nullable": false,
        "default": null,
        "isPrimaryKey": true
      },
      {
        "name": "proj_name",
        "type": "character varying",
        "nullable": false,
        "default": null,
        "isPrimaryKey": false
      },
      ...
    ],
    "indexes": [...]
  }
}
```

---

### Tool 4: `db_sample_data`
**Purpose**: Get sample data from a table

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "table_name": {
      "type": "string",
      "description": "Name of the table"
    },
    "limit": {
      "type": "number",
      "description": "Number of rows to return (default: 10)",
      "default": 10
    }
  },
  "required": ["table_name"]
}
```

**Example Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "db_sample_data",
    "arguments": {
      "table_name": "Users",
      "limit": 5
    }
  }
}
```

**Example Response**:
```json
{
  "success": true,
  "table": "Users",
  "rowCount": 5,
  "rows": [
    {
      "Id": "b820c5ae-2483-4077-85f2-82a9bf484964",
      "Name": "Consonance Test",
      "Email": "test.consonance@gmail.com",
      ...
    },
    ...
  ]
}
```

---

### Tool 5: `db_connection_test`
**Purpose**: Test database connectivity and health

**Input Schema**:
```json
{
  "type": "object",
  "properties": {}
}
```

**Example Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": {
    "name": "db_connection_test",
    "arguments": {}
  }
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Database connection successful",
  "config": {
    "host": "localhost",
    "database": "test",
    "type": "postgres",
    "readOnly": false
  }
}
```

---

## 2️⃣ RESOURCES - Data Access

Resources provide static or dynamic data that can be read by the LLM.

### Resource 1: `db://connection/info`
**Purpose**: Get current database connection information

**List Resources Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "resources/list"
}
```

**List Resources Response**:
```json
{
  "resources": [
    {
      "uri": "db://connection/info",
      "name": "Database Connection Info",
      "description": "Current database connection information",
      "mimeType": "application/json"
    },
    {
      "uri": "db://schema/Projects",
      "name": "Schema: Projects",
      "description": "Table schema for Projects",
      "mimeType": "application/json"
    },
    ...
  ]
}
```

**Read Resource Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "resources/read",
  "params": {
    "uri": "db://connection/info"
  }
}
```

**Read Resource Response**:
```json
{
  "contents": [
    {
      "uri": "db://connection/info",
      "mimeType": "application/json",
      "text": "{\"type\":\"postgres\",\"host\":\"localhost\",\"database\":\"test\",\"readOnly\":false}"
    }
  ]
}
```

---

### Resource 2: `db://schema/{table_name}`
**Purpose**: Get schema for any table dynamically

**Read Resource Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 8,
  "method": "resources/read",
  "params": {
    "uri": "db://schema/WorkOrders"
  }
}
```

**Read Resource Response**:
```json
{
  "contents": [
    {
      "uri": "db://schema/WorkOrders",
      "mimeType": "application/json",
      "text": "{\"tableName\":\"WorkOrders\",\"columns\":[...],\"indexes\":[...]}"
    }
  ]
}
```

---

## 3️⃣ PROMPTS - Reusable Templates

Prompts provide pre-built interaction templates for common tasks.

### Prompt 1: `query_optimizer`
**Purpose**: Help optimize SQL queries

**List Prompts Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 9,
  "method": "prompts/list"
}
```

**List Prompts Response**:
```json
{
  "prompts": [
    {
      "name": "query_optimizer",
      "description": "Help optimize a SQL query",
      "arguments": [
        {
          "name": "query",
          "description": "The SQL query to optimize",
          "required": true
        }
      ]
    },
    {
      "name": "data_analysis",
      "description": "Generate analysis queries for a table",
      "arguments": [
        {
          "name": "table_name",
          "description": "The table to analyze",
          "required": true
        }
      ]
    }
  ]
}
```

**Get Prompt Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 10,
  "method": "prompts/get",
  "params": {
    "name": "query_optimizer",
    "arguments": {
      "query": "SELECT * FROM WorkItems WHERE Status = 'Pending'"
    }
  }
}
```

**Get Prompt Response**:
```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "Please analyze and optimize this SQL query:\n\nSELECT * FROM WorkItems WHERE Status = 'Pending'\n\nProvide:\n1. Performance analysis\n2. Optimization suggestions\n3. Index recommendations\n4. Potential issues"
      }
    }
  ]
}
```

---

### Prompt 2: `data_analysis`
**Purpose**: Generate analysis queries for a table

**Get Prompt Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 11,
  "method": "prompts/get",
  "params": {
    "name": "data_analysis",
    "arguments": {
      "table_name": "Projects"
    }
  }
}
```

**Get Prompt Response**:
```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "Generate analysis queries for table: Projects\n\nSchema:\n{...schema details...}\n\nProvide queries for:\n1. Row count\n2. Null value analysis\n3. Data distribution\n4. Common patterns"
      }
    }
  ]
}
```

---

## 4️⃣ SAMPLING - LLM Interaction (Client Capability)

**Note**: Sampling is a **client capability**, not a server capability. The MCP server can request the client to invoke an LLM.

### How Sampling Works

The server can call back to the client to get LLM completions:

**Server Request to Client**:
```json
{
  "jsonrpc": "2.0",
  "id": 12,
  "method": "sampling/createMessage",
  "params": {
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "Based on this database schema, suggest the most efficient way to query all pending work items with their assigned users."
        }
      }
    ],
    "maxTokens": 1000
  }
}
```

**Client Response with LLM Result**:
```json
{
  "jsonrpc": "2.0",
  "id": 12,
  "result": {
    "role": "assistant",
    "content": {
      "type": "text",
      "text": "To efficiently query pending work items with assigned users, use this optimized query:\n\nSELECT wi.*, u.Name, u.Email\nFROM WorkItems wi\nJOIN Users u ON wi.WorkDoneBy = u.Id\nWHERE wi.Status = 'Pending'\nORDER BY wi.CreatedAt DESC;"
    }
  }
}
```

**Use Case**: Your MCP server could use sampling to:
- Generate complex SQL queries
- Provide intelligent suggestions
- Analyze query performance
- Create data insights

---

## 5️⃣ NOTIFICATIONS - Real-time Updates

Servers can send notifications to clients about state changes.

### Example: Tool List Changed

When new tools are added or modified:

**Server Notification**:
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed"
}
```

**Client Action**: Re-fetch tools list

---

## 🔄 COMPLETE END-TO-END JOURNEY

### Scenario: Analyze Projects in the Database

```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: User Query                                          │
│ User: "Show me all projects and their status"              │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 2: OpenCode (MCP Host) → LLM                          │
│ LLM analyzes request and decides to use MCP tools          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 3: LLM → MCP Client                                   │
│ "I need to use the db_tables_list and db_query tools"      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 4: MCP Client → MCP Server (Tool Discovery)           │
│ Request: tools/list                                         │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 5: MCP Server Response                                 │
│ Returns: 5 tools with schemas                              │
│ - db_query                                                 │
│ - db_tables_list                                           │
│ - db_schema_get                                            │
│ - db_sample_data                                           │
│ - db_connection_test                                       │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 6: MCP Client → MCP Server (Execute Tool #1)          │
│ Request: tools/call                                         │
│ Tool: db_tables_list                                        │
│ Arguments: { schema: "public" }                            │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 7: MCP Server → PostgreSQL                            │
│ Query: SELECT table_name FROM information_schema.tables    │
│        WHERE table_schema = 'public'                       │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 8: PostgreSQL → MCP Server                            │
│ Result: 36 tables including "Projects"                     │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 9: MCP Server → MCP Client (Tool Result #1)           │
│ Response: { success: true, tables: [...], count: 36 }      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 10: MCP Client → LLM                                  │
│ "Found 36 tables. Projects table exists."                  │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 11: LLM Decision                                       │
│ "Now query the Projects table"                             │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 12: MCP Client → MCP Server (Execute Tool #2)         │
│ Request: tools/call                                         │
│ Tool: db_query                                              │
│ Arguments: {                                               │
│   query: "SELECT * FROM \"Projects\""                      │
│ }                                                          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 13: MCP Server → Validation                           │
│ - SQL Injection check ✓                                    │
│ - Read-only mode check ✓                                   │
│ - Query timeout set (30s) ✓                                │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 14: MCP Server → PostgreSQL (via Connection Pool)     │
│ Execute: SELECT * FROM "Projects"                          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 15: PostgreSQL → MCP Server                           │
│ Result: 15 rows with project data                         │
│ Fields: Id, proj_name, proj_details, customer, etc.        │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 16: MCP Server → Logging                              │
│ Log: Query executed successfully                           │
│ Duration: 45ms, RowCount: 15                               │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 17: MCP Server → MCP Client (Tool Result #2)          │
│ Response: {                                                │
│   success: true,                                           │
│   rowCount: 15,                                            │
│   rows: [... 15 project objects ...]                       │
│ }                                                          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 18: MCP Client → LLM                                  │
│ "Here's the data from 15 projects"                         │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 19: LLM → Processing                                  │
│ Analyze, format, and summarize project data                │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 20: LLM → OpenCode → User                            │
│ "I found 15 projects in your database:                     │
│                                                            │
│ 1. Test Project (Customer: Rajdeep)                       │
│ 2. Cyan_Test (Customer: Internal testing)                 │
│ 3. Consonance Test (Customer: Aindrila Bhowmick)          │
│ ... and 12 more projects                                  │
│                                                            │
│ Would you like to see more details about any project?"     │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 ALL CAPABILITIES SUMMARY

| Capability | Count | Description |
|-----------|-------|-------------|
| **Tools** | 5 | Executable database operations |
| **Resources** | 37+ | Dynamic (36 tables + connection info) |
| **Prompts** | 2 | Query optimizer, data analysis |
| **Sampling** | ✓ | LLM interaction (client capability) |
| **Notifications** | ✓ | Real-time updates |

---

## 🎯 REAL-WORLD USE CASES

### Use Case 1: Data Analysis
```
User → "Analyze work item distribution by status"
  → LLM uses db_query tool
  → Server executes: SELECT Status, COUNT(*) FROM WorkItems GROUP BY Status
  → Returns aggregated data
  → LLM creates visualization/summary
```

### Use Case 2: Schema Exploration
```
User → "What's in the Users table?"
  → LLM uses db_schema_get tool
  → Server returns table structure
  → LLM uses db_sample_data tool
  → Server returns example rows
  → LLM explains table purpose and data
```

### Use Case 3: Query Optimization
```
User → "Optimize my slow query"
  → LLM uses query_optimizer prompt
  → Gets structured analysis template
  → Uses db_schema_get for index info
  → Provides optimization recommendations
```

### Use Case 4: Multi-Table Analysis
```
User → "Show me pending work items with user details"
  → LLM discovers tables with db_tables_list
  → Gets schemas with db_schema_get
  → Constructs JOIN query
  → Executes with db_query
  → Formats results
```

---

## 🔧 TECHNICAL IMPLEMENTATION

All capabilities are implemented in:
- **Server**: `/packages/database/src/index.ts`
- **PostgreSQL Client**: `/packages/database/src/postgres.ts`
- **Core Utilities**: `/packages/core/src/`

---

**Your MCP Database Server is fully functional with all MCP capabilities!**
