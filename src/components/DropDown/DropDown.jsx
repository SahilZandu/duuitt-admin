import React from "react";

const Dropdown = ({ options = [], value, onChange, label, error, placeholder, ...props }) => {
    const handleChange = (e) => {
        if (onChange) {
            onChange(e.target.value); // Trigger the onChange function passed from the parent
        }
    };

    return (
        <div>
            {label && <label className="block text-sm font-medium mb-2">{label}</label>}
            <select
                {...props}
                value={value} // Bind value to the dropdown
                onChange={handleChange} // Handle value change
                className="text-xs 2xl:text-base border border-[#D9D9D9] min-h-[36px] 2xl:min-h-[50px] py-1.5 2xl:py-3 px-3 2xl:px-5 rounded-lg block w-full"
            >
                <option value="" disabled>
                    {placeholder || "Select an option"} {/* Default placeholder if not provided */}
                </option>
                {options?.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <span className="error text-red-600 text-sm mt-1">{error}</span>} {/* Display error message */}
        </div>
    );
};

export default Dropdown;
