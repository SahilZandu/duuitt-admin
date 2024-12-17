// components/FormControl/FormControl.js
import React from "react";
import PropTypes from "prop-types";
import FormLabel from "../FormLabel/FormLabel";

const FormControl = ({ label = "", children, error = null, style = {} }) => (
  <div className="">
    {label && <FormLabel htmlFor={label}>{label}</FormLabel>}
    {children}
    {error && (
      <div style={{ color: "red", marginTop: "4px", fontSize: "12px" }}>
        {error?.message}
      </div>
    )}
  </div>
);

FormControl.propTypes = {
  label: PropTypes.string,
  children: PropTypes.node.isRequired,
  error: PropTypes.object,
  style: PropTypes.object,
};

export default FormControl;
