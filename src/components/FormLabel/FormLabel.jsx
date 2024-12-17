// components/FormLabel/FormLabel.js
import React from "react";
import PropTypes from "prop-types";

const FormLabel = ({ children, htmlFor, style = {} }) => (
  <label htmlFor={htmlFor} className="inline-block text-xs 2xl:text-base text-[#343434] mb-2" style={style}>
    {children}
  </label>
);

FormLabel.propTypes = {
  children: PropTypes.node.isRequired,
  htmlFor: PropTypes.string.isRequired,
  style: PropTypes.object,
};

export default FormLabel;
