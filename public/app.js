// State management
let employees = [];
let editingId = null;
let deletingId = null;
let departmentsList = new Set();

// DOM Elements
const employeeForm = document.getElementById("employee-form");
const employeeIdInput = document.getElementById("employee-id-input");
const nameInput = document.getElementById("name-input");
const departmentInput = document.getElementById("department-input");
const salaryInput = document.getElementById("salary-input");
const submitBtn = document.getElementById("submit-btn");
const submitBtnText = document.getElementById("submit-btn-text");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const formTitle = document.getElementById("form-title");

const searchInput = document.getElementById("search-input");
const deptFilter = document.getElementById("dept-filter");
const employeeTableBody = document.getElementById("employee-table-body");
const btnReload = document.getElementById("btn-reload");
const deptPillsContainer = document.getElementById("dept-pills-container");

// Stats Elements
const valTotalEmployees = document.getElementById("val-total-employees");
const valTotalPayroll = document.getElementById("val-total-payroll");
const valTotalDepartments = document.getElementById("val-total-departments");

// Modal Elements
const confirmModal = document.getElementById("confirm-modal");
const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const deleteEmployeeName = document.getElementById("delete-employee-name");

// Toast Container
const toastContainer = document.getElementById("toast-container");

// API Endpoints
const API_URL = "/api/employees";

// Initial Load
document.addEventListener("DOMContentLoaded", () => {
    loadData();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Form submission
    employeeForm.addEventListener("submit", handleFormSubmit);

    // Cancel edit
    cancelEditBtn.addEventListener("click", resetForm);

    // Live search & filters
    searchInput.addEventListener("input", renderTable);
    deptFilter.addEventListener("change", renderTable);

    // Reload button
    btnReload.addEventListener("click", () => {
        showToast("Refreshing registry...", "info");
        loadData();
    });

    // Delete modal cancellation
    confirmCancelBtn.addEventListener("click", closeDeleteModal);
    confirmModal.addEventListener("click", (e) => {
        if (e.target === confirmModal) closeDeleteModal();
    });

    // Confirm delete
    confirmDeleteBtn.addEventListener("click", executeDelete);
}

// Fetch all data
async function loadData() {
    try {
        await Promise.all([fetchEmployees(), fetchDepartmentCounts()]);
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

// GET all employees
async function fetchEmployees() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to fetch employees");
        employees = await response.json();
        
        // Extract unique departments for filtering dropdown
        departmentsList.clear();
        employees.forEach(emp => {
            if (emp.department) departmentsList.add(emp.department.trim());
        });
        
        updateDeptDropdown();
        calculateStats();
        renderTable();
    } catch (error) {
        showToast(error.message, "error");
    }
}

// GET department counts (using aggregation endpoint)
async function fetchDepartmentCounts() {
    try {
        const response = await fetch(`${API_URL}/department-count`);
        if (!response.ok) throw new Error("Failed to fetch department counts");
        const deptCounts = await response.json();
        renderDepartmentPills(deptCounts);
    } catch (error) {
        console.error("Department counts fetch failed:", error);
    }
}

// Create or Update Employee
async function handleFormSubmit(e) {
    e.preventDefault();

    const name = nameInput.value.trim();
    const department = departmentInput.value.trim();
    const salary = Number(salaryInput.value);

    if (!name || !department || !salary) {
        showToast("Please fill in all fields correctly", "error");
        return;
    }

    const payload = { name, department, salary };
    const method = editingId ? "PUT" : "POST";
    const endpoint = editingId ? `${API_URL}/${editingId}` : API_URL;

    // Disable button to prevent double-submit
    submitBtn.disabled = true;
    submitBtnText.textContent = editingId ? "Saving Changes..." : "Registering...";

    try {
        const response = await fetch(endpoint, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.message || "Operation failed");
        }

        showToast(
            editingId ? "Employee updated successfully!" : "Employee registered successfully!", 
            "success"
        );
        
        resetForm();
        await loadData();
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        submitBtn.disabled = false;
    }
}

// Populate Form for Editing
function startEdit(id) {
    const employee = employees.find(emp => emp._id === id || emp.employeeId === id);
    if (!employee) return;

    editingId = employee._id; // Store MongoDB _id for API call
    employeeIdInput.value = employee.employeeId;
    nameInput.value = employee.name;
    departmentInput.value = employee.department;
    salaryInput.value = employee.salary;

    // Visual updates
    formTitle.textContent = "Edit Employee Details";
    submitBtnText.textContent = "Save Changes";
    submitBtn.classList.remove("btn-primary");
    submitBtn.classList.add("btn-secondary");
    cancelEditBtn.style.display = "block";
    
    // Scroll form into view
    employeeForm.scrollIntoView({ behavior: "smooth" });
}

// Reset Form State
function resetForm() {
    editingId = null;
    employeeForm.reset();
    employeeIdInput.value = "";
    
    formTitle.textContent = "Register Employee";
    submitBtnText.textContent = "Submit Registration";
    submitBtn.classList.remove("btn-secondary");
    submitBtn.classList.add("btn-primary");
    cancelEditBtn.style.display = "none";
}

