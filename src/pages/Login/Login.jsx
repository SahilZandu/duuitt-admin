import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import Cookies from "js-cookie";
import Loader from "@/components/Loader/Loader";

const validatePassword = (password) => {
  const trimmedPassword = password?.trim();
  if (!trimmedPassword) return "Password is required";
  if (trimmedPassword.length < 8) return "Password must be at least 8 characters";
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = ({ target: { name, value } }) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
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
      const response = await axios.post("https://duuitt.hashsoft.io/admin/", formData);
      if (response?.data?.statusCode === 200) {
        toast.success(response?.data?.message || "Admin registered successfully");
        localStorage.setItem("accessToken", response?.data?.data?.access_token);
        navigate(`/dashboard`);
        Cookies.set("authToken", response?.data?.data?.access_token);
      } else if (response?.data?.statusCode === 400) {
        toast.error(response?.data?.message);
        setFormData("");
      }
    } catch (error) {
      toast.error("Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center ">
      <div className="w-full max-w-md px-6 py-8 bg-white shadow-lg hover:shadow-2xl transition-transform transform hover:-translate-y-2 rounded-lg">
        <div className="text-center mb-6">
          <a href="#" className="font-semibold text-xl text-gray-900">
            <img
              className="mx-auto mb-4"
              src="src/assets/Images/logo.svg"
              alt="Logo"
              width="100"
            />
          </a>
          <h2 className="text-2xl font-bold mb-2">Sign In</h2>
          <p className="text-center text-gray-600">Login to stay connected.</p>
        </div>

        {isSubmitting ? (
          <Loader />
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-2.5 mt-2 border rounded-lg"
                  placeholder="Enter email"
                  required
                />
                {errors?.email && <p className="text-red-500 text-sm mt-2">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full p-2.5 mt-2 border rounded-lg"
                  placeholder="Enter password"
                  required
                />
                {errors?.password && <p className="text-red-500 text-sm mt-2">{errors.password}</p>}
              </div>

              <div className="flex justify-center">
                <button
                  type="submit"
                  className="py-2 w-full px-4 bg-green-600 text-white rounded-full"
                >
                  {isSubmitting ? "Signing in..." : "Login In"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>


  );

};

export default Login;
