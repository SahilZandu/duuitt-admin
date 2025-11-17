import React, { useEffect, useState } from "react";
import Button from "@/components/Button/Button";
import { toast } from "react-toastify";
import apiRequest from "@/lib/utils/apiInstance";
import { BeatLoader } from "react-spinners";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

const AdminprofileSettings = () => {
  const userTypes = ["customer", "rider", "vendor"];

  const [userPermissions, setUserPermissions] = useState({});

  // Contact form state
  const [contactFormData, setContactFormData] = useState({
    email: "",
    phone: "",
  });
  const [contactErrors, setContactErrors] = useState({});
  const [contactLoading, setContactLoading] = useState(false);

  // 🆕 Start Here - GST & Platform Fee state
  const [smallOrderedAmtData, setSmallOrderedAmtData] = useState({
    small_order_fee: "",
    small_order_min_amount: "",
  });
  const [smallOrderErros, setsmallOrderErros] = useState({});
  const [smallOrderLoading, setsmallOrderLoading] = useState(false);
  const [contactId, setContactId] = useState("");
  // 🆕 New Code End Here

  // Privacy Policy state
  const [privacyPolicyContent, setPrivacyPolicyContent] = useState({
    customer: "",
    rider: "",
    vendor: "",
  });
  const [privacyActiveTab, setPrivacyActiveTab] = useState("customer");
  const [privacyLoading, setPrivacyLoading] = useState(false);

  const [librariesContent, setLibrariesContent] = useState({
    customer: "",
    rider: "",
    vendor: "",
  });
  const [librariesActiveTab, setLibrariesActiveTab] = useState("customer");
  const [librariesLoading, setLibrariesLoading] = useState(false);

  // Terms and Conditions state
  const [termsContent, setTermsContent] = useState({
    customer: "",
    rider: "",
    vendor: "",
  });
  const [termsActiveTab, setTermsActiveTab] = useState("customer");
  const [termsLoading, setTermsLoading] = useState(false);

  const [initialLoading, setInitialLoading] = useState(true);

  // Fetch current admin settings on component mount
  useEffect(() => {
    fetchAdminSettings();
    loadUserPermissions();
  }, []);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      // Set empty permissions object as fallback
      setUserPermissions({});
    }
  };

  const fetchAdminSettings = async () => {
    try {
      setInitialLoading(true);

      // Fetch contact info
      const response = await apiRequest("GET", "/contact");
      const adminData = response.data?.data;

      if (adminData) {
        setContactFormData({
          email: adminData.email || "",
          phone: adminData.phone?.toString() || "",
        });

        // 🆕 New Code Start Here - Store contact_id & GST info
        setContactId(adminData._id || "");
        setSmallOrderedAmtData({
          small_order_fee: adminData.small_order_fee || "",
          small_order_min_amount: adminData.small_order_min_amount || "",
        });
        // 🆕 New Code End Here
      }

      // Fetch page content for each user type
      const fetchPageData = async (type) => {
        const res = await apiRequest("GET", `/about?type=${type}`);
        return { type, data: res.data?.data || {} };
      };

      const results = await Promise.all([
        fetchPageData("customer"),
        fetchPageData("rider"),
        fetchPageData("vendor"),
      ]);

      // Process results and update state
      const privacyData = {};
      const termsData = {};
      const libraryData = {};

      results.forEach(({ type, data }) => {
        privacyData[type] = data.privacy_policy || "";
        termsData[type] = data.terms_and_conditions || "";
        libraryData[type] = data.open_source_library || "";
      });

      setPrivacyPolicyContent(privacyData);
      setTermsContent(termsData);
      setLibrariesContent(libraryData);
    } catch (error) {
      console.error("Error fetching admin settings:", error);
      toast.error("Failed to load admin settings");
    } finally {
      setInitialLoading(false);
    }
  };

  // 🆕 New Code Start Here - GST handlers
  const handleGstInputChange = (e) => {
    const { name, value } = e.target;
    setSmallOrderedAmtData((prev) => ({ ...prev, [name]: value }));

    if (smallOrderErros[name]) {
      setsmallOrderErros((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateSmallFoodOrderForm = () => {
    const errors = {};

    if (!smallOrderedAmtData.small_order_fee) {
      errors.small_order_fee = "Small  food order fee is required";
    }
    if (!smallOrderedAmtData.small_order_min_amount) {
      errors.small_order_min_amount =
        "Small food order min  amount is required";
    }

    setsmallOrderErros(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGstSubmit = async (e) => {
    e.preventDefault();

    if (!validateSmallFoodOrderForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    try {
      setsmallOrderLoading(true);

      await apiRequest("POST", "/contact/setup-small-food-order-fee", {
        contact_id: contactId,
        small_order_fee: smallOrderedAmtData.small_order_fee,
        small_order_min_amount: Number(
          smallOrderedAmtData.small_order_min_amount
        ),
      });

      toast.success("Small food order fee updated successfully");

      setTimeout(() => {
        fetchAdminSettings();
      }, 500);
    } catch (error) {
      console.error("Error updating Small food order fee:", error);
      toast.error(
        error.response?.data?.message || "Failed to update Small food order fee"
      );
    } finally {
      setsmallOrderLoading(false);
    }
  };

  const handleGstReset = () => {
    fetchAdminSettings();
    setsmallOrderErros({});
  };
  // 🆕 New Code End Here

  // Contact form handlers
  const handleContactInputChange = (e) => {
    const { name, value } = e.target;
    setContactFormData((prev) => ({ ...prev, [name]: value }));
    if (contactErrors[name])
      setContactErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateContactForm = () => {
    const newErrors = {};

    if (!contactFormData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactFormData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!contactFormData.phone.trim()) {
      newErrors.phone = "Contact number is required";
    } else if (
      !/^[\d\s\-\+\(\)]{10,}$/.test(contactFormData.phone.replace(/\s/g, ""))
    ) {
      newErrors.phone =
        "Please enter a valid contact number (minimum 10 digits)";
    }

    setContactErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    if (!validateContactForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    try {
      setContactLoading(true);

      await apiRequest("POST", "/contact", {
        email: contactFormData.email.trim(),
        phone: contactFormData.phone.trim(),
      });

      toast.success("Contact information updated successfully");

      // Add a small delay to ensure server has processed the update
      setTimeout(() => {
        fetchAdminSettings();
      }, 500);
    } catch (error) {
      console.error("Error updating contact info:", error);
      toast.error(
        error.response?.data?.message || "Failed to update contact information"
      );
    } finally {
      setContactLoading(false);
    }
  };

  const handleContactReset = () => {
    fetchAdminSettings();
    setContactErrors({});
  };

  // Privacy Policy handlers
  const handlePrivacyPolicyChange = (data) => {
    setPrivacyPolicyContent((prev) => ({
      ...prev,
      [privacyActiveTab]: data,
    }));
  };

  const handlePrivacyPolicySubmit = async (e) => {
    e.preventDefault();

    try {
      setPrivacyLoading(true);

      const data = {
        type: privacyActiveTab,
        privacy_policy: privacyPolicyContent[privacyActiveTab],
      };

      await apiRequest("POST", "/about", data);

      toast.success(`${privacyActiveTab} privacy policy updated successfully`);

      // Add a small delay to ensure server has processed the update
      setTimeout(() => {
        fetchAdminSettings();
      }, 500);
    } catch (error) {
      console.error("Error updating privacy policy:", error);
      toast.error(
        error.response?.data?.message ||
          `Failed to update ${privacyActiveTab} privacy policy`
      );
    } finally {
      setPrivacyLoading(false);
    }
  };

  // Terms and Conditions handlers
  const handleTermsChange = (data) => {
    setTermsContent((prev) => ({
      ...prev,
      [termsActiveTab]: data,
    }));
  };

  const handleTermsSubmit = async (e) => {
    e.preventDefault();

    try {
      setTermsLoading(true);
      const data = {
        type: termsActiveTab,
        terms_and_conditions: termsContent[termsActiveTab],
      };

      await apiRequest("POST", "/about", data);
      toast.success(
        `${termsActiveTab} terms and conditions updated successfully`
      );

      // Add a small delay to ensure server has processed the update
      setTimeout(() => {
        fetchAdminSettings();
      }, 500);
    } catch (error) {
      console.error("Error updating terms and conditions:", error);
      toast.error(
        error.response?.data?.message ||
          `Failed to update ${termsActiveTab} terms and conditions`
      );
    } finally {
      setTermsLoading(false);
    }
  };

  // Libraries handlers
  const handleLibrariesChange = (data) => {
    setLibrariesContent((prev) => ({
      ...prev,
      [librariesActiveTab]: data,
    }));
  };

  const handleLibrariesSubmit = async (e) => {
    e.preventDefault();

    try {
      setLibrariesLoading(true);

      const data = {
        type: librariesActiveTab,
        open_source_library: librariesContent[librariesActiveTab],
      };

      await apiRequest("POST", "/about", data);
      toast.success(
        `${librariesActiveTab} open source libraries updated successfully`
      );

      // Add a small delay to ensure server has processed the update
      setTimeout(() => {
        fetchAdminSettings();
      }, 500);
    } catch (error) {
      console.error("Error updating open source libraries:", error);
      toast.error(
        error.response?.data?.message ||
          `Failed to update ${librariesActiveTab} open source libraries`
      );
    } finally {
      setLibrariesLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center min-h-64 p-3 sm:p-6">
        <BeatLoader color="#3b82f6" size={12} />
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 md:space-y-8">
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-5 md:mb-6">Admin Settings</h2>

      {/* 🆕 Small Food Order Fee Setup */}
      {/* <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
          Small Food Order Fee Setup
        </h3>
        <form onSubmit={handleGstSubmit} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Minimum Order Amount *
            </label>
            <input
              type="number"
              name="small_order_min_amount"
              value={smallOrderedAmtData.small_order_min_amount}
              onChange={handleGstInputChange}
              min="0"
              step="0.01"
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 border rounded-md shadow-sm text-sm sm:text-base ${
                smallOrderErros.small_order_min_amount
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              placeholder="Enter minimum order amount (e.g., 100)"
            />
            {smallOrderErros.small_order_min_amount && (
              <p className="text-xs sm:text-sm text-red-600 mt-1">
                {smallOrderErros.small_order_min_amount}
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Small Order Fee *
            </label>
            <input
              type="number"
              name="small_order_fee"
              value={smallOrderedAmtData.small_order_fee}
              onChange={handleGstInputChange}
              min="0"
              step="0.01"
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 border rounded-md shadow-sm text-sm sm:text-base ${
                smallOrderErros.small_order_fee
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              placeholder="Enter small order fee"
            />
            {smallOrderErros.small_order_fee && (
              <p className="text-xs sm:text-sm text-red-600 mt-1">
                {smallOrderErros.small_order_fee}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-3 sm:pt-4">
            <Button
              type="submit"
              disabled={smallOrderLoading}
              className="bg-green-600 hover:bg-green-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
            >
              {smallOrderLoading ? (
                <>
                  <BeatLoader color="white" size={8} className="mr-2" />
                  <span className="text-xs sm:text-sm">Saving...</span>
                </>
              ) : (
                <span className="text-xs sm:text-sm">Save Small Order Fee</span>
              )}
            </Button>
            <Button
              type="button"
              onClick={handleGstReset}
              disabled={smallOrderLoading}
              className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
            >
              Reset
            </Button>
          </div>
        </form>
      </div> */}

      {/* Contact Information Form */}
      <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
          Support Contact Information
        </h3>
        <form onSubmit={handleContactSubmit} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Support Email *
            </label>
            <input
              type="email"
              name="email"
              value={contactFormData.email}
              onChange={handleContactInputChange}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 border rounded-md shadow-sm text-sm sm:text-base ${
                contactErrors.email ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter support email"
            />
            {contactErrors.email && (
              <p className="text-xs sm:text-sm text-red-600 mt-1">{contactErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Support Phone *
            </label>
            <input
              type="tel"
              name="phone"
              value={contactFormData.phone}
              onChange={handleContactInputChange}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 border rounded-md shadow-sm text-sm sm:text-base ${
                contactErrors.phone ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter support number"
            />
            {contactErrors.phone && (
              <p className="text-xs sm:text-sm text-red-600 mt-1">{contactErrors.phone}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-3 sm:pt-4">
            {hasPermission(
              userPermissions,
              "Support Settings",
              "support_settings"
            ) && (
              <Button
                type="submit"
                disabled={contactLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
              >
                {contactLoading ? (
                  <>
                    <BeatLoader color="white" size={8} className="mr-2" />
                    <span className="text-xs sm:text-sm">Updating...</span>
                  </>
                ) : (
                  <span className="text-xs sm:text-sm">Update Contact Info</span>
                )}
              </Button>
            )}
            <Button
              type="button"
              onClick={handleContactReset}
              disabled={contactLoading}
              className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
            >
              Reset
            </Button>
          </div>
        </form>
      </div>

      {/* Privacy Policy Form */}
      {/* <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Privacy Policy</h3>

        <div className="mb-3 sm:mb-4">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex flex-wrap space-x-4 sm:space-x-8 overflow-x-auto">
              {userTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPrivacyActiveTab(type)}
                  className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm capitalize whitespace-nowrap ${
                    privacyActiveTab === type
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <form onSubmit={handlePrivacyPolicySubmit} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-2">
              Privacy Policy for {privacyActiveTab}
            </label>
            <CKEditor
              editor={ClassicEditor}
              data={privacyPolicyContent[privacyActiveTab]}
              onChange={(event, editor) => {
                const data = editor.getData();
                handlePrivacyPolicyChange(data);
              }}
              config={{
                toolbar: [
                  "sourceEditing",

                  "heading",
                  "|",
                  "bold",
                  "italic",
                  "link",
                  "bulletedList",
                  "numberedList",
                  "|",
                  "outdent",
                  "indent",
                  "|",
                  "blockQuote",
                  "insertTable",
                  "|",
                  "0utdent",
                  "indent",
                  "|",

                  "undo",
                  "redo",
                ],
              }}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-3 sm:pt-4">
            <Button
              type="submit"
              disabled={privacyLoading}
              className="bg-green-600 hover:bg-green-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
            >
              {privacyLoading ? (
                <>
                  <BeatLoader color="white" size={8} className="mr-2" />
                  <span className="text-xs sm:text-sm">Updating...</span>
                </>
              ) : (
                <span className="text-xs sm:text-sm">Update {privacyActiveTab} Privacy Policy</span>
              )}
            </Button>
          </div>
        </form>
      </div> */}

      {/* Terms and Conditions Form */}
      {/* <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Terms and Conditions</h3>

        <div className="mb-3 sm:mb-4">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex flex-wrap space-x-4 sm:space-x-8 overflow-x-auto">
              {userTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTermsActiveTab(type)}
                  className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm capitalize whitespace-nowrap ${
                    termsActiveTab === type
                      ? "border-purple-500 text-purple-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <form onSubmit={handleTermsSubmit} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-2">
              Terms and Conditions for {termsActiveTab}
            </label>
            <CKEditor
              editor={ClassicEditor}
              data={termsContent[termsActiveTab]}
              onChange={(event, editor) => {
                const data = editor.getData();
                handleTermsChange(data);
              }}
              config={{
                toolbar: [
                  "heading",
                  "|",
                  "bold",
                  "italic",
                  "link",
                  "bulletedList",
                  "numberedList",
                  "|",
                  "outdent",
                  "indent",
                  "|",
                  "blockQuote",
                  "insertTable",
                  "|",
                  "undo",
                  "redo",
                ],
              }}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-3 sm:pt-4">
            <Button
              type="submit"
              disabled={termsLoading}
              className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
            >
              {termsLoading ? (
                <>
                  <BeatLoader color="white" size={8} className="mr-2" />
                  <span className="text-xs sm:text-sm">Updating...</span>
                </>
              ) : (
                <span className="text-xs sm:text-sm">Update {termsActiveTab} Terms & Conditions</span>
              )}
            </Button>
          </div>
        </form>
      </div> */}

      {/* Open Source Libraries Form */}
      {/* <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Open Source Libraries</h3>

        <div className="mb-3 sm:mb-4">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex flex-wrap space-x-4 sm:space-x-8 overflow-x-auto">
              {userTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setLibrariesActiveTab(type)}
                  className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm capitalize whitespace-nowrap ${
                    librariesActiveTab === type
                      ? "border-orange-500 text-orange-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <form onSubmit={handleLibrariesSubmit} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-2">
              Open Source Libraries for {librariesActiveTab}
            </label>
            <CKEditor
              editor={ClassicEditor}
              data={librariesContent[librariesActiveTab]}
              onChange={(event, editor) => {
                const data = editor.getData();
                handleLibrariesChange(data);
              }}
              config={{
                toolbar: [
                  "heading",
                  "|",
                  "bold",
                  "italic",
                  "link",
                  "bulletedList",
                  "numberedList",
                  "|",
                  "outdent",
                  "indent",
                  "|",
                  "blockQuote",
                  "insertTable",
                  "|",
                  "undo",
                  "redo",
                ],
              }}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-3 sm:pt-4">
            <Button
              type="submit"
              disabled={librariesLoading}
              className="bg-orange-600 hover:bg-orange-700 text-white py-2 px-3 sm:px-4 rounded-md disabled:opacity-50 text-xs sm:text-sm font-medium w-full sm:w-auto"
            >
              {librariesLoading ? (
                <>
                  <BeatLoader color="white" size={8} className="mr-2" />
                  <span className="text-xs sm:text-sm">Updating...</span>
                </>
              ) : (
                <span className="text-xs sm:text-sm">Update {librariesActiveTab} Libraries</span>
              )}
            </Button>
          </div>
        </form>
      </div> */}
    </div>
  );
};

export default AdminprofileSettings;
