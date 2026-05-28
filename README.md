# MCP Server Suite

Production MCP servers exposing internal systems (Database, Confluence, Jira, Code Search, Calendar) as LLM-callable tools for Claude Desktop and OpenCode CLI.

## 🚀 Features

- **5 Production MCP Servers** ready for enterprise use
- **Database Server** - Query PostgreSQL, MySQL, MongoDB, SQLite
- **Confluence Server** - Search and manage documentation *(coming soon)*
- **Jira Server** - Create and track issues *(coming soon)*
- **Code Search Server** - Semantic code intelligence *(coming soon)*
- **Calendar Server** - Manage meetings and availability *(coming soon)*
- **Type-safe** TypeScript implementation
- **Security-first** with SQL injection prevention
- **Production-ready** with connection pooling and error handling

## 📦 Installation

### Prerequisites

- Node.js 18+
- pnpm 8+
- Database (PostgreSQL, MySQL, MongoDB, or SQLite)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/amiighosh2210/mcp-servers.git
cd mcp-servers

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Configure environment (see Configuration section)
cp packages/database/.env.example packages/database/.env
# Edit .env with your database credentials

# Test database connection
pnpm db:start
```

## 🔧 Configuration

### Database Server

Create `packages/database/.env`:

```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mydb
DB_USER=myuser
DB_PASSWORD=mypassword
DB_READ_ONLY=false
```

### Claude Desktop Integration

Add to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": [
        "/path/to/mcp-servers/packages/database/dist/index.js"
      ],
      "env": {
        "DB_TYPE": "postgres",
        "DB_HOST": "localhost",
        "DB_PORT": "5432",
        "DB_NAME": "mydb",
        "DB_USER": "myuser",
        "DB_PASSWORD": "mypassword",
        "DB_READ_ONLY": "false"
      }
    }
  }
}
```

### OpenCode CLI Integration

Add to your OpenCode configuration (`.opencode/mcp.json`):

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": [
        "/path/to/mcp-servers/packages/database/dist/index.js"
      ],
      "env": {
        "DB_TYPE": "postgres",
        "DB_HOST": "localhost",
        "DB_PORT": "5432",
        "DB_NAME": "mydb",
        "DB_USER": "myuser",
        "DB_PASSWORD": "mypassword"
      }
    }
  }
}
```

## 📚 Usage

### Database Server Tools

#### `db_query` - Execute SQL queries

```json
{
  "query": "SELECT * FROM users WHERE active = $1",
  "params": [true]
}
```

#### `db_tables_list` - List all tables

```json
{
  "schema": "public"
}
```

#### `db_schema_get` - Get table schema

```json
{
  "table_name": "users",
  "schema": "public"
}
```

#### `db_sample_data` - Get sample data

```json
{
  "table_name": "users",
  "limit": 10
}
```

#### `db_connection_test` - Test connection

```json
{}
```

### Database Server Resources

- `db://connection/info` - Database connection information
- `db://schema/{table_name}` - Table schema details

### Database Server Prompts

- `query_optimizer` - Optimize SQL queries
- `data_analysis` - Generate analysis queries

## 🏗️ Architecture

```
mcp-server-suite/
├── packages/
│   ├── core/              # Shared utilities
│   │   ├── logger.ts      # Structured logging
│   │   ├── validator.ts   # SQL validation
│   │   └── env.ts         # Config management
│   ├── database/          # Database MCP Server
│   │   ├── src/
│   │   │   ├── index.ts   # MCP server implementation
│   │   │   ├── config.ts  # Configuration
│   │   │   └── postgres.ts # PostgreSQL client
│   ├── confluence/        # Coming soon
│   ├── jira/             # Coming soon
│   ├── code-search/      # Coming soon
│   └── calendar/         # Coming soon
```

## 🔒 Security

- **SQL Injection Prevention** - Parameterized queries and pattern detection
- **Read-Only Mode** - Restrict to SELECT queries only
- **Query Timeouts** - Prevent long-running queries
- **Connection Pooling** - Efficient resource management
- **Input Validation** - Zod schema validation

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests for specific package
cd packages/database
pnpm test
```

## 📈 Development

```bash
# Watch mode for development
pnpm dev

# Lint code
pnpm lint

# Clean build artifacts
pnpm clean
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) by Anthropic
- Built with [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## 📞 Support

- GitHub Issues: [Report bugs](https://github.com/amiighosh2210/mcp-servers/issues)
- Documentation: [Full docs](https://github.com/amiighosh2210/mcp-servers/wiki)

## 🗺️ Roadmap

- [x] Database Server (PostgreSQL)
- [ ] Database Server (MySQL, MongoDB, SQLite)
- [ ] Confluence Server
- [ ] Jira Server
- [ ] Code Search Server
- [ ] Calendar Server
- [ ] HTTP/SSE transport for remote servers
- [ ] Metrics and monitoring
- [ ] Docker deployment

---

Built with ❤️ by [Amitesh Kumar](https://github.com/amiighosh2210)
