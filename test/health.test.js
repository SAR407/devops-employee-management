
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

let server;
const PORT = 3101;
const HEALTH_URL = `http://localhost:${PORT}/api/health`;

before(async () => {
    server = spawn('node', ['src/server.js'], {
        env: { ...process.env, PORT: String(PORT) }
    });

    const deadline = Date.now() + 10000;

    while (Date.now() < deadline) {
        if (server.exitCode !== null) {
            throw new Error('Server stopped before starting');
        }

        try {
            const response = await fetch(HEALTH_URL);

            if (response.status === 200) {
                return;
            }
        } catch (error) {
            // Server may still be starting.
        }

        await new Promise(resolve => setTimeout(resolve, 200));
    }

    throw new Error('Server did not become ready in time');
});

after(() => {
    if (server && server.exitCode === null) {
        server.kill();
    }
});

test('Health API should return HTTP 200', async () => {
    const response = await fetch(HEALTH_URL);

    assert.equal(response.status, 200);
});
