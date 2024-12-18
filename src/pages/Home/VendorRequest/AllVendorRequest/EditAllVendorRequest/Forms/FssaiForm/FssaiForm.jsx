import React, { useState, useEffect } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";


const FssaiForm = () => {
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

  return (
    <div className="max-w-full">
      <div className="grid grid-cols-1 gap-20">
        <div className="grid grid-cols-1 gap-12">
          <h4 className="text-[24px] 2xl:text-[32px] font-semibold text-left">
            Edit Vendor
          </h4>
          <form className="block" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-5">
              {/* Pre-filled Fields */}
              <FormControl label="FSSAI Number">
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
                    height="400px" // Adjust height as needed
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

            {/* Submit Button */}
            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="button button-dark mt-12 min-w-[200px]"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FssaiForm;
