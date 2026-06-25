# Development Setup

## Live Development Workflow

This setup uses **one command** that handles both watching for changes AND running the MCP server with auto-reload.

### How It Works

The `dev.sh` script:
1. Starts `tsc --watch` in the background (auto-rebuilds on file changes)
2. Runs the MCP server with `nodemon` (auto-restarts when build changes)
3. All in one command!

### Your Workflow

1. **Edit source files** in `src/`
2. **Save** - changes automatically:
   - Trigger TypeScript rebuild (~1-2 seconds)
   - Restart the MCP server
3. **That's it!** No manual steps, no restarts needed.

### MCP Configuration

Located in `~/.claude-work/.claude.json`:

```json
{
  "type": "stdio",
  "command": "/Users/elijahrutschman/Development/chrome-devtools-mcp/dev.sh",
  "args": ["--no-launch"],
  "env": {}
}
```

When Claude Code starts the MCP server, `dev.sh` automatically:
- Ensures `tsc --watch` is running
- Starts the MCP server with auto-reload on file changes

### Monitoring Build Status

To see TypeScript compilation output:

```bash
tail -f /tmp/chrome-devtools-mcp-tsc.log
```

### Manual Build (if needed)

If you need to build without running the server:

```bash
npm run build
```

### Stopping Background Processes

The `tsc --watch` process persists in the background. To stop it:

```bash
pkill -f "tsc --watch"
```
