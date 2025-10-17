import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import Loader from "@/components/Loader/Loader";
import Images from "../../assets/Images/logo.svg";
import apiRequest from "../../lib/utils/apiInstance";
import { FiEye, FiEyeOff } from "react-icons/fi"; // For eye icon

const validatePassword = (password) => {
  const trimmedPassword = password?.trim();
  if (!trimmedPassword) return "Password is required";
  if (trimmedPassword.length < 8)
    return "Password must be at least 8 characters";
  return true;
};

const validateEmail = (email) => {
  const emailRegExp = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
  if (!email) return "Email address is required";
  if (!emailRegExp.test(email)) return "Invalid email address";
  return true;
};

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState(""); // <-- For API/global errors
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // <-- Toggle password visibility
  const navigate = useNavigate();

  const handleChange = ({ target: { name, value } }) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (globalError) setGlobalError(""); // Clear global error on change
  };

  const validateForm = () => {
    const newErrors = {};
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    if (emailError !== true) newErrors.email = emailError;
    if (passwordError !== true) newErrors.password = passwordError;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await apiRequest("POST", "/admin/login", formData);
      if (response?.data?.statusCode === 200) {
        toast.success(response?.data?.message || "Login successful");
        localStorage.setItem("accessToken", response?.data?.data?.access_token);
        localStorage.setItem("user_id", response?.data?.data?._id);
        Cookies.set("authToken", response?.data?.data?.access_token);
        navigate(`/dashboard`);
      } else {
        setGlobalError(response?.data?.message || "Something went wrong"); // <-- Show error above button
      }
    } catch (error) {
      setGlobalError("Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-200 via-white to-green-100 relative overflow-hidden">
      {/* Decorative background circles */}
      <div className="absolute w-72 h-72 bg-green-300/40 blur-3xl rounded-full top-10 left-10 animate-pulse"></div>
      <div className="absolute w-72 h-72 bg-green-400/30 blur-3xl rounded-full bottom-10 right-10 animate-pulse"></div>

      <div className="relative w-full max-w-md p-8 rounded-3xl bg-white/60 backdrop-blur-2xl shadow-2xl border border-white/40 hover:shadow-green-200/40 transition-all duration-300">
        <div className="text-center mb-8">
          <img
            src={Images ?? "/assets/Images/logo.svg"}
            alt="Logo"
            className="mx-auto w-20 h-20 object-contain mb-3 drop-shadow-md"
          />
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            Welcome Back 👋
          </h1>
          <p className="text-gray-500 mt-2">Login to access your dashboard</p>
        </div>

        {isSubmitting ? (
          <Loader />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="example@mail.com"
                className={`mt-2 w-full p-3 rounded-xl border ${
                  errors.email ? "border-red-400" : "border-gray-300"
                } bg-white/70 focus:ring-2 focus:ring-green-400 focus:outline-none transition-all duration-200 shadow-sm`}
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="relative">
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700"
              >
                Password
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`mt-2 w-full p-3 pr-12 rounded-xl border ${
                  errors.password ? "border-red-400" : "border-gray-300"
                } bg-white/70 focus:ring-2 focus:ring-green-400 focus:outline-none transition-all duration-200 shadow-sm`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center px-1 text-gray-500 hover:text-green-600"
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            {/* Global Error Message */}
            {globalError && (
              <p className="text-center text-red-500 text-sm">{globalError}</p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 text-lg font-semibold text-white bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg hover:shadow-green-300/50 transform hover:-translate-y-0.5 transition-all duration-300"
            >
              {isSubmitting ? "Logging in..." : "Sign In"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
