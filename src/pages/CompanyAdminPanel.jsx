import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../Utils";

const CompanyAdminPanel = () => {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("users"); // "users" | "addUser" | "dashboard"
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    password: "",
    role: "",
    companyName: localStorage.getItem("companyName") || "",
  });
  const [companyLogo, setCompanyLogo] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);

  const departments = [
    { id: "", label: "Select Role" },
    { id: "1", label: "Supply Chain Leadership" },
    { id: "2", label: "Supply Chain Operations" },
    { id: "3", label: "Finance" },
    { id: "4", label: "CFO/Head of Finance" },
    { id: "5", label: "CPO" },
    { id: "6", label: "CIO" },
  ];

  const getRoleName = (role_id) => {
    const dept = departments.find((d) => Number(d.id) === Number(role_id));
    return dept ? dept.label : "Unknown";
  };

  useEffect(() => {
    const logo = localStorage.getItem("logo");
    const name = localStorage.getItem("companyName");
    if (logo) setCompanyLogo(`http://localhost:8089/${logo}`);
    if (name) {
      setCompanyName(name);
      fetchUsers(name);
    }
  }, []);

  const fetchUsers = async (cName) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${BASE_URL}/auth/getAllUsers/${encodeURIComponent(cName)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) setUsers(res.data.users || []);
      else alert(res.data.message || "Failed to fetch users");
    } catch (err) {
      console.error(err);
      alert("Error fetching users");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${BASE_URL}/auth/register`, formData, {
        headers: { Authorization: `${token}` },
      });
      alert(res.data.message);
      setFormData({
        firstName: "",
        lastName: "",
        userName: "",
        email: "",
        password: "",
        role: "",
        companyName: formData.companyName,
      });
      fetchUsers(companyName);
      setActivePage("users");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate(`/company-admin/login/${companyName}`);
  };

  const handleDelete = async (email) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      setDeleteLoading(email);
      const token = localStorage.getItem("token");
      const res = await axios.delete(
        `${BASE_URL}/auth/deleteUser/${encodeURIComponent(email)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data.success) fetchUsers(companyName);
      else alert(res.data.message || "Failed to delete user");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Delete failed");
    } finally {
      setDeleteLoading(null);
    }
  };

  // --- RENDER SECTIONS ---
  const renderUsersTable = () => (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full">
      <div className="px-4 py-4 border-b bg-emerald-100 border-gray-200">
        <h3 className="text-lg font-bold text-gray-600">End Users for <span className="text-green-600">{companyName || "..." }</span></h3>
      </div>
      {users.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border-gray-200">
            <thead className="bg-gray-300">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">First Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Last Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Role</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-800 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.email} className="hover:bg-gray-100">
                  <td className="px-4 py-3">{user.firstName}</td>
                  <td className="px-4 py-3">{user.lastName}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{getRoleName(user.role_id)}</td>
                  <td className="px-4 py-3 text-center flex justify-center gap-2">
                    <button
                      onClick={() => handleDelete(user.email)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 flex items-center justify-center"
                      disabled={deleteLoading === user.email}
                    >
                      {deleteLoading === user.email ? (
                        <svg
                          className="animate-spin h-4 w-4 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                          ></path>
                        </svg>
                      ) : (
                        "Delete"
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-4 py-8 text-center text-gray-500">No users found</div>
      )}
    </div>
  );

  const renderAddUserForm = () => (
    <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-3xl">
      <h3 className="text-2xl font-semibold mb-6 text-center text-gray-800">Create End User</h3>
      <form onSubmit={handleSignup} className="space-y-4">
        {["firstName", "lastName", "userName", "email", "password"].map((field) => (
          <input
            key={field}
            type={field === "password" ? "password" : "text"}
            name={field}
            value={formData[field]}
            onChange={handleChange}
            placeholder={field.replace(/^\w/, (c) => c.toUpperCase())}
            className="w-full border rounded-md px-4 py-2 focus:ring focus:ring-blue-300"
            required
          />
        ))}
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="w-full border rounded-md px-4 py-2"
          required
        >
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 text-white w-full py-2 rounded-md hover:bg-green-700"
        >
          {loading ? "Saving..." : "Save User"}
        </button>
      </form>
    </div>
  );

  const renderDashboardPage = () => (
    <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-3xl text-center">
      <h2 className="text-2xl font-semibold mb-4">Dashboard Selection</h2>
      <p className="text-gray-600">
        This is a placeholder for the dashboard selection page. Details coming soon.
      </p>
    </div>
  );

  // --- MAIN RETURN ---
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-[#d1fae5] p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mb-6 text-gray-800 text-center">{companyName}</h2>
          <nav className="space-y-3">
            <button
              onClick={() => setActivePage("users")}
              className={`w-full text-left px-4 py-2 rounded-md ${
                activePage === "users" ? "bg-green-600 text-white font-semibold" : "hover:bg-green-300"
              }`}
            >
              User Accounts List
            </button>
            <button
              onClick={() => setActivePage("addUser")}
              className={`w-full text-left px-4 py-2 rounded-md ${
                activePage === "addUser" ? "bg-green-600 text-white font-semibold" : "hover:bg-green-300"
              }`}
            >
              Add User
            </button>
            <button
              onClick={() => setActivePage("dashboard")}
              className={`w-full text-left px-4 py-2 rounded-md ${
                activePage === "dashboard" ? "bg-green-600 text-white font-semibold" : "hover:bg-green-300"
              }`}
            >
              Dashboard Selection
            </button>
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 w-full"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-gray-50 flex justify-center items-start p-8 overflow-y-auto">
        {activePage === "users" && renderUsersTable()}
        {activePage === "addUser" && renderAddUserForm()}
        {activePage === "dashboard" && renderDashboardPage()}
      </main>
    </div>
  );
};

export default CompanyAdminPanel;
