
import React, { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import FormControl from '@/components/FormControl/FormControl';
import Input from '@/components/Input/Input';
import Switcher from '@/components/Switcher/Switcher';
import apiRequest from "@/lib/utils/apiInstance";
import PhoneNumberInput from '@/components/PhoneNumberInput/PhoneNumberInput';
import { useLocation, useNavigate } from 'react-router-dom';
import Dropdown from '@/components/DropDown/DropDown';
import { toast } from 'react-toastify';

const BankForm = ({ vendorData, requestID }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isEditVendor = queryParams.get('edit');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    account_number: "",
    bank_name: "",
    completed: false,
    ifsc_code: '',
    request_id: "",
    vendor_id: "",
    status: "",
  });

  useEffect(() => {
    if (vendorData && vendorData.length > 0) {
      const bankDetail = vendorData[0]?.vendor?.bank_detail || {};
      const requestIDFromData = vendorData[0]?._id || "";

      setFormData((prevFormData) => ({
        ...prevFormData,
        account_number: bankDetail.account_number || "",
        bank_name: bankDetail.bank_name || "",
        completed: bankDetail.completed ?? false,
        ifsc_code: bankDetail.ifsc_code || null,
        request_id: requestID || requestIDFromData,
        vendor_id: vendorData[0]?.vendor._id || "",
      }));

      setLoading(false);
    }
  }, [vendorData, requestID]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const status = formData.completed ? "approved" : "declined";
    const payload = {
      vendor_id: formData.vendor_id,
      request_id: formData.request_id,
      status,
      type: 'bank_detail',
    };
    try {
      const response = await apiRequest("POST", "/admin/requests/update", payload);
      toast.success(response?.data?.message);

      // Optional: Uncomment to navigate to another page
      navigate("/vendor-requests/all");
    } catch (error) {
      console.error("Error updating vendor data:", error);
      toast.error("Failed to update vendor data. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const redirectBack = () => {
    navigate('/vendor-requests/all');
  }

  return (
    <div className="max-w-full">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col">
            <div className="header-title mb-2">
              <button className="btn bg-gray-500 text-white btn-xs rounded-full" onClick={redirectBack}>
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
              Edit Vendor Bank Request
            </h4>
          </div>
          <form className="block px-4" onSubmit={handleSubmit}>
            <div className="flex lg:flex-row flex-col lg:space-x-10 space-x-0 gap-4 lg:gap-0">
              <div className="grid grid-cols-2 gap-5 flex-auto">
                <FormControl label="Name">
                  <Input
                    name="name"
                    type="text"
                    className="bg-gray-200"
                    placeholder="Enter your name"
                    value={formData.bank_name}
                    onChange={handleChange}
                    disabled
                  />
                </FormControl>
                <FormControl label="Account Number">
                  <Input
                    name="account_number"
                    type="text"
                    className="bg-gray-200"
                    placeholder="Enter your bank account number"
                    value={formData.account_number}
                    onChange={handleChange}
                    disabled
                  />
                </FormControl>

                <FormControl label="IFSC Code">
                  <Input
                    name="ifsc_code"
                    placeholder="Enter bank IFSC code"
                    value={formData?.ifsc_code}
                    className="bg-gray-200"
                    onChange={handleChange}
                    disabled
                  />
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
                </div>
              </div>
            </div>
            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="bg-blue-700 text-white  float-end mt-12 min-w-[200px]"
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
