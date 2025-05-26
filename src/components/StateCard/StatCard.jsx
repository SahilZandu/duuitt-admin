import { useEffect, useState } from "react";
const StatCard = ({ label, icon, value, color }) => (
    <div className="bg-white p-5 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-4">
        <div className={`bg-${color}-100 text-${color}-600 p-3 rounded-full`}>
          {icon}
        </div>
        <div>
          <p className="text-gray-500 text-sm">{label}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </div>
  );
  export default StatCard;