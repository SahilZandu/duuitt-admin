import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Input from "../../components/Input/Input";
import FormControl from "@/components/FormControl/FormControl";
import Button from "@/components/Button/Button";
import axios from "axios";
import Cookies from "js-cookie";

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
  console.log("🚀 ~ Login ~ errors:", errors)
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
      console.log("🚀 ~ handleSubmit ~ response:", response)
      if (response?.data?.statusCode === 200) {
        toast.success(response?.data?.message || "Admin registered successfully");
        navigate(`/dashboard`);
        Cookies.set("authToken", response?.data?.data?.access_token);
      }
   
      if (response?.data?.statusCode === 400) {
        toast.error(response?.data?.message);
        setFormData("");
      }
    } catch (error) {
      console.error(error);
      toast.error("Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-container">
      <div className="bg-white p-7 2xl:p-10 rounded-xl">
        <h1 className="text-lg 2xl:text-xl font-semibold text-left">Sign In</h1>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8">
          <FormControl label="Email" error={errors?.email}>
            <Input
              name="email"
              type="text"
              placeholder="johndoe@email.com"
              value={formData.email}
              onChange={handleChange}
            />
            {errors && errors?.email && (
              <span className="error">
                {errors?.email}
              </span>
            )}
          </FormControl>

          <FormControl label="Password" error={errors?.password}>
            <Input
              name="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
            />
            {errors && errors?.password && (
              <span className="error">
                {errors?.password}
              </span>
            )}
          </FormControl>

          <Button
            type="submit"
            isloading={isSubmitting}
            disabled={isSubmitting}
            className="button"
          >
            Sign in
          </Button>
        </form>
      </div>
    </main>
  );
};

export default Login;
