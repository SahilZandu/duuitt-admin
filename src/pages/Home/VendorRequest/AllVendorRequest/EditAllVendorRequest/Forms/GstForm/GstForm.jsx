import React, { useState, useEffect } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";
import { redirect } from "react-router-dom";
import { useNavigate } from "react-router-dom";


const GstForm = () => {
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
  const redirectBack = () => {
    navigate('/vendor-requests/all');
  }

  return (
    <div className="max-w-full">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col">
            <div className="header-title">
              <div className="header-title mb-2">
                <button className="btn btn-grey btn-xs rounded-sm" onClick={redirectBack}>
                  <i className="mdi mdi-arrow-left"></i>
                  <span>Back</span>
                </button>
              </div>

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
              {/* Pre-filled Fields */}
              <FormControl label="GST Number">
                <Input
                  name="name"
                  type="text"
                  placeholder="Enter name"
                  value={formData.name}
                  disabled
                />
              </FormControl>
              <FormControl label="Expiration Date">
                <Input
                  name="last_name"
                  type="text"
                  placeholder="Enter expiration date"
                  value={formData.last_name}
                  disabled
                />
              </FormControl>

              <FormControl label="Uploaded File">
                <div className="border border-gray-300 p-4 rounded-md">
                  {/* Display PDF Preview */}
                  <iframe
                    src="/assets/dummy"
                    title="PDF Preview"
                    width="100%"
                    height="200px" // Adjust height as needed
                    style={{ border: "none" }}
                  >
                    This browser does not support PDFs.
                    <a href="/assets/dummy.pdf" download>Click here to download the PDF.</a>
                  </iframe>
                </div>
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
            
           
            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="btn btn-primary float-end mt-12 min-w-[200px]"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GstForm;
