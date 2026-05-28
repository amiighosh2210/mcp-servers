# MCP Server Suite - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                                  │
│  ┌──────────────────────┐         ┌──────────────────────┐         │
│  │   Claude Desktop     │         │    OpenCode CLI      │         │
│  │   (MCP Host)         │         │    (MCP Host)        │         │
│  └──────────┬───────────┘         └──────────┬───────────┘         │
└─────────────┼──────────────────────────────────┼───────────────────┘
              │                                  │
              └──────────────┬───────────────────┘
                             │
                   MCP Protocol (JSON-RPC 2.0)
                   Transport: STDIO / HTTP SSE
                             │
┌────────────────────────────┼──────────────────────────────────────┐
│                            │  MCP SERVER LAYER                     │
│                            │                                       │
│  ┌─────────────────────────▼──────────────────────────────┐       │
│  │          Database MCP Server (PostgreSQL)              │       │
│  │  ┌──────────────────────────────────────────────────┐  │       │
│  │  │  MCP Protocol Handler                            │  │       │
│  │  │  - Lifecycle Management                          │  │       │
│  │  │  - Tool Discovery & Execution                    │  │       │
│  │  │  - Resource Exposure                             │  │       │
│  │  │  - Prompt Templates                              │  │       │
│  │  └──────────────────┬───────────────────────────────┘  │       │
│  │                     │                                   │       │
│  │  ┌──────────────────▼───────────────────────────────┐  │       │
│  │  │  Shared Core Utilities                           │  │       │
│  │  │  - Logger (Structured JSON)                      │  │       │
│  │  │  - SQL Validator (Security)                      │  │       │
│  │  │  - Config Manager (Env + Zod)                    │  │       │
│  │  │  - Error Handling                                │  │       │
│  │  └──────────────────┬───────────────────────────────┘  │       │
│  │                     │                                   │       │
│  │  ┌──────────────────▼───────────────────────────────┐  │       │
│  │  │  PostgreSQL Client                               │  │       │
│  │  │  - Connection Pool (max 10)                      │  │       │
│  │  │  - Query Execution                               │  │       │
│  │  │  - Schema Inspection                             │  │       │
│  │  │  - Health Checks                                 │  │       │
│  │  └──────────────────┬───────────────────────────────┘  │       │
│  └─────────────────────┼──────────────────────────────────┘       │
└────────────────────────┼───────────────────────────────────────────┘
                         │
                         │ TCP/IP Connection
                         │ (with pooling)
                         │
┌────────────────────────▼───────────────────────────────────────────┐
│                    DATA LAYER                                      │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │              PostgreSQL Database (Docker)                     │ │
│  │  - Tables                                                     │ │
│  │  - Schemas                                                    │ │
│  │  - Indexes                                                    │ │
│  │  - Data                                                       │ │
│  └──────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

## 📦 Component Breakdown

### 1. Client Layer
**Claude Desktop / OpenCode CLI**
- Acts as MCP Host
- Creates MCP Client instances
- Connects to MCP Servers
- Presents tools to LLM
- Handles user interactions

### 2. MCP Server Layer

#### Database MCP Server
```
┌─────────────────────────────────┐
│  MCP Protocol Implementation    │
│  ────────────────────────────── │
│  • Lifecycle Management         │
│    - initialize()               │
│    - shutdown()                 │
│  • Tool Handlers                │
│    - listTools()                │
│    - callTool()                 │
│  • Resource Handlers            │
│    - listResources()            │
│    - readResource()             │
│  • Prompt Handlers              │
│    - listPrompts()              │
│    - getPrompt()                │
└─────────────────────────────────┘
```

#### Core Utilities Package
```
┌─────────────────────────────────┐
│  @mcp-servers/core              │
│  ────────────────────────────── │
│  • Logger                       │
│    - Structured JSON logging    │
│    - Context propagation        │
│  • SQL Validator                │
│    - Injection prevention       │
│    - Read-only enforcement      │
│  • Config Manager               │
│    - Env variable loading       │
│    - Zod schema validation      │
│  • Error Classes                │
│    - MCPError                   │
│    - ValidationError            │
│    - ConnectionError            │
└─────────────────────────────────┘
```

#### PostgreSQL Client
```
┌─────────────────────────────────┐
│  PostgreSQL Client              │
│  ────────────────────────────── │
│  • Connection Pool              │
│    - Max connections: 10        │
│    - Idle timeout: 30s          │
│    - Connection timeout: 5s     │
│  • Query Executor               │
│    - Parameterized queries      │
│    - Timeout enforcement        │
│    - Result formatting          │
│  • Schema Inspector             │
│    - Table listing              │
│    - Column metadata            │
│    - Index information          │
│  • Health Monitor               │
│    - Connection testing         │
│    - Version checking           │
└─────────────────────────────────┘
```

### 3. Data Layer
**PostgreSQL Database (Docker)**
- Stores application data
- Enforces schemas
- Handles queries
- Maintains indexes

## 🔄 Request Flow

### Example: Execute Query Tool

