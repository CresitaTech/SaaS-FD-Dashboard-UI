import React, { useEffect, useState } from "react";
import axios from "axios";
import Inventory_Management from "../assets/premium_photo.avif";
import { Eye, EyeOff } from "lucide-react";
import { BASE_URL } from "../Utils";
import { useNavigate, useParams } from "react-router-dom";

const CompanyAdminLogin = () => {
  const { companyName } = useParams();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [companyLogo, setCompanyLogo] = useState("");

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await axios.get(
          `${BASE_URL}/auth/getCompanyLogoByName/${companyName}`
        );
        console.log("Response:", response);
        if (response.status !== 200) {
          alert("Something went wrong");
        }
        let logoURL = `${BASE_URL}/${response.data.logo}`
        console.log(":ogoURL:",logoURL);
        setCompanyLogo(logoURL);

      } catch (error) {
        console.log(error);
      }
    };
    fetchLogo();
  }, [companyName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${BASE_URL}/auth/login-companyAdmin`,
        { email, password }
      );

      setSuccess(response.data.message);
      localStorage.setItem("token", response.data.token);

      alert("Login Successfully");
      console.log("Login successful:", response.data);

      localStorage.setItem("companyName", response.data.user.companyName);
      localStorage.setItem("logo", response.data.user.logo);

      navigate("/signup");
    } catch (err) {
      console.error("Login failed:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col md:flex-row shadow-xl rounded-2xl overflow-hidden bg-white w-full max-w-5xl h-[80vh]">
        {/* Left Side Image */}
        <div className="hidden md:block md:w-1/2 h-full">
          <img
            src={Inventory_Management}
            alt="inventory-management"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Right Side Form */}
        <div className="flex flex-col justify-center items-center p-10 md:w-1/2 w-full h-full">
          {/* Logo + Heading */}
          <div className="flex items-center gap-3 mb-6">
            {companyLogo && (
              <img
                src={companyLogo}
                alt="Company Logo"
                style={{
                width: "100px",
                height: "100px",
                borderRadius: "50%",  
                objectFit: "cover",   
                border: "2px solid #ddd" 
              }}
              />
            )}
            <h2 className="text-3xl font-bold text-gray-800">
              Company Admin Login
            </h2>
          </div>

          <form className="w-full max-w-sm space-y-5" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label className="block text-left text-gray-700 font-medium mb-1">
                Email
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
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
                  className="w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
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

export default CompanyAdminLogin;
