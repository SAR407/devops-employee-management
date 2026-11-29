

const express = require('express');
const logger = require('./utils/logger');
const db = require('../database/db');

const app = express();



// Request logging middleware
// app.use((req, res, next) => {
//     const startTime = Date.now();

   
// res.on('finish', () => {
//     const logData = {
//         method: req.method,
//         url: req.originalUrl,
//         statusCode: res.statusCode,
//         duration: `${Date.now() - startTime}ms`
//     };

//     if (res.statusCode >= 500) {
//         logger.error('HTTP Request Failed', logData);
//     } else if (res.statusCode >= 400) {
//         logger.warn('HTTP Request Warning', logData);
//     } else {
//         logger.info('HTTP Request Successful', logData);
//     }
// });


//     next();
// });


app.use((req, res, next) => {
    
    const startTime = Date.now();

    res.on('finish', () => {
        const logData = {
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            duration: Date.now() - startTime
        };

        if (res.statusCode >= 500) {
            logger.error('HTTP Request Failed', logData);
        } else if (res.statusCode >= 400) {
            logger.warn('HTTP Request Warning', logData);
        } else {
            logger.info('HTTP Request Successful', logData);
        }
    });

    next();
});


app.use(express.json());

app.use(express.static('public'));

app.get('/api/version-check', (req, res) => {
    res.send('NEW SERVER VERSION IS RUNNING');
});

// Home route
app.get('/', (req, res) => {
    res.send('Welcome to Employee Management System');
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'Employee Management Server is running!',
        database: 'Connected'
    });
});

// CREATE employee
app.post('/api/employees', (req, res) => {
    const { name, department, salary } = req.body;

    if (
        typeof name !== 'string' || !name.trim() ||
        typeof department !== 'string' || !department.trim() ||
        salary === undefined ||
        !Number.isFinite(Number(salary)) ||
        Number(salary) < 0
    ) {
        return res.status(400).json({
            message: 'Please provide valid name, department and salary'
        });
    }

    const result = db.prepare(`
        INSERT INTO employees (name, department, salary)
        VALUES (?, ?, ?)
    `).run(name.trim(), department.trim(), Number(salary));

    const employee = db.prepare(
        'SELECT * FROM employees WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json({
        message: 'Employee created successfully',
        employee
    });
});

// READ all employees
app.get('/api/employees', (req, res) => {
    const employees = db.prepare(
        'SELECT * FROM employees'
    ).all();

    res.json(employees);
});

// READ one employee
app.get('/api/employees/:id', (req, res) => {
    const employee = db.prepare(
        'SELECT * FROM employees WHERE id = ?'
    ).get(Number(req.params.id));

    if (!employee) {
        return res.status(404).json({
            message: 'Employee not found'
        });
    }

    res.json(employee);
});

// UPDATE employee
app.put('/api/employees/:id', (req, res) => {
    const { name, department, salary } = req.body;
    const id = Number(req.params.id);

    const existing = db.prepare(
        'SELECT * FROM employees WHERE id = ?'
    ).get(id);

    if (!existing) {
        return res.status(404).json({
            message: 'Employee not found'
        });
    }

    const updatedName = name === undefined ? existing.name : name;
    const updatedDepartment = department === undefined ? existing.department : department;
    const updatedSalary = salary === undefined ? existing.salary : Number(salary);

    if (
        typeof updatedName !== 'string' || !updatedName.trim() ||
        typeof updatedDepartment !== 'string' || !updatedDepartment.trim() ||
        !Number.isFinite(updatedSalary) || updatedSalary < 0
    ) {
        return res.status(400).json({
            message: 'Please provide valid employee details'
        });
    }

    db.prepare(`
        UPDATE employees
        SET name = ?, department = ?, salary = ?
        WHERE id = ?
    `).run(updatedName.trim(), updatedDepartment.trim(), updatedSalary, id);

    const employee = db.prepare(
        'SELECT * FROM employees WHERE id = ?'
    ).get(id);

    res.json({
        message: 'Employee updated successfully',
        employee
    });
});

// DELETE employee
app.delete('/api/employees/:id', (req, res) => {
    const result = db.prepare(
        'DELETE FROM employees WHERE id = ?'
    ).run(Number(req.params.id));

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Employee not found'
        });
    }

    res.json({
        message: 'Employee deleted successfully'
    });
});

// Start server
//const PORT = process.env.PORT || 3000;

// Start server only when this file is run directly
// if (require.main === module) {
//     const PORT = process.env.PORT || 3000;

//     app.listen(PORT, () => {
//         console.log(`Server running on port ${PORT}`);
//     });
// }
const PORT = process.env.PORT || 3000;

if (require.main === module) {
    app.listen(PORT, '0.0.0.0', () => {
       logger.info(`Server running on port ${PORT}`);
    });
}

module.exports = app;
// Export the app so automated tests can use it
