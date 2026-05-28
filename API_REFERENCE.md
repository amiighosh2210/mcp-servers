# MCP Database Server - API Reference

## 🔌 Connection & Lifecycle

### Initialize Connection
```json
Request:
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "opencode",
      "version": "1.0.0"
    }
  }
}

Response:
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {},
      "resources": {},
      "prompts": {}
    },
    "serverInfo": {
      "name": "mcp-server-database",
      "version": "1.0.0"
    }
  }
}
```

---

## 🛠️ TOOLS API

### List All Tools
```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list"
  }'
```

**Response**:
```json
{
  "tools": [
    {
      "name": "db_query",
      "description": "Execute a SQL query",
      "inputSchema": {
        "type": "object",
        "properties": {
          "query": { "type": "string" },
          "params": { "type": "array" }
        }
      }
    },
    ...
  ]
}
```

---

### Execute Tool: db_query
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "db_query",
    "arguments": {
      "query": "SELECT \"proj_name\", \"customer\" FROM \"Projects\" LIMIT 5"
    }
  }
}
```

**Success Response**:
```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"success\": true,
        \"rowCount\": 5,
        \"fields\": [
          {\"name\": \"proj_name\", \"dataType\": \"varchar\"},
          {\"name\": \"customer\", \"dataType\": \"varchar\"}
        ],
        \"rows\": [
          {\"proj_name\": \"Test Project\", \"customer\": \"Rajdeep\"},
          {\"proj_name\": \"Cyan_Test\", \"customer\": \"Internal testing\"},
          ...
        ]
      }"
    }
  ]
}
```

**Error Response**:
```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"success\": false,
        \"error\": \"Query contains dangerous patterns and was blocked\"
      }"
    }
  ],
  "isError": true
}
```

---

### Execute Tool: db_tables_list
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "db_tables_list",
    "arguments": {
      "schema": "public"
    }
  }
}
```

**Response**:
```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"success\": true,
        \"schema\": \"public\",
        \"tables\": [
          \"Projects\",
          \"Users\",
          \"WorkOrders\",
          \"WorkItems\",
          \"Gateways\",
          \"InstallationPlans\",
          ...
        ],
        \"count\": 36
      }"
    }
  ]
}
```

---

### Execute Tool: db_schema_get
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "db_schema_get",
    "arguments": {
      "table_name": "Users",
      "schema": "public"
    }
  }
}
```

**Response**:
```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"success\": true,
        \"schema\": {
          \"tableName\": \"Users\",
          \"columns\": [
            {
              \"name\": \"Id\",
              \"type\": \"uuid\",
              \"nullable\": false,
              \"default\": null,
              \"isPrimaryKey\": true
            },
            {
              \"name\": \"Name\",
              \"type\": \"character varying\",
              \"nullable\": false,
              \"default\": null,
              \"isPrimaryKey\": false
            },
            ...
          ],
          \"indexes\": [...]
        }
      }"
    }
  ]
}
```

---

### Execute Tool: db_sample_data
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": {
    "name": "db_sample_data",
    "arguments": {
      "table_name": "Projects",
      "limit": 3
    }
  }
}
```

**Response**:
```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"success\": true,
        \"table\": \"Projects\",
        \"rowCount\": 3,
        \"rows\": [
          {
            \"Id\": \"4bb6a809-239d-446b-a1b5-1e42fd85566e\",
            \"proj_name\": \"Test Project\",
            \"proj_details\": \"Test Project Details\",
            \"customer\": \"Rajdeep\",
            ...
          },
          ...
        ]
      }"
    }
  ]
}
```

---

### Execute Tool: db_connection_test
```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tools/call",
  "params": {
    "name": "db_connection_test",
    "arguments": {}
  }
}
```

**Response**:
```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"success\": true,
        \"message\": \"Database connection successful\",
        \"config\": {
          \"host\": \"localhost\",
          \"database\": \"test\",
          \"type\": \"postgres\",
          \"readOnly\": false
        }
      }"
    }
  ]
}
```

---

## 📦 RESOURCES API

### List All Resources
```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "resources/list"
}
```

