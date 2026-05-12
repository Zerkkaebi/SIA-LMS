import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import Modal from "../Modal/Modal";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ isOpen: false, title: "", message: "", type: "success" });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setModal({ isOpen: true, title: "Missing Email", message: "Please enter your email address.", type: "warning" });
      return;
    }

    setLoading(true);

    try {
      const response = await api.forgotPassword(email.trim());
      if (response.success) {
        setModal({
          isOpen: true,
          title: "Check Your Email",
          message: "If an account exists with that email, a password reset link has been sent.",
          type: "success"
        });
        setEmail("");
      } else {
        setModal({ isOpen: true, title: "Error", message: response.message || "Something went wrong.", type: "error" });
      }
    } catch (error) {
      setModal({ isOpen: true, title: "Error", message: error.message || "Failed to send reset link.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />

      <div style={styles.container}>
        <h2>Forgot Password</h2>
        <p style={styles.subtitle}>Enter your email and we&apos;ll send you a reset link.</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            required
          />

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p style={{ marginTop: "15px" }}>
          Remember your password?{" "}
          <Link to="/login" style={styles.link}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    height: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "'Segoe UI', sans-serif",
  },
  container: {
    background: "#fff",
    padding: "2rem",
    borderRadius: "15px",
    boxShadow: "0 0 20px rgba(0,0,0,0.3)",
    width: "350px",
    textAlign: "center",
  },
  subtitle: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "15px",
    marginTop: "5px",
  },
  input: {
    width: "100%",
    padding: "12px",
    margin: "8px 0",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  button: {
    backgroundColor: "#667eea",
    color: "white",
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    width: "100%",
    marginTop: "10px",
    fontWeight: "bold",
    fontSize: "14px",
    transition: "0.3s",
  },
  link: {
    color: "#667eea",
    textDecoration: "none",
    fontWeight: "bold",
  },
};

