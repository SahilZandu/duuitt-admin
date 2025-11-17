import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { fetchUserPermissions, hasPermission } from "../../utils/permission";

export default function H3PolygonList() {
  const [polygons, setPolygons] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [userPermissions, setUserPermissions] = useState({});
  const itemsPerPage = 10;
  const navigate = useNavigate();

  // Load permissions
  useEffect(() => {
    loadUserPermissions();
    fetchPolygons();
  }, []);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      setUserPermissions({});
    }
  };

  async function fetchPolygons() {
    try {
      const response = await apiRequest("GET", "h3/get-polygon-only");
      let polygonsData = response?.data?.data || response?.data || [];
      if (!Array.isArray(polygonsData)) polygonsData = [];
      setPolygons(
        polygonsData.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } catch (err) {
      console.error("Error fetching polygons:", err);
      toast.error("Failed to fetch polygons");
      setPolygons([]);
    }
  }

  async function handleDelete(id) {
    try {
      const ok = window.confirm("Delete this polygon?");
      if (!ok) return;
      await apiRequest("DELETE", `h3/polygon/${id}`);
      toast.success("Deleted successfully");
      fetchPolygons();
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete");
    }
  }

  const filteredPolygons = polygons.filter((poly) =>
    poly.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(filteredPolygons.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPolygons = filteredPolygons.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Check if user can view polygon list
  if (!hasPermission(userPermissions, "Polygon List", "polygon_list")) {
    return (
      <div className="p-4 sm:p-8 text-center text-gray-500 text-sm sm:text-base">
        You do not have permission to view Polygon List.
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 space-y-4 sm:space-y-6 bg-gray-50 min-h-screen">
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-green-800 mb-2">
              H3 Polygon Management
            </h1>
            <p className="text-sm sm:text-base text-gray-600">Manage geographic polygons</p>
          </div>

          {/* Create Button — only if user has permission */}

          <div className="flex flex-col sm:flex-row w-full lg:w-auto space-y-2 sm:space-y-0 sm:space-x-2">
            <input
              type="text"
              placeholder="Search polygons..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 sm:px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
            />
            {hasPermission(userPermissions, "Polygon List", "polygon_add") && (
              <button
                onClick={() => navigate("/h3-polygon/create")}
                className="px-4 sm:px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm sm:text-base w-full sm:w-auto whitespace-nowrap"
              >
                + Create New Polygon
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 sm:p-6 border-b bg-gray-50 rounded-t-lg">
          <h2 className="text-lg sm:text-xl font-semibold text-green-800">
            Polygon Database
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm min-w-[500px]">
            <thead className="bg-green-100 text-green-700">
              <tr>
                <th className="text-left p-2 sm:p-4 font-semibold">Polygon Name</th>
                <th className="text-left p-2 sm:p-4 font-semibold">Points Count</th>
                <th className="text-center p-2 sm:p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPolygons.length > 0 ? (
                paginatedPolygons.map((poly, index) => (
                  <tr
                    key={poly._id}
                    className={`border-b hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-25"
                    }`}
                  >
                    <td className="p-2 sm:p-4">
                      <div className="font-medium text-gray-900 text-xs sm:text-sm">
                        {poly.name}
                      </div>
                      <div className="text-[10px] sm:text-xs text-gray-500 mt-1 font-mono break-all">
                        ID: {poly._id}
                      </div>
                    </td>
                    <td className="p-2 sm:p-4">
                      <span className="font-medium text-xs sm:text-sm">
                        {poly.polygon?.length || 0}
                      </span>{" "}
                      <span className="text-gray-500 text-[10px] sm:text-xs">points</span>
                    </td>
                    <td className="p-2 sm:p-4">
                      <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
                        {/* View */}
                        {hasPermission(
                          userPermissions,
                          "Polygon List",
                          "polygon_view"
                        ) && (
                          <button
                            onClick={() =>
                              navigate(`/h3-polygon/view/${poly._id}`)
                            }
                            className="px-2 sm:px-3 py-1 bg-blue-500 text-white rounded text-[10px] sm:text-xs hover:bg-blue-600 transition-colors"
                          >
                            View
                          </button>
                        )}

                        {/* Edit */}
                        {hasPermission(
                          userPermissions,
                          "Polygon List",
                          "polygon_update"
                        ) && (
                          <button
                            onClick={() =>
                              navigate(`/h3-polygon/edit/${poly._id}`)
                            }
                            className="px-2 sm:px-3 py-1 bg-yellow-500 text-white rounded text-[10px] sm:text-xs hover:bg-yellow-600 transition-colors"
                          >
                            Edit
                          </button>
                        )}

                        {/* Delete */}
                        {hasPermission(
                          userPermissions,
                          "Polygon List",
                          "polygon_delete"
                        ) && (
                          <button
                            onClick={() => handleDelete(poly._id)}
                            className="px-2 sm:px-3 py-1 bg-red-500 text-white rounded text-[10px] sm:text-xs hover:bg-red-600 transition-colors"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="p-6 sm:p-8 text-center text-gray-500 text-xs sm:text-sm">
                    No polygons found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 border-t bg-gray-50">
            <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
              Showing {startIndex + 1}-
              {Math.min(startIndex + itemsPerPage, filteredPolygons.length)} of{" "}
              {filteredPolygons.length} polygons
            </div>
            <div className="flex items-center space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100 transition-colors text-xs sm:text-sm"
              >
                ← Previous
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100 transition-colors text-xs sm:text-sm"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
