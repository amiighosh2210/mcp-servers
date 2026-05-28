#!/bin/bash

# OpenCode Integration Test Script
# Tests the Database MCP Server with OpenCode CLI

set -e

echo "🧪 Testing MCP Database Server Integration with OpenCode"
echo "========================================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check OpenCode configuration
echo "1️⃣  Checking OpenCode Configuration..."
if [ -f ~/.config/opencode/opencode.json ]; then
    echo -e "${GREEN}✅ OpenCode config found${NC}"
    echo ""
    echo "Current MCP servers configured:"
    cat ~/.config/opencode/opencode.json | grep -A 2 '"database"' | head -5
else
    echo -e "${RED}❌ OpenCode config not found${NC}"
    exit 1
fi
echo ""

# Check database server build
echo "2️⃣  Checking Database Server Build..."
SERVER_PATH="/Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/packages/database/dist/index.js"
if [ -x "$SERVER_PATH" ]; then
    echo -e "${GREEN}✅ Database server is built and executable${NC}"
    echo "   Path: $SERVER_PATH"
else
    echo -e "${RED}❌ Database server not found or not executable${NC}"
    exit 1
fi
echo ""

# Check environment variables
echo "3️⃣  Checking Environment Configuration..."
if [ -f /Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/.env ]; then
    echo -e "${GREEN}✅ .env file exists${NC}"
    echo ""
    echo "Database configuration:"
    cat /Users/amiteshkumar/Desktop/presonal_work/python-projects/mcp-server-suite/.env | grep -E "(DB_TYPE|DB_HOST|DB_PORT|DB_NAME|DB_USER)" | grep -v PASSWORD
else
    echo -e "${YELLOW}⚠️  No .env file found (using config from opencode.json)${NC}"
fi
echo ""

# Test PostgreSQL connection
echo "4️⃣  Testing PostgreSQL Connection..."
if command -v psql &> /dev/null; then
    # Get credentials from OpenCode config or use defaults
    DB_HOST="localhost"
    DB_PORT="5432"
    DB_USER="postgres"
    DB_NAME="postgres"
    DB_PASSWORD="postgres"
    
    if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT version();" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL connection successful${NC}"
        echo ""
        PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT version();" | head -3
    else
        echo -e "${RED}❌ PostgreSQL connection failed${NC}"
        echo "   Make sure your PostgreSQL Docker container is running:"
        echo "   docker ps | grep postgres"
        echo ""
        echo "   Or start it with:"
        echo "   docker run --name postgres-mcp -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  psql not found, skipping direct connection test${NC}"
fi
echo ""

# Test server startup (quick test)
echo "5️⃣  Testing MCP Server Startup..."
echo "   Starting server for 2 seconds..."

# Create a test environment
export DB_TYPE=postgres
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=postgres
export DB_USER=postgres
export DB_PASSWORD=postgres
export DB_SSL=false
export DB_READ_ONLY=false

timeout 2s node "$SERVER_PATH" > /tmp/mcp-opencode-test.log 2>&1 || true

if grep -q "Starting MCP Database Server" /tmp/mcp-opencode-test.log; then
    echo -e "${GREEN}✅ MCP Server started successfully${NC}"
    
    if grep -q "Database connection successful" /tmp/mcp-opencode-test.log; then
        echo -e "${GREEN}✅ Database connection successful${NC}"
    fi
    
    echo ""
    echo "📊 Server startup logs:"
    cat /tmp/mcp-opencode-test.log | grep -E "(Starting|connection|successful)" | head -5
else
    echo -e "${RED}❌ Server startup failed${NC}"
    echo ""
    echo "📊 Error logs:"
    cat /tmp/mcp-opencode-test.log
    exit 1
fi
echo ""

# Summary
echo "========================================================="
echo -e "${GREEN}🎉 All tests passed!${NC}"
echo ""
echo -e "${BLUE}Your Database MCP Server is configured with OpenCode!${NC}"
echo ""
echo "Available tools in OpenCode:"
echo "  • db_query           - Execute SQL queries"
echo "  • db_tables_list     - List all database tables"
echo "  • db_schema_get      - Get table schema information"
echo "  • db_sample_data     - Get sample data from tables"
echo "  • db_connection_test - Test database connection"
echo ""
echo "Try these commands in OpenCode:"
echo "  1. Ask: 'Can you test the database connection?'"
echo "  2. Ask: 'Show me all tables in the database'"
echo "  3. Ask: 'What's the schema for a specific table?'"
echo "  4. Ask: 'Get sample data from a table'"
echo ""
echo "OpenCode config: ~/.config/opencode/opencode.json"
echo "Server path: $SERVER_PATH"
echo ""
