import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const CPO = () => {
  const navigate = useNavigate();

  const [company, setCompany] = useState({
    logo: null,
    name: "",
  });

  useEffect(() => {
    // Get company data from localStorage
    const storedLogo = localStorage.getItem("logo");
    const storedName = localStorage.getItem("companyName");

    if (storedLogo || storedName) {
      setCompany({
        logo: storedLogo,
        name: storedName || "",
      });
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("logo");
    localStorage.removeItem("companyName");
    navigate("/");
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <div
        style={{
          width: "240px",
          backgroundColor: "#d1fae5", // Tailwind green-100
          padding: "2rem 1rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "2px 0 5px rgba(0, 0, 0, 0.1)",
        }}
      >
        {/* 🔹 Company Logo + Name */}
        <div style={{ textAlign: "center" }}>
          {company.logo && (
            <img
              src={company.logo}
              alt="Company Logo"
              style={{
                width: "80px",
                height: "80px",
                objectFit: "cover",
                borderRadius: "50%",
                marginBottom: "0.75rem",
              }}
            />
          )}
          {company.name && (
            <h2 style={{ fontSize: "1.1rem", fontWeight: "bold" }}>
              {company.name}
            </h2>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "green",
            color: "white",
            padding: "0.5rem 1rem",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            marginBottom: "1rem",
            width: "100%",
          }}
        >
          Logout
        </button>
      </div>

      {/* Power BI Iframe */}
      <div
        style={{
          flexGrow: 1,
          padding: "2rem",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <iframe
          title="CPO v2"
          src="https://app.powerbi.com/view?r=eyJrIjoiY2MwOTgwNjYtMDQ4MC00MzhmLWFhNzUtNmYzMmJkMDQ4ZTIyIiwidCI6ImEwOTgxODIzLWRmMTUtNDgyYi1iYTY3LWU3ZDI3YTYyZGZkOSJ9" 
          style={{
            width: "100%",
            height: "100%",
            border: "none",
          }}
          allowFullScreen={true}
        ></iframe>
      </div>
    </div>
  );
};

export default CPO;
