#!/bin/bash
# Development wrapper for chrome-devtools-mcp
# Starts TypeScript watch mode and runs MCP server with auto-reload

set -e
cd "$(dirname "$0")"

# Start tsc --watch in background if not already running
if ! pgrep -f "tsc --watch" > /dev/null; then
    npx tsc --watch > /tmp/chrome-devtools-mcp-tsc.log 2>&1 &
    # Give tsc a moment to do initial build
    sleep 2
fi

# Use nodemon to watch build/ and restart server on changes
# nodemon will pass through stdin/stdout for MCP protocol
# --quiet suppresses nodemon's own output (only shows app output)
# DEBUG=mcp:log enables MCP protocol logging
# --logFile enables additional debug logging to file
DEBUG=mcp:log exec npx nodemon \
    --quiet \
    --watch build \
    --exec "node build/src/index.js --logFile=/tmp/chrome-devtools-mcp-debug.log" \
    -- "$@"
