import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../Utils";

const CompanyAdminPanel = () => {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("users");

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

  // -----------------------
  // NEW STATE FOR UPDATE USER
  // -----------------------
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [updateFormData, setUpdateFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    password: "",
    role: "",
  });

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
    if (logo) setCompanyLogo(`${BASE_URL}/${logo}?t=${Date.now()}`);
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
    navigate(`/admin-login`);
  };

  // -------------------------------
  // NEW — OPEN UPDATE FORM
  // -------------------------------
  const handleUpdate = (user) => {
    setEditingUser(user);
    setUpdateFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      userName: user.userName,
      email: user.email,
      password: "",
      role: user.role_id,
    });
    setShowUpdateForm(true);

    // Switch to main section to show update form
    setActivePage("updateUser");
  };

  // -------------------------------
  // NEW — SUBMIT UPDATE
  // -------------------------------
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      
      // Make a copy of updateFormData
      const dataToSend = { ...updateFormData };

      // Remove password field if blank
      if (!dataToSend.password || dataToSend.password.trim() === "") {
        delete dataToSend.password;
      }

      const res = await axios.put(
        `${BASE_URL}/auth/updateUser/${encodeURIComponent(editingUser.email)}`,
        dataToSend,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        alert("User updated successfully");
        await fetchUsers(companyName);
        setShowUpdateForm(false);
        setEditingUser(null);
        setActivePage("users");
      } else {
        alert(res.data.message || "Failed to update user");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Update failed");
    }
  };

  // -------------------------------
  // NEW — CANCEL UPDATE
  // -------------------------------
  const cancelUpdate = () => {
    setShowUpdateForm(false);
    setEditingUser(null);
    setActivePage("users");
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
      if (res.data.success) {
      // Update UI instantly
      setUsers((prev) => prev.filter((u) => u.email !== email));

      // Optional: fresh fetch to stay in sync
      fetchUsers(localStorage.getItem("companyName"));
      }
      else alert(res.data.message || "Failed to delete user");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Delete failed");
    } finally {
      setDeleteLoading(null);
    }
  };

  // -------------------------
  // USERS TABLE (with Update Button)
  // -------------------------
  const renderUsersTable = () => (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full">
      <div className="px-4 py-4 border-b bg-slate-200 border-gray-300">
        <h3 className="text-lg font-bold text-gray-600">
          End Users for <span className="text-green-600">{companyName || "..."}</span>
        </h3>
      </div>

      {users.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-teal-200">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700">First Name</th>
                <th className="px-4 py-3 text-left text-gray-700">Last Name</th>
                <th className="px-4 py-3 text-left text-gray-700">Email</th>
                <th className="px-4 py-3 text-left text-gray-700">Role</th>
                <th className="px-4 py-3 text-center text-gray-700">Actions</th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.email} className="hover:bg-gray-100">
                  <td className="px-4 py-3">{user.firstName}</td>
                  <td className="px-4 py-3">{user.lastName}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{getRoleName(user.role_id)}</td>

                  <td className="px-4 py-3 flex justify-center gap-3">

                    {/* NEW — Update Button */}
                    <button
                      onClick={() => handleUpdate(user)}
                      className="flex items-center gap-2 bg-cyan-700 text-white px-3 py-1 rounded text-xs hover:bg-cyan-900"
                    >
                      <i class="fa-solid fa-pen-to-square text-xs"></i>
                      Update
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(user.email)}
                      className="flex items-center gap-2 bg-amber-600 text-white px-3 py-1 rounded text-xs hover:bg-amber-700"
                      disabled={deleteLoading === user.email}
                    >
                      <i class="fa-solid fa-trash text-xs"></i>
                      {deleteLoading === user.email ? "..." : "Delete"}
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

  // -------------------------
  // NEW — UPDATE USER FORM
  // -------------------------
  const renderUpdateUserForm = () => (
    <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-3xl">
      <h3 className="text-2xl font-semibold mb-6 text-center text-gray-700">
        Update User
      </h3>

      <form onSubmit={handleUpdateSubmit} className="space-y-4">
        {["firstName", "lastName", "userName", "email"].map((field) => {
          const label = field
            .replace(/([A-Z])/g, " $1")
            .replace(/^\w/, (c) => c.toUpperCase());
          return (
            <div key={field} className="flex flex-col space-y-1 text-gray-600">
              <label htmlFor={field} className="font-medium">
                {label}
              </label>
            <input
              key={field}
              type="text"
              name={field}
              value={updateFormData[field]}
              onChange={(e) =>
                setUpdateFormData({ ...updateFormData, [field]: e.target.value })
              }
              placeholder={field.replace(/^\w/, (c) => c.toUpperCase())}
              className="w-full border rounded-md px-4 py-2"
              required
            />
            </div>
          );
        })}

        <div className="flex flex-col space-y-1">
          <label htmlFor="password" className="font-medium text-gray-600">
            New Password (optional)
          </label>
          <input
            type="password"
            className="form-control w-full border rounded-md px-4 py-2"
            placeholder="Enter new password (optional)"
            value={updateFormData.password || ""}
            onChange={(e) =>
              setUpdateFormData({ ...updateFormData, password: e.target.value })
            }
          />
        </div>

        {/* Role Select */}
        <div className="flex flex-col space-y-1">
          <label htmlFor="role" className="font-medium text-gray-600">
                Role
          </label>
          <select
            name="role"
            value={updateFormData.role}
            onChange={(e) =>
              setUpdateFormData({ ...updateFormData, role: e.target.value })
            }
            className="w-full border rounded-md px-4 py-2"
            required
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            className="bg-teal-600 text-white w-full py-2 rounded-md hover:bg-teal-700"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={cancelUpdate}
            className="bg-gray-400 text-white w-full py-2 rounded-md hover:bg-gray-500"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  // Placeholder page
  const renderAddUserForm = () => (
    <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-3xl">
      <h3 className="text-2xl font-semibold mb-6 text-center text-gray-700">Create End User</h3>
      <form onSubmit={handleSignup} className="space-y-4">
        {["firstName", "lastName", "userName", "email", "password"].map((field) => {
          const label = field
            .replace(/([A-Z])/g, " $1")
            .replace(/^\w/, (c) => c.toUpperCase());
          return (
            <div key={field} className="flex flex-col space-y-1 text-gray-600">
              <label htmlFor={field} className="font-medium">
                {label}
              </label>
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
            </div>
          );
        })}

        {/* Role Select */}
        <div className="flex flex-col space-y-1">
          <label htmlFor="role" className="font-medium text-gray-600">
                Role
          </label>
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
        </div>
        <div className="flex mt-6">
          <button
            type="submit"
            disabled={loading}
            className="bg-teal-600 text-white w-full py-2 rounded-md hover:bg-teal-700"
          >
            {loading ? "Saving..." : "Save User"}
          </button>
        </div>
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

  // -------------------------
  // MAIN RETURN
  // -------------------------
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-teal-100 p-6 flex flex-col justify-between">
        <div>
          {/* COMPANY LOGO */}
          {companyLogo && (
            <div className="flex justify-center mb-4">
              <img
                src={companyLogo}
                alt="Company Logo"
                className="h-auto w-auto object-contain rounded-lg border-b shadow-lg bg-white p-1"
              />
            </div>
          )}

          {/* COMPANY NAME */}
          <h2 className="text-xl font-bold mb-6 text-cyan-800 text-center">
            {companyName}
          </h2>

          <nav className="space-y-3">

            <button
              onClick={() => setActivePage("users")}
              className={`w-full text-left px-4 py-2 rounded-md ${
                activePage === "users"
                  ? "bg-teal-600 text-white font-semibold"
                  : "hover:bg-teal-300"
              }`}
            >
              User Accounts List
            </button>

            <button
              onClick={() => setActivePage("addUser")}
              className={`w-full text-left px-4 py-2 rounded-md ${
                activePage === "addUser"
                  ? "bg-teal-600 text-white font-semibold"
                  : "hover:bg-teal-300"
              }`}
            >
              Add User
            </button>

            <button
              onClick={() => setActivePage("dashboard")}
              className={`w-full text-left px-4 py-2 rounded-md ${
                activePage === "dashboard"
                  ? "bg-teal-600 text-white font-semibold"
                  : "hover:bg-teal-300"
              }`}
            >
              Dashboard Selection
            </button>
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 w-full"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-gray-50 flex justify-center items-start p-8 overflow-y-auto">
        {activePage === "users" && renderUsersTable()}
        {activePage === "addUser" && renderAddUserForm()}
        {activePage === "dashboard" && renderDashboardPage()}

        {/* NEW */}
        {activePage === "updateUser" && showUpdateForm && renderUpdateUserForm()}
      </main>
    </div>
  );
};

export default CompanyAdminPanel;
