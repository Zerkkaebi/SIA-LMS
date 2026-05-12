import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../../services/api";
import Modal from "../Modal/Modal";

export default function ResetPassword() {
  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ isOpen: false, title: "", message: "", type: "success" });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setModal({
        isOpen: true,
        title: "Invalid Link",
        message: "This password reset link is invalid or missing. Please request a new one.",
        type: "error"
      });
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { newPassword, confirmPassword } = form;

    if (!newPassword || !confirmPassword) {
      setModal({ isOpen: true, title: "Missing Fields", message: "Please fill in both password fields.", type: "warning" });
      return;
    }

    if (newPassword.length < 6) {
      setModal({ isOpen: true, title: "Too Short", message: "Password must be at least 6 characters long.", type: "warning" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setModal({ isOpen: true, title: "Mismatch", message: "Passwords do not match.", type: "warning" });
      return;
    }

    setLoading(true);

    try {
      const response = await api.resetPassword(token, newPassword);
      if (response.success) {
        setModal({
          isOpen: true,
          title: "Success",
          message: "Your password has been reset. Redirecting to login...",
          type: "success"
        });
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setModal({ isOpen: true, title: "Error", message: response.message || "Failed to reset password.", type: "error" });
      }
    } catch (error) {
      setModal({ isOpen: true, title: "Error", message: error.message || "Failed to reset password.", type: "error" });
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
        <h2>Reset Password</h2>
        <p style={styles.subtitle}>Enter your new password below.</p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            name="newPassword"
            placeholder="New Password (min 6 characters)"
            value={form.newPassword}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm New Password"
            value={form.confirmPassword}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <button type="submit" style={styles.button} disabled={loading || !token}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <p style={{ marginTop: "15px" }}>
          <Link to="/login" style={styles.link}>
            Back to Login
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

