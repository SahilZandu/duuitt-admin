import React, { useState, useEffect } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";
import PhoneNumberInput from '@/components/PhoneNumberInput/PhoneNumberInput';
import { useNavigate } from "react-router-dom";


const ProfileForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);


  const [formData, setFormData] = useState({
    name: "",
    last_name: "",
    file: null,
    is_active: false,
  });


  const handleSwitcherChange = () => {
    setFormData((prev) => ({
      ...prev,
      is_active: !prev.is_active,
    }));
  };

  const handleSubmit = async (e) => {
    console.log("hugbdw");

  };
  const handleChange = () => {
    console.log("yhjugbg");

  }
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
      <div className="grid grid-cols-1 gap-20 px-4 py-4 bg-white">
        <div className="grid grid-cols-1 gap-12">
          <h4 className="text-[24px] 2xl:text-[32px] font-semibold text-left">
            Edit Vendor
          </h4>
          <form className="block" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-5">
              <FormControl label="Name">
                <Input
                  name="name"
                  placeholder="John"
                  value={formData?.name}
                  onChange={handleChange}
                />

              </FormControl>

              <FormControl label="Phone">
                <PhoneNumberInput
                  value={formData?.phone}
                // onChange={handlePhoneChange}
                />
              </FormControl>
              <FormControl label="Email">
                <Input
                  name="email"
                  placeholder="johndoe@email.com"
                  value={formData?.email}
                  onChange={handleChange}
                />
              </FormControl>


              {/* Switcher for Approve/Reject */}
              <div className="flex items-center mt-4 gap-[10px]">
                <Switcher
                  initial={formData.is_active}
                  onChange={handleSwitcherChange}
                />
                <span>
                  Approve/Reject
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="button button-dark float-end mt-12 min-w-[200px]"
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