```
1. User (Claude Desktop)
   ↓
   "Show me all users"
   ↓
2. Claude LLM
   ↓
   Decides to use db_query tool
   ↓
3. MCP Client (in Claude)
   ↓
   JSON-RPC Request:
   {
     "method": "tools/call",
     "params": {
       "name": "db_query",
       "arguments": {
         "query": "SELECT * FROM users LIMIT 10"
       }
     }
   }
   ↓
4. MCP Server (Database)
   ↓
   • Receives request
   • Validates query (SQL Validator)
   • Logs request (Logger)
   ↓
5. PostgreSQL Client
   ↓
   • Gets connection from pool
   • Executes query with timeout
   • Formats results
   ↓
6. PostgreSQL Database
   ↓
   • Executes SQL
   • Returns rows
   ↓
7. PostgreSQL Client
   ↓
   • Formats response
   • Returns to MCP Server
   ↓
8. MCP Server
   ↓
   • Logs response
   • Creates MCP response
   JSON-RPC Response:
   {
     "result": {
       "content": [{
         "type": "text",
         "text": "{ rows: [...], rowCount: 10 }"
       }]
     }
   }
   ↓
9. MCP Client
   ↓
   • Receives response
   • Passes to LLM
   ↓
10. Claude LLM
    ↓
    • Processes results
    • Generates user response
    ↓
11. User sees: "I found 10 users..."
```

## 🔒 Security Architecture

```
┌─────────────────────────────────────────┐
│         Security Layers                 │
├─────────────────────────────────────────┤
│ 1. Input Validation                     │
│    • Zod schema validation              │
│    • Type checking                      │
├─────────────────────────────────────────┤
│ 2. SQL Injection Prevention             │
│    • Pattern detection                  │
│    • Dangerous keyword blocking         │
│    • Identifier sanitization            │
├─────────────────────────────────────────┤
│ 3. Query Safety                         │
│    • Parameterized queries              │
│    • Read-only mode option              │
│    • Query timeouts                     │
├─────────────────────────────────────────┤
│ 4. Connection Security                  │
│    • SSL/TLS support                    │
│    • Connection pooling                 │
│    • Credential management              │
├─────────────────────────────────────────┤
│ 5. Error Handling                       │
│    • Sanitized error messages           │
│    • No credential leakage              │
│    • Structured logging                 │
└─────────────────────────────────────────┘
```

## 📊 Data Flow Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Claude  │────▶│   MCP    │────▶│ Database │────▶│PostgreSQL│
│ Desktop  │◀────│  Server  │◀────│  Client  │◀────│   DB     │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                 │                │
     │ Tool Request   │ Validate Query  │ Execute Query  │
     │                │                 │                │
     │ Tool Response  │ Format Result   │ Return Rows    │
     │                │                 │                │
     ▼                ▼                 ▼                ▼
   User          MCP Protocol      Connection Pool   Database
  Interface      Implementation         Manager        Engine
```

## 🎯 Tool Architecture

### Tool Registration & Discovery
```
1. Server Startup
   ↓
2. Register Tools
   - db_query
   - db_tables_list
   - db_schema_get
   - db_sample_data
   - db_connection_test
   ↓
3. Client Connects
   ↓
4. Client: tools/list request
   ↓
5. Server: Returns tool metadata
   - name
   - description
   - inputSchema (JSON Schema)
   ↓
6. Client caches tools
   ↓
7. LLM can now use tools
```

### Tool Execution Pipeline
```
Request → Validation → Authorization → Execution → Formatting → Response
   │           │             │              │            │           │
   │           │             │              │            │           │
   ▼           ▼             ▼              ▼            ▼           ▼
Input       Schema       Read-only      Database     Result      MCP
Parsing     Check        Check          Query        Transform   Protocol
```

## 🔧 Configuration Architecture

```
┌─────────────────────────────────────────┐
│       Configuration Sources             │
├─────────────────────────────────────────┤
│ 1. Environment Variables                │
│    • DB_HOST, DB_PORT, etc.             │
│    • Loaded from .env file              │
├─────────────────────────────────────────┤
│ 2. Zod Schema Validation                │
│    • Type checking                      │
│    • Default values                     │
│    • Transform functions                │
├─────────────────────────────────────────┤
│ 3. Runtime Configuration                │
│    • Connection pool settings           │
│    • Timeout values                     │
│    • Security flags                     │
└─────────────────────────────────────────┘
```

## 📈 Scalability Architecture

### Current: Database Server Only
```
┌─────────────┐
│   Claude    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Database   │
│   Server    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ PostgreSQL  │
└─────────────┘
```

### Future: 5 Server Suite
```
┌─────────────┐
│   Claude    │
└──────┬──────┘
       │
       ├────────┬────────┬────────┬────────┐
       │        │        │        │        │
       ▼        ▼        ▼        ▼        ▼
┌──────────┐┌──────┐┌──────┐┌──────┐┌────────┐
│ Database ││Conflu││ Jira ││ Code ││Calendar│
│  Server  ││ence  ││Server││Search││ Server │
└────┬─────┘└───┬──┘└───┬──┘└───┬──┘└────┬───┘
     │          │       │       │        │
     ▼          ▼       ▼       ▼        ▼
┌──────────────────────────────────────────┐
│        External Systems & APIs           │
└──────────────────────────────────────────┘
```

## 🎓 Summary

This architecture provides:
- ✅ **Modularity**: Shared core, independent servers
- ✅ **Security**: Multiple layers of protection
- ✅ **Scalability**: Ready for 4 more servers
- ✅ **Maintainability**: Clear separation of concerns
- ✅ **Type Safety**: TypeScript throughout
- ✅ **Performance**: Connection pooling, efficient queries
- ✅ **Developer Experience**: Clear interfaces, comprehensive logging
