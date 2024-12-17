// components/Button/Button.js
import React from "react";
import "./style.css";


const Button = ({ children, onClick,isloading, ...props }) => {
  return (
    <button
      {...props}
      onClick={onClick}
    >
      {isloading ? 'Submitting....' : children}
    </button>
  );
};

export default Button;