**Response**:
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
    {
      "uri": "db://schema/Users",
      "name": "Schema: Users",
      "description": "Table schema for Users",
      "mimeType": "application/json"
    },
    ... (36 total table schemas)
  ]
}
```

---

### Read Resource: Connection Info
```json
{
  "jsonrpc": "2.0",
  "id": 8,
  "method": "resources/read",
  "params": {
    "uri": "db://connection/info"
  }
}
```

**Response**:
```json
{
  "contents": [
    {
      "uri": "db://connection/info",
      "mimeType": "application/json",
      "text": "{
        \"type\": \"postgres\",
        \"host\": \"localhost\",
        \"database\": \"test\",
        \"readOnly\": false
      }"
    }
  ]
}
```

---

### Read Resource: Table Schema
```json
{
  "jsonrpc": "2.0",
  "id": 9,
  "method": "resources/read",
  "params": {
    "uri": "db://schema/WorkOrders"
  }
}
```

**Response**:
```json
{
  "contents": [
    {
      "uri": "db://schema/WorkOrders",
      "mimeType": "application/json",
      "text": "{
        \"tableName\": \"WorkOrders\",
        \"columns\": [...],
        \"indexes\": [...]
      }"
    }
  ]
}
```

---

## 💬 PROMPTS API

### List All Prompts
```json
{
  "jsonrpc": "2.0",
  "id": 10,
  "method": "prompts/list"
}
```

**Response**:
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

---

### Get Prompt: Query Optimizer
```json
{
  "jsonrpc": "2.0",
  "id": 11,
  "method": "prompts/get",
  "params": {
    "name": "query_optimizer",
    "arguments": {
      "query": "SELECT * FROM \"WorkItems\" WHERE \"Status\" = 'Pending'"
    }
  }
}
```

**Response**:
```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "Please analyze and optimize this SQL query:\n\nSELECT * FROM \"WorkItems\" WHERE \"Status\" = 'Pending'\n\nProvide:\n1. Performance analysis\n2. Optimization suggestions\n3. Index recommendations\n4. Potential issues"
      }
    }
  ]
}
```

---

### Get Prompt: Data Analysis
```json
{
  "jsonrpc": "2.0",
  "id": 12,
  "method": "prompts/get",
  "params": {
    "name": "data_analysis",
    "arguments": {
      "table_name": "Projects"
    }
  }
}
```

**Response**:
```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "Generate analysis queries for table: Projects\n\nSchema:\n{...full schema...}\n\nProvide queries for:\n1. Row count\n2. Null value analysis\n3. Data distribution\n4. Common patterns"
      }
    }
  ]
}
```

---

## 🔔 NOTIFICATIONS

### Tool List Changed
Server sends when tools are added/removed/modified:

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed"
}
```

Client should respond by re-fetching tools list.

---

## 🔒 SECURITY FEATURES

### SQL Injection Prevention
The server blocks dangerous patterns:
```sql
-- ❌ BLOCKED
DROP TABLE Users;
DELETE FROM Projects;
TRUNCATE WorkItems;
ALTER TABLE Users ADD COLUMN;

-- ✅ ALLOWED
SELECT * FROM "Users";
SELECT COUNT(*) FROM "WorkItems" WHERE "Status" = 'Pending';
```

### Read-Only Mode
Set `DB_READ_ONLY=true` to restrict to SELECT queries only.

### Query Timeouts
All queries timeout after 30 seconds (configurable).

### Connection Pooling
Maximum 10 concurrent connections (configurable).

---

## 📈 PERFORMANCE

### Connection Pooling
```
Pool Size: 10 connections
Idle Timeout: 30 seconds
Connection Timeout: 5 seconds
Query Timeout: 30 seconds
```

### Caching
Resources are dynamically generated (no caching yet).

### Typical Response Times
- `db_connection_test`: ~50ms
- `db_tables_list`: ~100ms
- `db_schema_get`: ~150ms
- `db_query` (simple): ~50-200ms
- `db_query` (complex): ~200-2000ms

---

## 🐛 ERROR HANDLING

### Common Errors

**1. Database Connection Failed**
```json
{
  "success": false,
  "error": "connection to server at \"localhost\" (::1), port 5432 failed"
}
```

**2. Query Validation Failed**
```json
{
  "success": false,
  "error": "Query contains dangerous patterns and was blocked"
}
```

**3. Table Not Found**
```json
{
  "success": false,
  "error": "relation \"NonExistentTable\" does not exist"
}
```

**4. Query Timeout**
```json
{
  "success": false,
  "error": "Query execution timeout after 30000ms"
}
```

**5. Read-Only Mode Violation**
```json
{
  "success": false,
  "error": "Only SELECT queries are allowed in read-only mode"
}
```

---

## 📚 QUICK REFERENCE

### All Available Operations

| Operation | Method | Parameters |
|-----------|--------|------------|
| List tools | `tools/list` | - |
| Call tool | `tools/call` | `name`, `arguments` |
| List resources | `resources/list` | - |
| Read resource | `resources/read` | `uri` |
| List prompts | `prompts/list` | - |
| Get prompt | `prompts/get` | `name`, `arguments` |

### All Available Tools

| Tool | Purpose | Required Args |
|------|---------|---------------|
| `db_query` | Execute SQL | `query` |
| `db_tables_list` | List tables | - |
| `db_schema_get` | Get schema | `table_name` |
| `db_sample_data` | Preview data | `table_name` |
| `db_connection_test` | Test health | - |

### All Available Resources

| Resource URI | Description |
|-------------|-------------|
| `db://connection/info` | Connection metadata |
| `db://schema/{table}` | Table schema (36 tables) |

### All Available Prompts

| Prompt | Purpose | Required Args |
|--------|---------|---------------|
| `query_optimizer` | Optimize SQL | `query` |
| `data_analysis` | Analyze table | `table_name` |

---

**API Reference Complete!**

For implementation details, see: `MCP_CAPABILITIES_GUIDE.md`
