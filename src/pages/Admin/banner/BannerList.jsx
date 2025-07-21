import { useEffect, useState } from 'react';
import apiRequest from '@/lib/utils/apiInstance';
import DataTable from 'react-data-table-component';
import { mdiTrashCan } from '@mdi/js';
import Icon from '@mdi/react';
import Button from '@/components/Button/Button';
import { toast } from 'react-toastify';
import DeleteModal from '@/components/DeleteModal/DeleteModal';
import OrderDateFormat from '@/helpers/OrderDateFormat';
import BannerModal from '../../../components/Modal/Banner/BannerModal';

const BannerList = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await apiRequest('GET', '/admin/banners');
      setBanners(response?.data?.data || []);
    } catch (err) {
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleDeleteClick = (banner) => {
    setBannerToDelete(banner);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!bannerToDelete) return;
    setActionLoading(true);
    try {
      const response = await apiRequest('DELETE', `admin/banner/${bannerToDelete._id}`);
      if (response?.data?.status === 'success') {
        toast.success('Banner deleted successfully');
        fetchBanners();
        setDeleteModalOpen(false);
        setBannerToDelete(null);
      } else {
        toast.error('Failed to delete banner');
      }
    } catch (err) {
      toast.error('Error deleting banner');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      name: 'Sr No',
      selector: (row, index) => index + 1,
    },
    // {
    //   name: 'Restaurant Name',
    //   selector: (row) => row.restaurant_id?.name || 'N/A',
    //   sortable: true,
    // },
    // {
    //   name: 'Phone',
    //   selector: (row) => row.restaurant_id?.phone || 'N/A',
    //   sortable: true,
    //   width: '130px',
    // },
    // {
    //   name: 'Email',
    //   selector: (row) => row.restaurant_id?.email || 'N/A',
    //   sortable: true,
    //   width: '200px',
    // },
    // {
    //   name: 'Address',
    //   selector: (row) => row.restaurant_id?.address || 'N/A',
    //   sortable: true,
    //   wrap: true,
    //   grow: 2,
    // },
    {
      name: 'Title',
      selector: (row) => row.title || 'N/A',
      sortable: true,
      grow: 1.5,
    },
    {
      name: 'Images',
      cell: (row) => (
        <div className="flex gap-2 flex-wrap">
          {row.image_urls?.slice(0, 3).map((url, i) => (
            <img
              key={i}
              src={`https://duuitt.hashsoftware.com${url}`}
              alt={`banner-${i}`}
              className="w-14 h-14 object-cover rounded"
              crossOrigin='anonymous'
            />
          ))}
        </div>
      ),
      grow: 2,
    },
    {
      name: 'Created At',
      selector: (row) => OrderDateFormat(row.createdAt),
      sortable: true,
      width: '160px',
    },
    {
      name: 'Expires At',
      selector: (row) => OrderDateFormat(row.expireAt),
      sortable: true,
      width: '160px',
    },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="flex gap-2">
          <div
            onClick={() => handleDeleteClick(row)}
            className="cursor-pointer p-1"
            title="Delete Banner"
          >
            <Icon path={mdiTrashCan} size={0.8} color="red" />
          </div>
        </div>
      ),
      width: '100px',
    },
  ];

  const handleAddBanner = async (formData) => {
    try {
      const response = await apiRequest('POST', '/admin/banner', formData);

      if (response?.data?.status === 'success') {
        toast.success('Banner added successfully');
        fetchBanners();
      } else {
        toast.error(response?.data?.message || 'Failed to add banner');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error while adding banner');
    }
  };


  return (
    <div className="page">
      <div className="page-header mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Banner List</h1>
        <Button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Add Banner
        </Button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <DataTable
          columns={columns}
          data={banners}
          progressPending={loading}
          pagination
          paginationPerPage={10}
          highlightOnHover
          noDataComponent={<div className="py-4 text-gray-600">No banners found</div>}
          paginationRowsPerPageOptions={[10, 25, 50]}
          customStyles={{
            rows: {
              style: {
                borderBottom: '1px solid #e5e7eb',
                fontSize: 14,
              },
            },
            headRow: {
              style: {
                fontWeight: 500,
                fontSize: 16,
                color: '#fff',
                backgroundColor: '#2563eb',
              },
            },
          }}
        />
      </div>

      <BannerModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}  // ✅ correct state
        onSubmit={handleAddBanner}             // ✅ ensure this matches your BannerModal
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        actionLoading={actionLoading}
        setActionLoading={setActionLoading}
        onRequestClose={() => {
          setDeleteModalOpen(false);
          setBannerToDelete(null);
        }}
        title="Delete Banner"
        message={`Are you sure you want to delete this banner?`}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default BannerList;
