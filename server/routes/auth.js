import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";
import PasswordInput from "./PasswordInput";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      // ✅ endpoint based on selected role
      const endpoint =
        role === "hr" || role === "assistant" || role === "internee"
          ? "http://localhost:5000/api/hr_auth/login"
          : "http://localhost:5000/api/auth/login";

      const body =
        role === "hr" || role === "assistant" || role === "internee"
          ? { username, password }
          : { fullName, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ store proper data
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("role", role);

        setSuccess(`Login successful as ${role}. Redirecting...`);
        console.log(`✅ Login successful as ${role}`);

        // ✅ Navigate based on dropdown selection
        setTimeout(() => {
          if (role === "hr") {
            console.log("➡️ Navigating to /dashboard (HR Admin)");
            navigate("/dashboard");
          } else if (role === "assistant") {
            console.log("➡️ Navigating to /dashboard (Assistant)");
            navigate("/dashboard");
          } else if (role === "internee") {
            console.log("➡️ Navigating to /dashboard (Internee)");
            navigate("/dashboard");
          } else {
            console.log("➡️ Navigating to /employee-dashboard/forms");
            navigate("/employee-dashboard/forms");
          }
        }, 500);
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error("❌ Login error:", err);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-left-panel"></div>
      <div className="login-right-panel">
        <h2>Welcome to Emarspro Portal</h2>

        <form onSubmit={handleLogin}>
          {/* username for HR roles */}
          {role === "hr" || role === "assistant" || role === "internee" ? (
            <>
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </>
          ) : (
            <>
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                placeholder="Enter your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </>
          )}

          <PasswordInput password={password} setPassword={setPassword} />

          {error && <p style={{ color: "red" }}>{error}</p>}
          {success && <p style={{ color: "green" }}>{success}</p>}

          <label htmlFor="role">Login As</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border p-2 rounded mb-3"
          >
            <option value="employee">Employee</option>
            <option value="hr">HR Admin</option>
            <option value="assistant">HR Assistant</option>
            <option value="internee">HR Internee</option>
          </select>

          <div className="login-footer">
            <a href="#">Forgot Password?</a>
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
