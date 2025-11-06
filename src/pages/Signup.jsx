import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Inventory_Management from "../assets/premium_photo.avif";
import axios from "axios";
import { BASE_URL } from "../Utils";

const Signup = () => {
  const navigate = useNavigate();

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
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateFormData, setUpdateFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    role: "",
  });

  const [loading, setLoading] = useState(false); // Save User loading
  const [deleteLoading, setDeleteLoading] = useState(null); // Delete User loading

  const departments = [
    { id: "", label: "Select Role" },
    { id: "1", label: "Supply Chain Leadership" },
    { id: "2", label: "Supply Chain Operations" },
    { id: "3", label: "Finance" },
    { id: "4", label: "CFO/Head of Finance" },
    { id: "5", label: "CPO" },
  ];

  const getRoleName = (role_id) => {
    const dept = departments.find((d) => Number(d.id) === Number(role_id));
    return dept ? dept.label : "Unknown";
  };

  // Fetch company logo & name, then users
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
      else {
        setUsers([]);
        alert(res.data.message || "Failed to fetch users");
      }
    } catch (err) {
      console.error(err);
      alert("Error fetching users");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Create new user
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
      setShowForm(false);
      fetchUsers(companyName);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate(`/company-admin/login/${companyName}`);
  };

  // Delete user by email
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

  // Open update form
  const handleUpdate = (user) => {
    setEditingUser(user);
    setUpdateFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      userName: user.userName,
      email: user.email,
      role: user.role_id,
    });
    setShowUpdateForm(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${BASE_URL}/auth/updateUser/${encodeURIComponent(editingUser.email)}`,
        updateFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        alert("User updated successfully");
        await fetchUsers(companyName);
        setShowUpdateForm(false);
        setEditingUser(null);
      } else {
        alert(res.data.message || "Failed to update user");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Update failed");
    }
  };

  const cancelUpdate = () => {
    setShowUpdateForm(false);
    setEditingUser(null);
  };

  return (
    <div className="flex flex-col md:flex-row w-full h-screen">
      <div className="hidden md:block md:w-1/3 lg:w-1/4">
        <img
          src={Inventory_Management}
          alt="inventory"
          className="object-cover h-full w-full"
        />
      </div>

      <div className="flex flex-col justify-start items-start px-4 sm:px-8 md:px-12 py-6 md:w-2/3 lg:w-3/4 w-full overflow-y-auto">
        <div className="flex w-full justify-between items-center mb-4 sm:mb-6">
          <div className="flex items-center gap-3">
            {companyLogo && (
              <img
                src={companyLogo}
                alt="Logo"
                className="h-12 w-12 rounded-full border"
              />
            )}
            <h2 className="text-lg sm:text-xl font-bold">{companyName}</h2>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {/* Toggle create form */}
        <div className="mb-4 sm:mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
          >
            {showForm ? "Cancel" : "Create End User"}
          </button>
        </div>

        {/* Update Form */}
        {showUpdateForm && (
          <div className="w-full bg-white shadow rounded-lg p-4 mb-6 border-2 border-blue-200">
            <h3 className="text-lg font-semibold mb-3">
              Update User: {editingUser?.firstName} {editingUser?.lastName}
            </h3>
            <form className="space-y-3" onSubmit={handleUpdateSubmit}>
              <input
                type="text"
                name="firstName"
                value={updateFormData.firstName}
                onChange={handleUpdateChange}
                placeholder="First Name"
                className="border p-2 w-full"
                required
              />
              <input
                type="text"
                name="lastName"
                value={updateFormData.lastName}
                onChange={handleUpdateChange}
                placeholder="Last Name"
                className="border p-2 w-full"
                required
              />
              <input
                type="text"
                name="userName"
                value={updateFormData.userName}
                onChange={handleUpdateChange}
                placeholder="Username"
                className="border p-2 w-full"
                required
              />
              <input
                type="email"
                name="email"
                value={updateFormData.email}
                onChange={handleUpdateChange}
                placeholder="Email"
                className="border p-2 w-full"
                required
              />
              <select
                name="role"
                value={updateFormData.role}
                onChange={handleUpdateChange}
                className="border p-2 w-full"
                required
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={cancelUpdate}
                  className="bg-gray-600 text-white px-4 py-2 rounded"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Create Form */}
        {showForm && (
          <div className="w-full bg-white shadow rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-3">Create End User</h3>
            <form className="space-y-3" onSubmit={handleSignup}>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First Name"
                className="border p-2 w-full"
                required
              />
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last Name"
                className="border p-2 w-full"
                required
              />
              <input
                type="text"
                name="userName"
                value={formData.userName}
                onChange={handleChange}
                placeholder="Username"
                className="border p-2 w-full"
                required
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="border p-2 w-full"
                required
              />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="border p-2 w-full"
                required
              />
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="border p-2 w-full"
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
                className="bg-green-600 text-white px-4 py-2 rounded w-full flex justify-center items-center"
              >
                {loading ? (
                  <svg
                    className="animate-spin h-5 w-5 text-white"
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
                  "Save User"
                )}
              </button>
            </form>
          </div>
        )}

        {/* Users Table */}
        <div className="w-full bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">End Users</h3>
          </div>
          {users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      First Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.email} className="hover:bg-gray-50">
                      <td className="px-4 py-3">{user.firstName}</td>
                      <td className="px-4 py-3">{user.lastName}</td>
                      <td className="px-4 py-3 truncate">{user.email}</td>
                      <td className="px-4 py-3 truncate">
                        {getRoleName(user.role_id)}
                      </td>
                      <td className="px-4 py-3 text-center flex justify-center gap-2">
                        <button
                          onClick={() => handleUpdate(user)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded text-xs hover:bg-yellow-600"
                        >
                          Update
                        </button>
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
            <div className="px-4 py-8 text-center text-gray-500">
              No users found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Signup;
