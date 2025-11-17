import React, { useState, useEffect } from "react";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import Inventory_Management from "../assets/Cover_image.webp";
import { BASE_URL } from "../Utils";
import { useNavigate } from "react-router-dom";

const AdminLoginPage = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("super-admin"); // 'super-admin' or 'company-admin'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyLogo, setCompanyLogo] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch company logo dynamically when role=company-admin and companyName entered
  useEffect(() => {
    const fetchLogo = async () => {
      if (role === "company-admin" && companyName.trim()) {
        try {
          const response = await axios.get(
            `${BASE_URL}/auth/getCompanyLogoByName/${companyName}`
          );
          const logoURL = `${BASE_URL}/${response.data.logo}`;
          setCompanyLogo(logoURL);
        } catch (err) {
          console.error("Error fetching logo:", err);
          setCompanyLogo("");
        }
      }
    };
    fetchLogo();
  }, [companyName, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      let endpoint =
        role === "super-admin"
          ? `${BASE_URL}/auth/login-superAdmin`
          : `${BASE_URL}/auth/login-companyAdmin`;

      const response = await axios.post(endpoint, { email, password });

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        if (role === "company-admin") {
          localStorage.setItem("companyName", response.data.user.companyName);
          localStorage.setItem("logo", response.data.user.logo);
        }

        alert("Login Successful!");

        navigate(
          role === "super-admin"
            ? "/account/super-admin-panel"
            : "/account/company-admin-panel"
        );
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login failed:", err);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-100 via-gray-200 to-gray-400">
      <div className="flex flex-col md:flex-row shadow-xl rounded-2xl overflow-hidden bg-white w-full max-w-5xl h-[80vh]">
        {/* Left Image */}
        <div className="hidden md:block md:w-1/2 h-full bg-blue-50 relative">
          <div className="absolute top-10 w-full flex justify-center z-20">
            <p className="text-xl font-bold tracking-wide text-center">
              Source-to-Pay & Supply Chain
              <p className="text-sm italic text-gray-700 mt-1">
                Governance Dashboard
              </p>
            </p>
          </div>
          <img
            src={Inventory_Management}
            alt="inventory-management"
            className="h-full w-full object-contain"
          />
        </div>

        {/* Right Form */}
        <div className="flex flex-col justify-center items-center p-10 md:w-1/2 w-full h-full">
          {/* Logo */}
          {role === "company-admin" && companyLogo && (
            <img
              src={companyLogo}
              alt="Company Logo"
              className="w-24 h-24 rounded-full mb-4 border-2 border-gray-300 object-cover"
            />
          )}

          <h2 className="text-3xl font-bold text-gray-600 mb-6">
            {role === "super-admin" ? "Super Admin Login" : "Company Admin Login"}
          </h2>

          {/* Role Selector */}
          <div className="flex w-full max-w-sm mb-6">
            <button
              type="button"
              onClick={() => setRole("super-admin")}
              className={`w-1/2 py-2 rounded-l-lg font-semibold border transition ${
                role === "super-admin"
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
              }`}
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => setRole("company-admin")}
              className={`w-1/2 py-2 rounded-r-lg font-semibold border transition ${
                role === "company-admin"
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
              }`}
            >
              Company Admin
            </button>
          </div>

          <form className="w-full max-w-sm space-y-5" onSubmit={handleSubmit}>
            {/* Company Name (only for Company Admin) */}
            {/* {role === "company-admin" && (
              <div>
                <label className="block text-left text-gray-700 font-medium mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter your company name"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                />
              </div>
            )} */}

            {/* Email */}
            <div>
              <label className="block text-left text-gray-700 font-medium mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-left text-gray-700 font-medium mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Error / Success */}
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-600 text-sm">{success}</p>}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg shadow hover:bg-green-700 transition disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;