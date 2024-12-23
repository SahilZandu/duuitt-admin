import React, { useState, useEffect } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";
import PhoneNumberInput from "@/components/PhoneNumberInput/PhoneNumberInput";
import { useNavigate } from "react-router-dom";
import apiRequest from "../../../../../../../lib/utils/apiInstance";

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
  useEffect(() => {
    if (vendorData && Array.isArray(vendorData.data) && vendorData.data.length > 0) {
      const vendor = vendorData.data[0].vendor || {}; // Ensure vendor exists
      setFormData((prevFormData) => ({
        ...prevFormData,
        name: vendor.name || "",
        email: vendor.email || "",
        phone: String(vendor.phone || ""),
        is_active: !!vendor.is_active,
        request_id: requestID || "",  // Ensure request_id is passed
        vendor_id: vendorData.vendor_id || "",  // Ensure vendor_id is passed
        status: vendor.status || "",  // Make sure this is populated correctly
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
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simple validation check
    if (!formData.name || !formData.email || !formData.phone) {

      setIsSubmitting(false);
      return;
    }
    console.log(formData);
    try {
      await apiRequest("POST", "/admin/requests/update", formData);
      toast.success(response?.data?.message);
      navigate("/vendor-requests/all");
    } catch (error) {
      console.error("Error updating vendor data:", error);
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
            Edit Vendor Request
          </h4>
          <form className="block" onSubmit={handleProfileUpdate}>
            <div className="grid grid-cols-2 gap-5">
              <FormControl label="Name">
                <Input
                  name="name"
                  placeholder="John"
                  value={formData.name}
                  onChange={handleChange}
                />
              </FormControl>

              <FormControl label="Phone">
                <PhoneNumberInput
                  value={formData.phone}
                  onChange={(phone) =>
                    setFormData((prev) => ({ ...prev, phone }))
                  }
                />
              </FormControl>

              <FormControl label="Email">
                <Input
                  name="email"
                  placeholder="johndoe@email.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </FormControl>

              <div className="flex items-center mt-4 gap-[10px]">
                <Switcher
                  initial={formData.is_active}
                  onChange={handleSwitcherChange}
                  className="form-control"
                />
                <span>Approve/Reject</span>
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
