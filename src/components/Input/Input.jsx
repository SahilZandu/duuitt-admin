import React, { useState, forwardRef } from "react";

const Input = forwardRef(
  (
    {
      name,
      type = "text",
      value = "",
      onChange,
      onBlur,
      className = "",
      border = true,
      placeholder = "",
      ...rest
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <div className="relative">
        <input
          ref={ref}
          type={type === "password" && showPassword ? "text" : type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`text-xs 2xl:text-base min-h-[36px] 2xl:min-h-[50px] py-1.5 2xl:py-3 px-3 2xl:px-5 rounded-lg block w-full ${
            type === "password" ? "pr-8 2xl:pr-12" : ""
          } ${type === "search" ? "pl-8 2xl:pl-12" : ""} ${
            border ? "border border-[#D9D9D9]" : "border-transparent"
          } ${className}`}
          {...rest}
        />
        {type === "password" && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute top-1/2 right-4 w-6 h-6 flex items-center justify-center -translate-y-1/2"
            aria-label="Toggle password visibility"
          >
            {showPassword ? (
              <span role="img" aria-label="Hide password">
                hide
              </span>
            ) : (
              <span role="img" aria-label="Show password">
                show
              </span>
            )}
          </button>
        )}
      </div>
    );
  }
);

export default Input;
