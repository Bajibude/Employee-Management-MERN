const mongoose = require("mongoose");
const Employee = require("../models/employee");

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Public
const createEmployee = async (req, res) => {
    try {
        const { name, department, salary } = req.body;
        if (!name || !department || !salary) {
            return res.status(400).json({ message: "All fields (name, department, salary) are required" });
        }
        const newEmployee = new Employee({ name, department, salary });
        await newEmployee.save();
        res.status(201).json(newEmployee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all employees
// @route   GET /api/employees
// @access  Public
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find({});
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single employee by ID (either MongoDB ObjectId or employeeId number)
// @route   GET /api/employees/:id
// @access  Public
const getEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        let employee;
        if (mongoose.Types.ObjectId.isValid(id)) {
            employee = await Employee.findById(id);
        }
        if (!employee && !isNaN(id)) {
            employee = await Employee.findOne({ employeeId: Number(id) });
        }
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }
        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Public
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, department, salary } = req.body;
        
        let employee;
        if (mongoose.Types.ObjectId.isValid(id)) {
            employee = await Employee.findById(id);
        }
        if (!employee && !isNaN(id)) {
            employee = await Employee.findOne({ employeeId: Number(id) });
        }
        
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }
        
        if (name !== undefined) employee.name = name;
        if (department !== undefined) employee.department = department;
        if (salary !== undefined) employee.salary = salary;
        
        const updatedEmployee = await employee.save();
        res.status(200).json(updatedEmployee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Public
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        
        let employee;
        if (mongoose.Types.ObjectId.isValid(id)) {
            employee = await Employee.findById(id);
        }
        if (!employee && !isNaN(id)) {
            employee = await Employee.findOne({ employeeId: Number(id) });
        }
        
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }
        
        await Employee.deleteOne({ _id: employee._id });
        res.status(200).json({ message: "Employee deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get count of employees in each department
// @route   GET /api/employees/department-count
// @access  Public
const departmentCount = async (req, res) => {
    try {
        const counts = await Employee.aggregate([
            {
                $group: {
                    _id: "$department",
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    department: "$_id",
                    count: 1
                }
            }
        ]);
        res.status(200).json(counts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    deleteEmployee,
    departmentCount
};
