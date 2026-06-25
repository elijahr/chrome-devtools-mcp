#!/usr/bin/env node
/**
 * Test switch_browser through the MCP protocol (stdio)
 * This simulates how Claude Code would call the tool
 */

import {spawn} from 'child_process';

const mcpServer = spawn('node', ['build/src/index.js', '--no-launch'], {
  stdio: ['pipe', 'pipe', 'inherit'], // stdin, stdout, stderr
  env: {
    ...process.env,
    DEBUG: 'mcp:log',
  },
});

let responseBuffer = '';
let messageId = 0;

mcpServer.stdout.on('data', (data) => {
  responseBuffer += data.toString();

  // Try to parse complete JSON-RPC messages
  const lines = responseBuffer.split('\n');
  responseBuffer = lines.pop() || ''; // Keep incomplete line

  for (const line of lines) {
    if (line.trim()) {
      try {
        const message = JSON.parse(line);
        console.error('📥 RECEIVED:', JSON.stringify(message, null, 2));

        // If this is the response to our switch_browser call
        if (message.id === 2 && message.result) {
          console.error('\n✅ SWITCH_BROWSER RESPONSE RECEIVED!');
          console.error('Response content:', JSON.stringify(message.result.content, null, 2));
          mcpServer.kill();
          process.exit(0);
        }

        // If this is an error
        if (message.id === 2 && message.error) {
          console.error('\n❌ SWITCH_BROWSER ERROR!');
          console.error('Error:', JSON.stringify(message.error, null, 2));
          mcpServer.kill();
          process.exit(1);
        }

      } catch (e) {
        console.error('⚠️  Failed to parse:', line);
      }
    }
  }
});

mcpServer.on('error', (error) => {
  console.error('❌ MCP Server error:', error);
  process.exit(1);
});

mcpServer.on('exit', (code) => {
  console.error(`\n🏁 MCP Server exited with code ${code}`);
});

// Send initialize request
function sendMessage(method, params, id) {
  const message = {
    jsonrpc: '2.0',
    id,
    method,
    params,
  };
  const json = JSON.stringify(message) + '\n';
  console.error('📤 SENDING:', JSON.stringify(message, null, 2));
  mcpServer.stdin.write(json);
}

// Wait a bit for server to start
setTimeout(() => {
  console.error('\n=== INITIALIZING MCP SERVER ===');
  sendMessage('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: {
      name: 'test-client',
      version: '1.0.0',
    },
  }, 1);
}, 500);

setTimeout(() => {
  console.error('\n=== CALLING SWITCH_BROWSER ===');
  sendMessage('tools/call', {
    name: 'switch_browser',
    arguments: {
      url: 'http://127.0.0.1:9223',
      timeout: 5000,
    },
  }, 2);
}, 1500);

// Timeout after 10 seconds
setTimeout(() => {
  console.error('\n⏱️  TIMEOUT: No response received after 10 seconds');
  console.error('This indicates the tool is hanging or not responding!');
  mcpServer.kill();
  process.exit(1);
}, 10000);
