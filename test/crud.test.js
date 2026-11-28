
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.DATABASE_PATH = ':memory:';

const app = require('../src/server');

let server;
let baseURL;
let employeeId;

before(async () => {
    server = app.listen(0);

    await new Promise(resolve => {
        server.once('listening', resolve);
    });

    const port = server.address().port;
    baseURL = `http://localhost:${port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close(error => {
            if (error) reject(error);
            else resolve();
        });
    });
});

test('1. Create employee', async () => {
    const response = await fetch(`${baseURL}/api/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Test Employee',
            department: 'IT',
            salary: 50000
        })
    });

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.employee.name, 'Test Employee');
    assert.equal(data.employee.department, 'IT');
    assert.equal(data.employee.salary, 50000);

    employeeId = data.employee.id;
});

test('2. Read all employees', async () => {
    const response = await fetch(`${baseURL}/api/employees`);
    const employees = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(employees));
    assert.ok(employees.some(employee => employee.id === employeeId));
});

test('3. Read one employee', async () => {
    const response = await fetch(
        `${baseURL}/api/employees/${employeeId}`
    );

    const employee = await response.json();

    assert.equal(response.status, 200);
    assert.equal(employee.id, employeeId);
    assert.equal(employee.name, 'Test Employee');
});

test('4. Update employee', async () => {
    const response = await fetch(
        `${baseURL}/api/employees/${employeeId}`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                department: 'HR',
                salary: 60000
            })
        }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.employee.department, 'HR');
    assert.equal(data.employee.salary, 60000);
});

test('5. Delete employee', async () => {
    const response = await fetch(
        `${baseURL}/api/employees/${employeeId}`,
        { method: 'DELETE' }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.message, 'Employee deleted successfully');
});

test('6. Verify deleted employee returns 404', async () => {
    const response = await fetch(
        `${baseURL}/api/employees/${employeeId}`
    );

    const data = await response.json();

    assert.equal(response.status, 404);
    assert.equal(data.message, 'Employee not found');
});

test('7. Reject invalid employee data', async () => {
    const response = await fetch(`${baseURL}/api/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: '',
            department: 'IT',
            salary: 50000
        })
    });

    assert.equal(response.status, 400);
});