// Trigger Delete Modal
function promptDelete(id, name) {
    deletingId = id;
    deleteEmployeeName.textContent = name;
    confirmModal.classList.add("open");
}

// Close Delete Modal
function closeDeleteModal() {
    deletingId = null;
    confirmModal.classList.remove("open");
}

// Execute Delete API
async function executeDelete() {
    if (!deletingId) return;

    try {
        const response = await fetch(`${API_URL}/${deletingId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.message || "Failed to delete employee");
        }

        showToast("Employee deleted successfully", "success");
        closeDeleteModal();
        await loadData();
    } catch (error) {
        showToast(error.message, "error");
    }
}

// Render Employee Table
function renderTable() {
    const searchQuery = searchInput.value.toLowerCase().trim();
    const selectedDept = deptFilter.value;

    const filtered = employees.filter(emp => {
        const matchesSearch = 
            emp.name.toLowerCase().includes(searchQuery) ||
            emp.department.toLowerCase().includes(searchQuery) ||
            (emp.employeeId && emp.employeeId.toString().includes(searchQuery));
        
        const matchesDept = 
            selectedDept === "all" || 
            (emp.department && emp.department.trim().toLowerCase() === selectedDept.toLowerCase());

        return matchesSearch && matchesDept;
    });

    if (filtered.length === 0) {
        employeeTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="table-empty">
                    <i class="fa-regular fa-folder-open"></i>
                    No employee records found.
                </td>
            </tr>
        `;
        return;
    }

    employeeTableBody.innerHTML = filtered.map(emp => `
        <tr id="emp-row-${emp._id || emp.employeeId}">
            <td><span class="emp-id-badge">ID-${emp.employeeId || 'N/A'}</span></td>
            <td class="emp-name-cell">${escapeHTML(emp.name)}</td>
            <td><span class="emp-dept-badge">${escapeHTML(emp.department)}</span></td>
            <td class="emp-salary-cell">$${Number(emp.salary).toLocaleString()}</td>
            <td>
                <div class="action-buttons-container">
                    <button class="btn-table-action btn-edit" onclick="startEdit('${emp._id || emp.employeeId}')" title="Edit details">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn-table-action btn-delete" onclick="promptDelete('${emp._id || emp.employeeId}', '${escapeHTML(emp.name).replace(/'/g, "\\'")}')" title="Remove employee">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

// Render Department Breakdown Pills
function renderDepartmentPills(deptCounts) {
    if (!deptCounts || deptCounts.length === 0) {
        deptPillsContainer.innerHTML = `<div class="pills-placeholder">No departments registered.</div>`;
        return;
    }

    deptPillsContainer.innerHTML = deptCounts.map(item => `
        <div class="dept-pill" onclick="filterByDept('${escapeHTML(item.department).replace(/'/g, "\\'")}')">
            <span>${escapeHTML(item.department)}</span>
            <span class="dept-pill-count">${item.count}</span>
        </div>
    `).join("");
}

// Click Pill to filter
function filterByDept(deptName) {
    deptFilter.value = deptName;
    renderTable();
    // Scroll list into view
    document.querySelector(".table-card").scrollIntoView({ behavior: "smooth" });
}

// Recalculate and update top banner metrics
function calculateStats() {
    const totalStaff = employees.length;
    const totalPayroll = employees.reduce((sum, emp) => sum + (Number(emp.salary) || 0), 0);
    const totalDepts = departmentsList.size;

    valTotalEmployees.textContent = totalStaff;
    valTotalPayroll.textContent = `$${totalPayroll.toLocaleString()}`;
    valTotalDepartments.textContent = totalDepts;
}

// Dynamically populate/update department dropdown list
function updateDeptDropdown() {
    const currentValue = deptFilter.value;
    
    // Clear and reset
    deptFilter.innerHTML = '<option value="all">All Departments</option>';
    
    // Add sorted departments
    Array.from(departmentsList).sort().forEach(dept => {
        const option = document.createElement("option");
        option.value = dept;
        option.textContent = dept;
        deptFilter.appendChild(option);
    });

    // Restore selected value if still active
    if (departmentsList.has(currentValue)) {
        deptFilter.value = currentValue;
    } else {
        deptFilter.value = "all";
    }
}

// Toast System
function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconClass = "fa-solid fa-circle-info";
    if (type === "success") iconClass = "fa-solid fa-circle-check";
    if (type === "error") iconClass = "fa-solid fa-triangle-exclamation";

    toast.innerHTML = `
        <i class="${iconClass}"></i>
        <div class="toast-message">${escapeHTML(message)}</div>
    `;

    toastContainer.appendChild(toast);

    // Trigger slide in
    setTimeout(() => toast.classList.add("show"), 10);

    // Slide out and remove
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

// Sanitization utility
function escapeHTML(str) {
    if (!str) return "";
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
