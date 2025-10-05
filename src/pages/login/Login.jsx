import React, { useState } from "react";
import "./Login.css";
import assets from "../../assets/assets";
import { signup, login } from "../../config/firebase";

const Login = () => {
  const [isSignup, setIsSignup] = useState(true);
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSignup) {
      await signup(userName, email, password);
    } else {
      await login(email, password);
    }
  };

  return (
    <div className="login">
      <img src={assets.logo_big} alt="Logo" className="logo" />

      <form className="login-form" onSubmit={handleSubmit}>
        <h2>{isSignup ? "Sign Up" : "Login"}</h2>

        {isSignup && (
          <input
            type="text"
            placeholder="Username"
            className="form-input"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Enter email address"
          className="form-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter password"
          className="form-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {isSignup && (
          <div className="login-term">
            <input type="checkbox" required />
            <span>
              By signing up, you agree to our <a href="#">Terms</a>,{" "}
              <a href="#">Data Policy</a> and <a href="#">Cookies Policy</a>.
            </span>
          </div>
        )}

        <button type="submit" className="btn">
          {isSignup ? "Sign Up" : "Login"}
        </button>

        <div className="login-toggle">
          {isSignup ? (
            <p>
              Already have an account?{" "}
              <span onClick={() => setIsSignup(false)}>Login</span>
            </p>
          ) : (
            <p>
              Don’t have an account?{" "}
              <span onClick={() => setIsSignup(true)}>Sign Up</span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
};

export default Login;
