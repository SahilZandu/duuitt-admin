import React, { useState } from 'react';
import Button from '@/components/Button/Button';
import FormControl from '@/components/FormControl/FormControl';
import Input from '@/components/Input/Input';
import Switcher from '@/components/Switcher/Switcher';
import apiRequest from "@/lib/utils/apiInstance";
import PhoneNumberInput from '@/components/PhoneNumberInput/PhoneNumberInput';
import { useLocation, useNavigate } from 'react-router-dom';
import Dropdown from '@/components/DropDown/DropDown';
import { toast } from 'react-toastify';

const BankForm = (vendorData,requestID) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    date_of_birth: '',
    gender: '',
    is_active: false,
    // restaurant_name: '',
    // status: false,
  });
  console.log("🚀 ~ AddVendor ~ formData:", formData)
  const [errors, setErrors] = useState({});
  console.log("🚀 ~ AddVendor ~ errors:", errors)
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isEditVendor = queryParams.get('edit');
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First Name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last Name is required';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.restaurant_name.trim()) {
      newErrors.restaurant_name = 'Restaurant Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // Return true if no errors
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: undefined,
    }));
  };


  const handlePhoneChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      phone: value,
    }));
    setErrors((prevErrors) => ({
      ...prevErrors,
      phone: undefined,
    }));
  };


  const handleSwitcherChange = () => {
    setFormData((prev) => ({
      ...prev,
      is_active: !prev.is_active,
    }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    try {
      // Ensure the date is in the YYYY-MM-DD format
      const formattedDate = new Date(formData.date_of_birth).toISOString().split('T')[0];

      const newFormData = {
        ...formData,
        name: `${formData.first_name.trim()} ${formData.last_name.trim()}`,
        date_of_birth: formattedDate,
        gender: formData.gender,
        is_active: formData?.is_active ? "true" : "false"
      };

      console.log("🚀 ~ handleSubmit ~ newFormData:", newFormData);
      delete newFormData?.first_name;
      delete newFormData?.last_name;

      // const response = await apiRequest("POST", "/add-profile", newFormData);
      // console.log("🚀 ~ handleSubmit ~ response:", response);
      // if (response?.data?.statusCode === 200) {
      //     toast.success(response?.data?.message);
      //     navigate('/vendors');
      // }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "others", label: "Other" },
  ];
  const redirectBack = () => {
    navigate('/vendor-requests/all');
  }

  return (
    <div className="max-w-full">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col">
            <div className="header-title mb-2">
              <button className="btn btn-blue-500 btn-xs rounded-full" onClick={redirectBack}>
                <i className="mdi mdi-arrow-left"></i>
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-20 bg-white px-4 py-4 mt-4">
        <div className="grid grid-cols-1 gap-12">
          <div className="grid grid-cols-1 gap-3">
            <h4 className="text-[24px] 2xl:text-[32px] font-semibold text-left">
              Edit Vendor
            </h4>
          </div>
          <form className="block px-4" onSubmit={handleSubmit}>
            <div className="flex lg:flex-row flex-col lg:space-x-10 space-x-0 gap-4 lg:gap-0">
              <div className="grid grid-cols-2 gap-5 flex-auto">
                <FormControl label="Name">
                  <Input
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                  {errors && errors?.name && (
                    <span className="error">
                      {errors?.name}
                    </span>
                  )}
                </FormControl>
                <FormControl label="Account Number">
                  <Input
                    name="last_name"
                    type="text"
                    placeholder="Enter your bank account number"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                  {errors && errors?.last_name && (
                    <span className="error">
                      {errors?.last_name}
                    </span>
                  )}
                </FormControl>

                <FormControl label="IFSC Code">
                  <Input
                    name="email"
                    placeholder="Enter bank IFSC code"
                    value={formData?.email}
                    onChange={handleChange}
                  />
                  {errors && errors?.email && (
                    <span className="error">
                      {errors?.email}
                    </span>
                  )}
                </FormControl>
                <div className="flex items-center mt-4 gap-[10px]">
                  <Switcher
                    initial={formData.is_active}
                    onChange={handleSwitcherChange}
                  />
                  <span>Reject/Approve</span>
                </div>
              </div>
            </div>
            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="button button-dark float-end mt-12 min-w-[200px]"
            >
              Submit
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BankForm;
