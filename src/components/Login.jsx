import React, { useContext, useState } from "react";
import { signInWithGoogle } from "../config/googleLogin";
import "./Login.css"; // Import the vanilla CSS file
import LoginContext from "../contexts/LoginContext";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const { setUser}= useContext(LoginContext)

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const user = await signInWithGoogle();
    setUser(user)
    } catch (error) {
      alert("Login failed. Please try again.",error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Welcome Back</h2>
        <p>Sign in to continue</p>
        <button className="google-btn" onClick={handleGoogleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Sign in with Google"}
        </button>
      </div>
    </div>
  );
};

export default Login;
