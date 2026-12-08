
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Plus,
    Search,
    Edit,
    Trash2,
    X,
    Users,
    Save,
    Loader2,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/students";

const initialForm = {
    name: "",
    email: "",
    password: "",
    rollNumber: "",
    className: "",
    section: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    address: "",
    parentName: "",
    parentPhone: "",
};

const Students = () => {
    const [students, setStudents] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem("token");

    // Authentication Headers
    const getHeaders = () => ({
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    // Fetch Students
    const fetchStudents = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                API_URL,
                getHeaders()
            );

            const studentList = response.data.students || [];

            setStudents(studentList);

            // Automatically open form if no students
            if (studentList.length === 0) {
                setShowForm(true);
                setEditId(null);
                setForm(initialForm);
            } else {
                setShowForm(false);
            }

        } catch (error) {
            console.error("Fetch Students Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to fetch students"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Add Student
    const handleAdd = () => {
        setForm(initialForm);
        setEditId(null);
        setShowForm(true);
    };

    // Edit Student
    const handleEdit = (student) => {
        setEditId(student._id);

        setForm({
            name: student.user?.name || "",
            email: student.user?.email || "",
            password: "",
            rollNumber: student.rollNumber || "",
            className: student.className || "",
            section: student.section || "",
            dateOfBirth: student.dateOfBirth
                ? new Date(student.dateOfBirth)
                    .toISOString()
                    .split("T")[0]
                : "",
            gender: student.gender || "",
            phone: student.phone || "",
            address: student.address || "",
            parentName: student.parentName || "",
            parentPhone: student.parentPhone || "",
        });

        setShowForm(true);
    };

    // Close Form
    const handleClose = () => {
        setShowForm(false);
        setEditId(null);
        setForm(initialForm);
    };

    // Add / Update Student
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            if (editId) {
                // Update Student
                // Roll number cannot be changed

                const {
                    rollNumber,
                    ...studentData
                } = form;

                await axios.put(
                    `${API_URL}/${editId}`,
                    studentData,
                    getHeaders()
                );

                alert("Student updated successfully!");

            } else {
                // Add Student

                const payload = {
                    ...form,
                    name: form.name.trim(),
                    email: form.email.trim().toLowerCase(),
                    rollNumber: form.rollNumber.trim(),
                    className: form.className.trim(),
                    section: form.section.trim(),
                };

                if (!payload.password) {
                    delete payload.password;
                }

                await axios.post(
                    API_URL,
                    payload,
                    getHeaders()
                );

                alert("Student added successfully!");
            }

            handleClose();
            await fetchStudents();

        } catch (error) {
            console.error("Save Student Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to save student"
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete Student
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student profile?"
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(
                `${API_URL}/${id}`,
                getHeaders()
            );

            alert("Student profile deleted successfully!");

            await fetchStudents();

        } catch (error) {
            console.error("Delete Student Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete student"
            );
        }
    };

    // Search Students
    const filteredStudents = students.filter((student) => {
        const name = student.user?.name || "";
        const email = student.user?.email || "";
        const rollNumber = student.rollNumber || "";
        const className = student.className || "";

        const searchValue = search.toLowerCase();

        return (
            name.toLowerCase().includes(searchValue) ||
            email.toLowerCase().includes(searchValue) ||
            rollNumber.toLowerCase().includes(searchValue) ||
            className.toLowerCase().includes(searchValue)
        );
    });

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Students Management
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Manage all student records
                    </p>
                </div>

                {students.length > 0 && !showForm && (
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                    >
                        <Plus size={20} />
                        Add Student
                    </button>
                )}
            </div>

            {/* Total Students */}
            <div className="bg-white rounded-xl shadow-sm p-5 mb-6 flex items-center gap-4">

                <div className="bg-blue-100 p-4 rounded-lg">
                    <Users className="text-blue-600" size={28} />
                </div>

                <div>
                    <p className="text-gray-500 text-sm">
                        Total Students
                    </p>

                    <h2 className="text-2xl font-bold text-gray-800">
                        {students.length}
                    </h2>
                </div>
            </div>

            {/* Add / Edit Form */}
            {showForm && (
                <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                    <div className="flex justify-between items-center mb-6">

                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                {editId ? "Edit Student" : "Add / Link Student"}
                            </h2>

                            {!editId && (
                                <p className="text-sm text-gray-500 mt-1">
                                    Existing account link karne ke liye registered email enter karein.
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="text-gray-500 hover:text-red-600"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                            {/* Name */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Student Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter student name"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Email *
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter email"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Password */}
                            {!editId && (
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        minLength={6}
                                        placeholder="Enter password"
                                        className="w-full border rounded-lg p-3"
                                    />

                                    <p className="text-xs text-gray-500 mt-1">
                                        Existing account link karne ke liye blank chhodein.
                                    </p>
                                </div>
                            )}

                            {/* Roll Number - FIXED ON EDIT */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Roll Number *
                                </label>

                                <input
                                    type="text"
                                    name="rollNumber"
                                    value={form.rollNumber}
                                    onChange={handleChange}
                                    required
                                    disabled={!!editId}
                                    placeholder="Enter roll number"
                                    className="w-full border rounded-lg p-3 disabled:bg-gray-200 disabled:cursor-not-allowed"
                                />

                                {editId && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Roll number cannot be changed.
                                    </p>
                                )}
                            </div>

                            {/* Class */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Class *
                                </label>

                                <input
                                    type="text"
                                    name="className"
                                    value={form.className}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter class"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Section */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Section
                                </label>

                                <input
                                    type="text"
                                    name="section"
                                    value={form.section}
                                    onChange={handleChange}
                                    placeholder="Enter section"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* DOB */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Date of Birth
                                </label>

                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={form.dateOfBirth}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Gender */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Gender
                                </label>

                                <select
                                    name="gender"
                                    value={form.gender}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg p-3"
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Phone
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Parent Name */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Parent Name
                                </label>

                                <input
                                    type="text"
                                    name="parentName"
                                    value={form.parentName}
                                    onChange={handleChange}
                                    placeholder="Enter parent name"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Parent Phone */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Parent Phone
                                </label>

                                <input
                                    type="tel"
                                    name="parentPhone"
                                    value={form.parentPhone}
                                    onChange={handleChange}
                                    placeholder="Enter parent phone"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* Address */}
                            <div className="md:col-span-2 lg:col-span-3">
                                <label className="block text-sm font-medium mb-2">
                                    Address
                                </label>

                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Enter address"
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 mt-6">

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <Save size={20} />
                                )}

                                {saving
                                    ? "Saving..."
                                    : editId
                                        ? "Update Student"
                                        : "Save Student"}
                            </button>

                            <button
                                type="button"
                                onClick={handleClose}
                                className="bg-gray-200 px-6 py-3 rounded-lg hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* Search */}
            {students.length > 0 && (
                <div className="bg-white p-4 rounded-xl shadow-sm mb-6">

                    <div className="relative">
                        <Search
                            className="absolute left-3 top-3 text-gray-400"
                            size={20}
                        />

                        <input
                            type="text"
                            placeholder="Search by name, email, roll number or class..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            )}

            {/* Students Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                <div className="p-5 border-b">
                    <h2 className="text-xl font-bold text-gray-800">
                        All Students
                    </h2>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center p-12">
                        <Loader2
                            className="animate-spin text-blue-600"
                            size={35}
                        />
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-600 text-sm">
                                <tr>
                                    <th className="p-4">#</th>
                                    <th className="p-4">Name</th>
                                    <th className="p-4">Email</th>
                                    <th className="p-4">Roll Number</th>
                                    <th className="p-4">Class</th>
                                    <th className="p-4">Section</th>
                                    <th className="p-4">Phone</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredStudents.length > 0 ? (
                                    filteredStudents.map((student, index) => (
                                        <tr
                                            key={student._id}
                                            className="border-b hover:bg-gray-50"
                                        >
                                            <td className="p-4">
                                                {index + 1}
                                            </td>

                                            <td className="p-4 font-medium">
                                                {student.user?.name || "N/A"}
                                            </td>

                                            <td className="p-4">
                                                {student.user?.email || "N/A"}
                                            </td>

                                            <td className="p-4">
                                                {student.rollNumber || "N/A"}
                                            </td>

                                            <td className="p-4">
                                                {student.className || "N/A"}
                                            </td>

                                            <td className="p-4">
                                                {student.section || "N/A"}
                                            </td>

                                            <td className="p-4">
                                                {student.phone || "N/A"}
                                            </td>

                                            <td className="p-4">
                                                <div className="flex gap-3">

                                                    <button
                                                        onClick={() => handleEdit(student)}
                                                        className="text-blue-600 hover:text-blue-800"
                                                        title="Edit Student"
                                                    >
                                                        <Edit size={19} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(student._id)}
                                                        className="text-red-600 hover:text-red-800"
                                                        title="Delete Student"
                                                    >
                                                        <Trash2 size={19} />
                                                    </button>

                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center p-10 text-gray-500"
                                        >
                                            {students.length === 0
                                                ? "No students found. Add your first student."
                                                : "No matching students found."}
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                        </table>

                    </div>
                )}
            </div>

        </div>
    );
};

export default Students;
