import React, { useState, useEffect } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";
import PhoneNumberInput from "@/components/PhoneNumberInput/PhoneNumberInput";
import { useNavigate } from "react-router-dom";
import apiRequest from "../../../../../../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const ProfileForm = ({ vendorData, requestID }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    is_active: true,
    request_id: "",
    vendor_id: "",
    status: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (vendorData && Array.isArray(vendorData) && vendorData.length > 0) {
      const vendor = vendorData[0]?.vendor || {}; // Access the first item's vendor object
      const requestIDFromData = vendorData[0]?._id || ""; // Extract the request ID
      setFormData((prevFormData) => ({
        ...prevFormData,
        name: vendor.name || "",
        email: vendor.email || "",
        phone: String(vendor.phone || ""),
        is_active: !!vendor.is_active,
        request_id: requestID || requestIDFromData, // Use requestID or fallback to extracted ID
        vendor_id: vendor._id || "",
        status: vendorData[0]?.status || "",
      }));
    }
  }, [vendorData, requestID]);


  const handleSwitcherChange = () => {
    setFormData((prev) => ({
      ...prev,
      is_active: !prev.is_active,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required.";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format.";
    }
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required.";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    const status = formData.completed ? "approved" : "declined";

    // Create a subset of formData with only the required keys
    const payload = {
      vendor_id: formData.vendor_id,
      request_id: formData.request_id,
      status, // Use the mapped status
      type: 'profile_update',
    };

    try {
      const response = await apiRequest("POST", "/admin/requests/update", payload);
      toast.success(response?.data?.message);
      navigate("/vendor-requests/all");
    } catch (error) {
      console.error("Error updating vendor data:", error);
      toast.error("Failed to update vendor data. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const redirectBack = () => {
    navigate("/vendor-requests/all");
  };

  return (
    <div className="max-w-full">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col">
            <div className="header-title mb-2">
              <button
                className="btn bg-green-500 text-white border-2 btn-xs rounded-full"
                onClick={redirectBack}
              >
                <i className="mdi mdi-arrow-left"></i>
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-20 px-4 py-4 bg-white">
        <div className="grid grid-cols-1 gap-12">
          <h4 className="text-[24px] 2xl:text-[32px] font-semibold text-left">
            Edit Vendor Profile Request
          </h4>
          <form className="block" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-5">
              <FormControl label="Name" error={errors.name}>
                <Input
                  name="name"
                  placeholder="John"
                  value={formData.name}
                  onChange={handleChange}
                  disabled
                />
                {errors && errors?.name && (
                  <span className="error">
                    {errors?.name}
                  </span>
                )}
              </FormControl>


              <FormControl label="Phone" error={errors.phone}>
                <PhoneNumberInput
                  value={formData.phone}
                  onChange={(phone) =>
                    setFormData((prev) => ({ ...prev, phone }))
                  }
                  disabled
                />
                {errors && errors?.phone && (
                  <span className="error">
                    {errors?.phone}
                  </span>
                )}
              </FormControl>

              <FormControl label="Email" error={errors.email}>
                <Input
                  name="email"
                  placeholder="johndoe@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled
                />
                {errors && errors?.email && (
                  <span className="error">
                    {errors?.email}
                  </span>
                )}
              </FormControl>

              <div className="flex items-center mt-4 gap-[10px]">
                <div
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, completed: !prev.completed }))
                  }
                  className={`w-12 h-6 flex items-center bg-gray-300 rounded-full p-1 cursor-pointer ${formData.completed ? "bg-green-500" : "bg-red-500"
                    }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full shadow-md transform duration-300 ${formData.completed ? "translate-x-6" : ""
                      }`}
                  ></div>
                </div>
                <span>{formData.completed ? "Approved" : "Rejected"}</span>
                {errors && errors?.is_active && (
                  <span className="error">
                    {errors?.is_active}
                  </span>
                )}
              </div>
            </div>

            <Button
              type="submit"
              className="btn bg-blue-500 text-white float-end mt-12 min-w-[200px]"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileForm;
