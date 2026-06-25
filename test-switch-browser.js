#!/usr/bin/env node
/**
 * Test script to trigger switch_browser and observe where it hangs
 */

import {switchBrowser} from './build/src/tools/switch_browser.js';
import {McpResponse} from './build/src/McpResponse.js';
import {getBrowser, setBrowser} from './build/src/browser.js';
import {setContextInstance} from './build/src/context.js';
import puppeteer from 'puppeteer';
import logger from 'debug';

const log = logger('test');
logger.enable('*');

async function runTest() {
  console.error('=== TEST START ===');
  console.error('Step 1: Launch initial browser');

  // Launch initial browser to have something to switch from
  const initialBrowser = await puppeteer.launch({
    headless: true,
  });

  setBrowser(initialBrowser);
  console.error('Step 2: Initial browser launched');

  // Create mock context
  setContextInstance(null);

  console.error('Step 3: Calling switch_browser with HTTP URL');
  console.error('Target URL: http://127.0.0.1:9223');
  console.error('Timeout: 5000ms');
  console.error('---');

  const response = new McpResponse();

  try {
    const startTime = Date.now();

    await switchBrowser.handler(
      {
        params: {
          url: 'http://127.0.0.1:9223',
          timeout: 5000,
        },
      },
      response,
      null, // context not needed for this test
    );

    const elapsed = Date.now() - startTime;
    console.error('---');
    console.error(`✓ SUCCESS: switch_browser completed in ${elapsed}ms`);
    console.error('Response lines:', response.responseLines);

  } catch (error) {
    const elapsed = Date.now() - startTime;
    console.error('---');
    console.error(`✗ ERROR after ${elapsed}ms:`, error.message);
    console.error('Stack:', error.stack);
  } finally {
    console.error('Step 4: Cleaning up');
    const currentBrowser = getBrowser();
    if (currentBrowser?.connected) {
      await currentBrowser.close();
    }
    if (initialBrowser?.connected) {
      await initialBrowser.close();
    }
    console.error('=== TEST END ===');
    process.exit(0);
  }
}

runTest().catch(error => {
  console.error('FATAL ERROR:', error);
  process.exit(1);
});
