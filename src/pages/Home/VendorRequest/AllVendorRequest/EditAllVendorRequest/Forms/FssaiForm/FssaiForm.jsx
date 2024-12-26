import React, { useState, useEffect, useCallback } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import apiRequest from "../../../../../../../lib/utils/apiInstance";
import { toast } from "react-toastify";


const FssaiForm = ({ vendorData, requestID }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    account_number: "",
    expiration_date: "",
    image: null,
    completed: false,
    request_id: "",
    vendor_id: "",
    status: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (vendorData && vendorData.length > 0) {
      const fssaiDetail = vendorData[0]?.vendor?.fssai_detail || {};
      const requestIDFromData = vendorData[0]?._id || "";

      setFormData((prevFormData) => ({
        ...prevFormData,
        account_number: fssaiDetail.account_number || "",
        expiration_date: fssaiDetail.expiration_date || "",
        completed: fssaiDetail.completed ?? false,
        image: fssaiDetail.image || null,
        request_id: requestID || requestIDFromData,
        vendor_id: vendorData[0]?.vendor._id || "",
      }));

      if (fssaiDetail.image) {
        setImagePreview(fssaiDetail.image);
      }

      setLoading(false);
    }
  }, [vendorData, requestID]);
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const status = formData.completed ? "approved" : "declined";
    const payload = {
      vendor_id: formData.vendor_id,
      request_id: formData.request_id,
      status, 
      type: 'fssai_detail',
    };

    console.log(payload, "Payload being sent to the API");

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
    navigate("/vendor-requests/all");
  };

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setFormData((prev) => ({
        ...prev,
        file,
      }));
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
  });


  return (
    <div className="max-w-full">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col">
            <div className="header-title mb-2">
              <button
                className="btn bg-gray-500 text-white btn-xs rounded-full"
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
            Edit Vendor FSSAI Request
          </h4>
          <form className="block" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-5">
              <FormControl label="FSSAI Number">
                <Input
                  name="account_number"
                  type="text"
                  className="bg-gray-200"
                  placeholder="Enter FSSAI Number"
                  value={formData.account_number || ""}
                  disabled
                />
              </FormControl>
              <FormControl label="Expiration Date">
                <Input
                  name="expiration_date"
                  type="text"
                   className="bg-gray-200"
                  placeholder="Enter expiration date"
                  value={formData.expiration_date || ""}
                  disabled
                />
              </FormControl>

              <FormControl label="Uploaded File" disabled>
                <div
                  {...getRootProps()}
                  className={`border border-dashed p-4 rounded-md text-center  bg-gray-200 ${isDragActive
                    ? "border-blue-600 bg-blue-100"
                    : "border-gray-300"
                    }`}
                >
                  <input {...getInputProps()} disabled  className="bg-gray-200" />
                  {isDragActive ? (
                    <p>Drop the file here...</p>
                  ) : (
                    <p>
                      <i className="mdi mdi-cloud-download text-blue-600 mr-2"></i>
                      Drag & drop a file, or click to select one
                    </p>
                  )}
                </div>
                {imagePreview && (
                  <div className="mt-4">
                    <img
                      src={imagePreview}
                      alt="Uploaded Preview"
                      className="w-full h-48 object-contain"
                      disabled
                    />
                  </div>
                )}
              </FormControl>

            </div>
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


            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="btn bg-blue-700 text-white float-end mt-12 min-w-[200px]"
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
