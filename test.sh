#!/bin/bash

# Test script for MCP Database Server
# This script verifies the server can start and connect to PostgreSQL

set -e  # Exit on error

echo "🧪 MCP Database Server Test Suite"
echo "================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating from .env.example...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit .env with your database credentials and run this script again.${NC}"
    exit 1
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

echo "📋 Configuration:"
echo "   Database Type: $DB_TYPE"
echo "   Host: $DB_HOST:$DB_PORT"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo "   Read-Only: $DB_READ_ONLY"
echo ""

# Test 1: Check if build exists
echo "1️⃣  Checking build..."
if [ ! -f "packages/database/dist/index.js" ]; then
    echo -e "${RED}❌ Build not found. Running build...${NC}"
    pnpm build
fi
echo -e "${GREEN}✅ Build exists${NC}"
echo ""

# Test 2: Check if PostgreSQL is accessible
echo "2️⃣  Testing PostgreSQL connection..."
if command -v psql &> /dev/null; then
    if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT version();" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL connection successful${NC}"
        PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT version();" | head -3
    else
        echo -e "${RED}❌ PostgreSQL connection failed${NC}"
        echo "   Make sure your PostgreSQL Docker container is running:"
        echo "   docker run --name postgres-mcp -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  psql not found, skipping direct connection test${NC}"
fi
echo ""

# Test 3: Check if MCP SDK is installed
echo "3️⃣  Checking dependencies..."
if [ -d "node_modules/@modelcontextprotocol" ]; then
    echo -e "${GREEN}✅ MCP SDK installed${NC}"
else
    echo -e "${RED}❌ MCP SDK not found. Installing dependencies...${NC}"
    pnpm install
fi
echo ""

# Test 4: Test server startup (will timeout after 3 seconds)
echo "4️⃣  Testing MCP server startup..."
echo "   Starting server for 3 seconds..."

# Start server in background and capture output
timeout 3s node packages/database/dist/index.js > /tmp/mcp-server-test.log 2>&1 || true

# Check logs for successful startup
if grep -q "Database connection successful" /tmp/mcp-server-test.log; then
    echo -e "${GREEN}✅ Server started successfully and connected to database${NC}"
    echo ""
    echo "📊 Server logs:"
    cat /tmp/mcp-server-test.log | grep -E "(Starting|connected|successful)" | head -5
else
    echo -e "${RED}❌ Server startup failed${NC}"
    echo ""
    echo "📊 Error logs:"
    cat /tmp/mcp-server-test.log
    exit 1
fi
echo ""

# Test 5: Verify executable permissions
echo "5️⃣  Checking executable permissions..."
if [ -x "packages/database/dist/index.js" ]; then
    echo -e "${GREEN}✅ Server is executable${NC}"
else
    echo -e "${YELLOW}⚠️  Adding executable permission...${NC}"
    chmod +x packages/database/dist/index.js
    echo -e "${GREEN}✅ Permission added${NC}"
fi
echo ""

# Summary
echo "================================="
echo -e "${GREEN}🎉 All tests passed!${NC}"
echo ""
echo "Next steps:"
echo "  1. Test manually: node packages/database/dist/index.js"
echo "  2. Configure Claude Desktop: see examples/claude_desktop_config.json"
echo "  3. Read the full guide: QUICKSTART.md"
echo ""
