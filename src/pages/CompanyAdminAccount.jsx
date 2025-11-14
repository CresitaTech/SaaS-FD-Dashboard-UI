import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import Inventory_Management from "../assets/premium_photo.avif";

const BASE_URL = "http://164.68.100.175:8099";

const CompanyAdminAccount = () => {
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editEmail, setEditEmail] = useState(null);
  const [loading, setLoading] = useState(false); // 🔹 Loading state for submit

  const [formData, setFormData] = useState({
    company: "",
    email: "",
    password: "",
    logo: null,
    logoFileName: "",
  });

  const [admins, setAdmins] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/get-company-admin`);
      const data = Array.isArray(res.data.result)
        ? res.data.result
        : [res.data.result];

      // Fetch logo separately for each admin
      const adminsWithLogo = await Promise.all(
        data.map(async (admin, idx) => {
          let logoUrl = null;
          try {
            const logoRes = await axios.get(
              `${BASE_URL}/api/get-company-logo`,
              { params: { email: admin.email } }
            );
            if (logoRes.data.companyLogo) {
              logoUrl = `${BASE_URL}/${logoRes.data.companyLogo}?t=${Date.now()}`;
            }
          } catch (error) {
            console.warn(`No logo found for ${admin.email}`, error);
          }

          return {
            id: admin.id || idx,
            company: admin.company || "N/A",
            email: admin.email,
            logo: logoUrl,
          };
        })
      );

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
    setLoading(true); // 🔹 Start loading
    try {
      const data = new FormData();

      // Always append company if provided
      if (formData.company) {
        data.append("company", formData.company);
      }

      // Only append password if provided (for both create and update)
      if (formData.password) {
        data.append("password", formData.password);
      }

      // Only append logo if provided
      if (formData.logo) {
        data.append("logo", formData.logo);
      }

      if (isEditing && editEmail) {
        // 🔹 Update admin - use newEmail for backend
        if (formData.email) {
          data.append("newEmail", formData.email);
        }

        await axios.put(
          `${BASE_URL}/api/update-company-admin/${editEmail}`,
          data,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        alert("Company admin updated successfully!");
      } else {
        // 🔹 Create admin - use email for backend
        if (formData.email) {
          data.append("email", formData.email);
        }

        await axios.post(`${BASE_URL}/api/add-company-admin`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Company admin created successfully!");
      }

      fetchAdmins();
      resetForm();
    } catch (error) {
      console.error("Error saving admin:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false); // 🔹 Stop loading
    }
  };

  const resetForm = () => {
    setShowForm(false);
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
      password: "", // Keep empty for optional update
      logo: null,
      logoFileName: "",
    });
    setIsEditing(true);
    setEditEmail(admin.email); // Store original email as identifier
    setShowForm(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div className="relative min-h-screen">
      <div className={`${showForm ? "brightness-75" : ""}`}>
        <div className="flex min-h-screen bg-gray-50">
          {/* Left Side */}
          <div className="hidden md:flex w-1/3 h-screen items-center justify-center bg-white shadow-lg">
            <img
              src={Inventory_Management}
              alt="Company Admin Illustration"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right Side */}
          <div className="flex-1 p-6 relative">
            <div className="flex justify-end gap-3 mb-6">
              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600"
              >
                + Add Company Admin
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
              >
                Logout
              </button>
            </div>

            <h2 className="text-xl font-bold mb-4">Company Admin Accounts</h2>

            <div className="overflow-x-auto shadow-lg rounded-lg">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left">Company</th>
                    <th className="px-6 py-3 text-left">Email</th>
                    <th className="px-6 py-3 text-left">Logo</th>
                    <th className="px-6 py-3 text-center">Update</th>
                    <th className="px-6 py-3 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.length > 0 ? (
                    admins.map((admin) => (
                      <tr key={admin.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 border-b">{admin.company}</td>
                        <td className="px-6 py-3 border-b">{admin.email}</td>
                        <td className="px-6 py-3 border-b">
                          {admin.logo ? (
                            <img
                              src={admin.logo}
                              alt="Company Logo"
                              className="w-12 h-12 rounded-full object-cover border"
                            />
                          ) : (
                            <span className="text-gray-400 italic">No Logo</span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-center border-b">
                          <button
                            onClick={() => handleUpdate(admin)}
                            className="bg-blue-500 text-white px-4 py-1 rounded-md hover:bg-blue-600"
                          >
                            Update
                          </button>
                        </td>
                        <td className="px-6 py-3 text-center border-b">
                          <button
                            onClick={() => handleDelete(admin.email)}
                            className="bg-red-500 text-white px-4 py-1 rounded-md hover:bg-red-600"
                          >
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
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
            >
              ✕
            </button>
            <h3 className="text-lg font-semibold mb-4">
              {isEditing ? "Update Company Admin" : "Create New Company Admin"}
            </h3>
            <form onSubmit={handleSubmit}>
              {/* Company */}
              <div className="mb-4">
                <label className="block text-gray-700">Company</label>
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
                <label className="block text-gray-700">Email</label>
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
                <label className="block text-gray-700">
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

              {/* Logo */}
              <div className="mb-4">
                <label className="block text-gray-700">Upload Logo</label>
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
                  <p className="mt-2 text-sm text-gray-600">
                    {formData.logoFileName}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading} // 🔹 Prevent multiple clicks
                className={`px-6 py-2 rounded-md text-white ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {loading
                  ? "Processing..."
                  : isEditing
                  ? "Update Admin"
                  : "Create Admin"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyAdminAccount;
