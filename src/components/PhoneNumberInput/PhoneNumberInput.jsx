import React from "react";
import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";
import { parsePhoneNumberFromString } from "libphonenumber-js";

const PhoneNumberInput = ({ value, onChange, error, showErrors }) => {
  const handleChange = (inputValue) => {
    if (inputValue) {
      const phoneNumber = parsePhoneNumberFromString(inputValue);
      if (phoneNumber) {
        // Automatically detect the country and update the value
        onChange(phoneNumber.number);
      } else {
        // Handle invalid number cases
        onChange(inputValue);
      }
    } else {
      onChange("");
    }
  };

  return (
    <div className="form-group">
      <PhoneInput
        international
        value={value}
        onChange={handleChange}
        className="phone-input bg-white text-xs 2xl:text-base border border-[#D9D9D9] min-h-[36px] 2xl:min-h-[50px] py-1.5 2xl:py-3 px-3 2xl:px-5 rounded-lg block w-full outline outline-none"
        placeholder="Phone Number"
        defaultCountry="US"
        countrySelectProps={{
          showCountryFlag: true,
          search: true,
          searchPlaceholder: "Search country",
        }}
      />
      {showErrors && error && (
        <span className="text-red-500 text-xs mt-1">{error}</span>
      )}
    </div>
  );
};

export default PhoneNumberInput;
