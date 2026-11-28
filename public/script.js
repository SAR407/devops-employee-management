
const employeeForm = document.getElementById('employeeForm');
const employeeTable = document.getElementById('employeeTable');

const editModal = document.getElementById('editModal');
const editEmployeeForm = document.getElementById('editEmployeeForm');

const emptyMessage = document.getElementById('emptyMessage');

let editingEmployeeId = null;


// GET: Load all employees
async function loadEmployees() {

    try {
        const response = await fetch('/api/employees');

        if (!response.ok) {
            throw new Error('Unable to fetch employees');
        }

        const employees = await response.json();

        employeeTable.innerHTML = '';

        emptyMessage.style.display =
            employees.length === 0 ? 'block' : 'none';

        employees.forEach(employee => {

            const row = document.createElement('tr');

            const idCell = document.createElement('td');
            idCell.textContent = employee.id;

            const nameCell = document.createElement('td');
            nameCell.textContent = employee.name;

            const departmentCell = document.createElement('td');
            departmentCell.textContent = employee.department;

            const salaryCell = document.createElement('td');
            salaryCell.textContent = `₹${employee.salary}`;

            const actionCell = document.createElement('td');

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.className = 'edit-btn';
            editButton.addEventListener('click', () => {
                editEmployee(employee.id);
            });

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.className = 'delete-btn';
            deleteButton.addEventListener('click', () => {
                deleteEmployee(employee.id);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(departmentCell);
            row.appendChild(salaryCell);
            row.appendChild(actionCell);

            employeeTable.appendChild(row);

        });

    } catch (error) {
        console.error('Error loading employees:', error);
        alert('Unable to load employees');
    }
}


// POST: Add a new employee
employeeForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const employee = {
        name: document.getElementById('name').value.trim(),
        department: document.getElementById('department').value.trim(),
        salary: Number(document.getElementById('salary').value)
    };

    try {

        const response = await fetch('/api/employees', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(employee)

        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || 'Unable to add employee');
            return;
        }

        alert('Employee added successfully!');

        employeeForm.reset();

        await loadEmployees();

    } catch (error) {
        console.error('Error adding employee:', error);
        alert('Server connection failed');
    }

});


// OPEN EDIT FORM
async function editEmployee(id) {

    try {

        const response = await fetch(`/api/employees/${id}`);

        if (!response.ok) {
            alert('Employee not found');
            return;
        }

        const employee = await response.json();

        editingEmployeeId = id;

        // Fill all fields with existing employee details
        document.getElementById('editName').value = employee.name;

        document.getElementById('editDepartment').value =
            employee.department;

        document.getElementById('editSalary').value =
            employee.salary;

        // Open modal
        editModal.style.display = 'flex';

    } catch (error) {
        console.error('Error fetching employee:', error);
        alert('Unable to load employee details');
    }

}


// PUT: Save updated employee details
editEmployeeForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    if (editingEmployeeId === null) {
        return;
    }

    const updatedEmployee = {

        name: document.getElementById('editName').value.trim(),

        department: document.getElementById('editDepartment').value.trim(),

        salary: Number(document.getElementById('editSalary').value)

    };

    try {

        const response = await fetch(
            `/api/employees/${editingEmployeeId}`,
            {

                method: 'PUT',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(updatedEmployee)

            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || 'Unable to update employee');
            return;
        }

        alert('Employee updated successfully!');

        closeEditModal();

        await loadEmployees();

    } catch (error) {
        console.error('Error updating employee:', error);
        alert('Server connection failed');
    }

});


// CLOSE EDIT FORM
function closeEditModal() {

    editModal.style.display = 'none';

    editingEmployeeId = null;

    editEmployeeForm.reset();

}


// Cancel button
document.getElementById('cancelEdit')
    .addEventListener('click', closeEditModal);


// Close button (X)
document.getElementById('closeEdit')
    .addEventListener('click', closeEditModal);


// Close modal when clicking outside the form
editModal.addEventListener('click', (event) => {

    if (event.target === editModal) {
        closeEditModal();
    }

});


// DELETE: Remove employee
async function deleteEmployee(id) {

    const confirmed = confirm(
        'Are you sure you want to delete this employee?'
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(`/api/employees/${id}`, {

            method: 'DELETE'

        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || 'Unable to delete employee');
            return;
        }

        alert('Employee deleted successfully!');

        await loadEmployees();

    } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Server connection failed');
    }

}


// Load employees when the page opens
loadEmployees();
