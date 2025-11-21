import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import Inventory_Management from "../assets/premium_photo.avif";
import { BASE_URL } from "../Utils";

const SuperAdminPanel = () => {
  const [activePage, setActivePage] = useState("list");
  const [admins, setAdmins] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editEmail, setEditEmail] = useState(null);
  const [loading, setLoading] = useState(false);
  const didFetch = useRef(false);

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    company: "",
    email: "",
    password: "",
    logo: null,
    logoFileName: "",
  });

  useEffect(() => {
    if (!didFetch.current) {
    fetchAdmins();
    didFetch.current = true;
    }
  }, []);

  const fetchAdmins = async () => {
    try {
      // 1. Fetch all admins
      const res = await axios.get(`${BASE_URL}/api/get-company-admin`);
      const adminList  = Array.isArray(res.data.result)
        ? res.data.result
        : [res.data.result];

      // 2. Fetch ALL logos in one request
      const logoRes = await axios.get(`${BASE_URL}/api/get-company-logo`);
      const logoData = logoRes.data?.data || [];

      // 3. Convert logo array → map { email: logoUrl }
      const logoMap = {};
      logoData.forEach(item => {
        logoMap[item.email] = item.logo
          ? `${BASE_URL}/${item.logo}?t=${Date.now()}`
          : null;
      });

      // 4. Merge admins with logoMap
      const adminsWithLogo = adminList.map((admin, idx) => ({
        id: admin.id || idx,
        company: admin.company || "N/A",
        email: admin.email,
        logo: logoMap[admin.email] || null,
      }));

      setAdmins(adminsWithLogo);
    } catch (error) {
      console.error("Error fetching admins:", error);
      alert("Failed to load company admins");
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "logo" && files.length > 0) {
      setFormData({
        ...formData,
        logo: files[0],
        logoFileName: files[0].name,
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      if (formData.company) data.append("company", formData.company);
      if (formData.password) data.append("password", formData.password);
      if (formData.logo) data.append("logo", formData.logo);

      if (isEditing && editEmail) {
        if (formData.email) data.append("newEmail", formData.email);
        await axios.put(
          `${BASE_URL}/api/update-company-admin/${editEmail}`,
          data,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        alert("Company admin updated successfully!");
      } else {
        if (formData.email) data.append("email", formData.email);
        await axios.post(`${BASE_URL}/api/add-company-admin`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Company admin created successfully!");
      }

      fetchAdmins();
      resetForm();
      setActivePage("list");
    } catch (error) {
      console.error("Error saving admin:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditEmail(null);
    setFormData({
      company: "",
      email: "",
      password: "",
      logo: null,
      logoFileName: "",
    });
  };

  const handleDelete = async (email) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;
    try {
      await axios.delete(`${BASE_URL}/api/delete-company-admin/${email}`);
      alert("Company admin deleted successfully");
      fetchAdmins();
    } catch (error) {
      console.error("Error deleting admin:", error);
      alert(error.response?.data?.message || "Failed to delete admin");
    }
  };

  const handleUpdate = (admin) => {
    setFormData({
      company: admin.company,
      email: admin.email,
      password: "",
      logo: null,
      logoFileName: "",
    });
    setIsEditing(true);
    setEditEmail(admin.email);
    setActivePage("form");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/admin-login";
  };

  // ---------------------------------------
  // Page Components
  // ---------------------------------------
  const renderList = () => (
    <div>
      <h2 className="text-xl font-bold mb-4 text-gray-600">Company Admin Accounts</h2>
      <div className="overflow-x-auto shadow-lg rounded-lg bg-white">
        <table className="min-w-full border border-gray-200">
          <thead className="bg-teal-600">
            <tr>
              <th className="px-6 py-3 text-left text-white">Company</th>
              <th className="px-6 py-3 text-left text-white">Email</th>
              <th className="px-6 py-3 text-left text-white">Logo</th>
              <th className="px-6 py-3 text-center text-white">Update</th>
              <th className="px-6 py-3 text-center text-white">Delete</th>
            </tr>
          </thead>
          <tbody>
            {admins.length > 0 ? (
              admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-gray-100">
                  <td className="px-6 py-3 border-b">{admin.company}</td>
                  <td className="px-6 py-3 border-b">{admin.email}</td>
                  <td className="px-6 py-3 border-b">
                    {admin.logo ? (
                      <img
                        src={admin.logo}
                        alt="Company Logo"
                        className="w-20 h-12 object-contain rounded-lg border"
                      />
                    ) : (
                      <span className="text-gray-400 italic">No Logo</span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-center border-b">
                    <button
                      onClick={() => handleUpdate(admin)}
                      className="flex items-center gap-2 bg-cyan-600 text-white px-4 py-1 rounded-md hover:bg-cyan-800"
                    >
                      <i class="fa-solid fa-pen-to-square text-xs"></i>
                      Update
                    </button>
                  </td>
                  <td className="px-6 py-3 text-center border-b">
                    <button
                      onClick={() => handleDelete(admin.email)}
                      className="flex items-center gap-2 bg-amber-700 text-white px-4 py-1 rounded-md hover:bg-amber-800"
                    >
                      <i class="fa-solid fa-trash text-xs"></i>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-gray-500">
                  No company admins found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderForm = () => (
    <div className="flex justify-center items-start h-full mt-10">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-2xl">
        <h3 className="text-2xl font-semibold mb-6 text-center text-gray-700">
          {isEditing ? "Update Company Admin" : "Create New Company Admin"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Company */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-1">Company</label>
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-1">
              {isEditing ? "New Password (optional)" : "Password"}
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
              required={!isEditing}
            />
          </div>

          {/* Logo Upload */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-1">Upload Logo</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
              >
                Choose Logo
              </button>
              <input
                type="file"
                name="logo"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleChange}
                className="hidden"
              />
              {formData.logoFileName && (
                <p className="mt-2 text-sm text-gray-600 truncate max-w-xs">{formData.logoFileName}</p>
              )}
            </div>
          </div>
          
          {/* Submit Button */}
          <div className="text-center pt-4">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 rounded-md text-white ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-teal-600 hover:bg-teal-800"
              }`}
            >
              {loading
                ? "Processing..."
                : isEditing
                ? "Update Admin"
                : "Create Admin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderDashboardPage = () => (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-2">Dashboard Selection</h2>
      <p className="text-gray-600">This page will allow users to view dashboards. (Coming soon...)</p>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-teal-100 shadow-md flex flex-col">
        <div className="px-6 py-4 border-b">
          <h1 className="text-xl font-bold text-teal-800 text-center">Super Admin Panel</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => {
              resetForm();
              setActivePage("list");
            }}
            className={`block w-full text-left px-4 py-2 rounded-md ${
              activePage === "list"
                ? "bg-teal-600 text-white"
                : "text-gray-700 hover:bg-teal-300"
            }`}
          >
            Company Admin Accounts
          </button>
          <button
            onClick={() => {
              resetForm();
              setActivePage("form");
            }}
            className={`block w-full text-left px-4 py-2 rounded-md ${
              activePage === "form"
                ? "bg-teal-600 text-white"
                : "text-gray-700 hover:bg-teal-300"
            }`}
          >
            Add Company Admin
          </button>
          <button
            onClick={() => setActivePage("dashboard")}
            className={`block w-full text-left px-4 py-2 rounded-md ${
              activePage === "dashboard"
                ? "bg-teal-600 text-white"
                : "text-gray-700 hover:bg-teal-300"
            }`}
          >
            Dashboard Selection
          </button>
        </nav>
        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full bg-teal-700 text-white px-4 py-2 rounded-md hover:bg-teal-900"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activePage === "list" && renderList()}
        {activePage === "form" && renderForm()}
        {activePage === "dashboard" && renderDashboardPage()}
      </main>
    </div>
  );
};

export default SuperAdminPanel;
