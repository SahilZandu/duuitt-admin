import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../../lib/utils/apiInstance';
import DataTable from 'react-data-table-component';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan, mdiStar, mdiStarOutline, mdiAccount, mdiMotorbike, mdiStore } from '@mdi/js';
import { toast } from 'react-toastify';
import Switcher from '@/components/Switcher/Switcher';

const AppFeedBacks = () => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbacksCount, setFeedbacksCount] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('customer');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  // Fetch feedbacks based on active tab
  const fetchFeedbacks = async (page = currentPage, limit = perPage, userType = activeTab) => {
    setLoading(true);
    try {
      const response = await apiRequest(
        'GET',
        `/orders/app-feedback-listing?type=${userType}&page=${page}&limit=${limit}`
      );
      if (response.data) {
        const { data, total } = response.data.data;
        setFeedbacks(data);
        console.log('thsibis the count of data', response)
        setFeedbacksCount(response.data.data.total);
        setFilteredFeedbacks(data);
        setTotalRows(total); // total count from server
      } else {
        toast.error('Failed to fetch feedbacks');
      }
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      toast.error('Error loading feedbacks');
    } finally {
      setLoading(false);
    }
  };


  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchTerm('');
  };
  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchFeedbacks(page, perPage);
  };

  const handlePerRowsChange = (newPerPage, page) => {
    setPerPage(newPerPage);
    setCurrentPage(page);
    fetchFeedbacks(page, newPerPage);
  };
  useEffect(() => {
    setCurrentPage(1); // reset to page 1 on tab change
    fetchFeedbacks(1, perPage);
  }, [activeTab]);

  // Handle search
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    if (term === '') {
      setFilteredFeedbacks(feedbacks);
    } else {
      const filtered = feedbacks.filter(feedback =>
        feedback.name?.toLowerCase().includes(term) ||
        feedback.feedback?.toLowerCase().includes(term) ||
        feedback.phone?.toLowerCase().includes(term)
      );
      setFilteredFeedbacks(filtered);
    }
  };

  // Handle status toggle
  const handleStatusToggle = async (id, currentStatus) => {
    try {
      const response = await apiRequest.put(`/admin/feedbacks/${id}/status`, {
        status: currentStatus === 'active' ? 'inactive' : 'active'
      });

      if (response.data.success) {
        toast.success('Feedback status updated successfully');
        fetchFeedbacks();
      } else {
        toast.error('Failed to update feedback status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Error updating feedback status');
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this feedback?')) {
      try {
        const response = await apiRequest.delete(`/admin/feedbacks/${id}`);
        if (response.data.success) {
          toast.success('Feedback deleted successfully');
          fetchFeedbacks();
        } else {
          toast.error('Failed to delete feedback');
        }
      } catch (error) {
        console.error('Error deleting feedback:', error);
        toast.error('Error deleting feedback');
      }
    }
  };

  // Star rating component
  const StarRating = ({ rating }) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon
          key={i}
          path={i <= rating ? mdiStar : mdiStarOutline}
          size={0.8}
          className={i <= rating ? "text-yellow-500" : "text-gray-300"}
        />
      );
    }
    return <div className="flex items-center">{stars}</div>;
  };

  // Table columns
  const columns = [
    {
      name: 'ID',
      selector: row => row._id,
      sortable: true,
      minWidth: '80px',
      wrap: true,
      cell: row => (
        <span className="text-xs sm:text-sm break-all">{row._id?.slice(-8) || 'N/A'}</span>
      ),
    },
    {
      name: 'Customer',
      selector: row => row.name,
      sortable: true,
      cell: row => (
        <div className="flex flex-col">
          <span className="font-medium text-xs sm:text-sm">{row.name || 'N/A'}</span>
          <span className="text-xs text-gray-500">{row.phone}</span>
        </div>
      ),
      minWidth: '150px',
    },
    // {
    //   name: 'Rating',
    //   selector: row => row.rating,
    //   sortable: true,
    //   cell: row => (
    //     <div className="flex flex-col items-center">
    //       <StarRating rating={row.rating || 0} />
    //       <span className="text-sm text-gray-600 mt-1">{row.rating || 0}/5</span>
    //     </div>
    //   ),
    //   width: '120px',
    // },
    {
      name: 'Feedback',
      selector: row => row.feedback,
      cell: row => (
        <div className="max-w-xs">
          <p className="text-xs sm:text-sm line-clamp-2 sm:line-clamp-3" title={row.feedback}>
            {row.feedback || 'No feedback text'}
          </p>
        </div>
      ),
      minWidth: '200px',
      wrap: true,
    },
    {
      name: 'Date',
      selector: row => row.createdAt,
      sortable: true,
      cell: row => (
        <span className="text-xs sm:text-sm">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
        </span>
      ),
      minWidth: '100px',
      wrap: true,
    },
    // {
    //   name: 'Actions',
    //   cell: row => (
    //     <div className="flex items-center space-x-2">
    //       <button
    //         onClick={() => navigate(`/admin/feedbacks/${row._id}`)}
    //         className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
    //         title="View Details"
    //       >
    //         <Icon path={mdiPencil} size={0.8} />
    //       </button>
    //       <button
    //         onClick={() => handleDelete(row._id)}
    //         className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
    //         title="Delete Feedback"
    //       >
    //         <Icon path={mdiTrashCan} size={0.8} />
    //       </button>
    //     </div>
    //   ),
    //   width: '120px',
    //   ignoreRowClick: true,
    //   allowOverflow: true,
    //   button: true,
    // },
  ];
  

  // Custom styles for DataTable
  const customStyles = {
    header: {
      style: {
        minHeight: '56px',
      },
    },
    headRow: {
      style: {
        borderTopStyle: 'solid',
        borderTopWidth: '1px',
        borderTopColor: '#e5e7eb',
        backgroundColor: '#f9fafb',
      },
    },
    headCells: {
      style: {
        '&:not(:last-of-type)': {
          borderRightStyle: 'solid',
          borderRightWidth: '1px',
          borderRightColor: '#e5e7eb',
        },
        fontWeight: '600',
        fontSize: '12px',
        color: '#374151',
        padding: '8px 4px',
      },
    },
    cells: {
      style: {
        '&:not(:last-of-type)': {
          borderRightStyle: 'solid',
          borderRightWidth: '1px',
          borderRightColor: '#f3f4f6',
        },
        fontSize: '12px',
        color: '#6b7280',
        padding: '8px 4px',
      },
    },
  };

  // Load feedbacks when component mounts or tab changes
  useEffect(() => {
    fetchFeedbacks();
  }, [activeTab]);

  const tabs = [
    {
      id: 'customer',
      label: 'Customer Feedbacks',
      icon: mdiAccount,
      count: activeTab === 'customer' ? feedbacksCount : 0
    },
    {
      id: 'rider',
      label: 'Rider Feedbacks',
      icon: mdiMotorbike,
      count: activeTab === 'rider' ? feedbacksCount : 0
    },
    {
      id: 'vendor',
      label: 'Vendor Feedbacks',
      icon: mdiStore,
      count: activeTab === 'vendor' ? feedbacksCount : 0
    },
  ];

  return (
    <div className="p-3 sm:p-6">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">App Feedbacks</h1>
        <p className="text-sm sm:text-base text-gray-600">Manage and review feedbacks from customers, riders, and vendors</p>
      </div>

      {/* Tabs */}
      <div className="mb-4 sm:mb-6">
        <div className="border-b border-gray-200 overflow-x-auto">
          <nav className="-mb-px flex space-x-4 sm:space-x-8 min-w-max sm:min-w-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`group inline-flex items-center py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <Icon path={tab.icon} size={0.8} className="mr-1 sm:mr-2" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                {tab.count > 0 && (
                  <span className={`ml-1 sm:ml-2 py-0.5 px-1.5 sm:px-2 rounded-full text-[10px] sm:text-xs ${activeTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                    }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-0">
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <input
              type="text"
              placeholder="Search feedbacks..."
              value={searchTerm}
              onChange={handleSearch}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64 text-sm"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
        <div className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
          Total: {filteredFeedbacks.length} feedbacks
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        <DataTable
          columns={columns}
          data={filteredFeedbacks}
          progressPending={loading}
          pagination
          paginationServer
          paginationTotalRows={totalRows}
          paginationDefaultPage={currentPage}
          onChangePage={handlePageChange}
          onChangeRowsPerPage={handlePerRowsChange}
          paginationPerPage={perPage}
          paginationRowsPerPageOptions={[10, 15, 25, 50]}
          customStyles={customStyles}
          responsive
          noDataComponent={
            <div className="flex flex-col items-center justify-center py-8 sm:py-12 px-4">
              <div className="text-gray-400 mb-4">
                <svg className="w-8 h-8 sm:w-12 sm:h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-1">No feedbacks found</h3>
              <p className="text-xs sm:text-sm text-gray-500 text-center">
                {searchTerm
                  ? `No feedbacks match your search "${searchTerm}"`
                  : `No ${activeTab} feedbacks available`
                }
              </p>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default AppFeedBacks;