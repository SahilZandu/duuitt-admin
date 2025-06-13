import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import apiRequest from '../../lib/utils/apiInstance';
import SearchFilter from '../pagination/SearchFilter';
import { BeatLoader } from 'react-spinners';
import PermissionsModal from '../Modal/PermissionsModal';

const TeamListing = ({ restaurant_id }) => {
    const [loading, setLoading] = useState(false);
    const [teamData, setTeamData] = useState([]);
    const [filteredData, setFilteredData] = useState([]); // To store search results
    const [searchValue, setSearchValue] = useState('');
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPermissions, setSelectedPermissions] = useState([]);

    const fetchTeam = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('POST', '/vendor/all-team-member', { restaurant_id });
            const data = response.data.data || [];
            setTeamData(data);
            setFilteredData(data); // Set both states initially
        } catch (err) {
            console.error(err);
            setError('Failed to fetch team members. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (restaurant_id) {
            fetchTeam();
        }
    }, [restaurant_id]);

    useEffect(() => {
        if (searchValue.trim() === '') {
            setFilteredData(teamData);
        } else {
            const query = searchValue.toLowerCase();
            const filteredResults = teamData.filter((member) =>
                `${member.first_name || ""} ${member.last_name || ""}`.toLowerCase().includes(query) ||
                String(member.email || "").toLowerCase().includes(query) || // Ensure email is a string
                String(member.phone || "").toLowerCase().includes(query)   // Ensure phone is a string
            );

            setFilteredData(filteredResults);
        }
    }, [searchValue, teamData]);
    console.log(teamData, 'this is the data for team')
    const columns = [
        {
            name: 'Sr. No',
            selector: (row, index) => index + 1,
            sortable: true,
        },
        {
            name: 'Name',
            selector: (row) =>
                `${row.first_name || ""} ${row.last_name || ""}`.trim() || "N/A",
            sortable: true,
        },
        {
            name: 'Email',
            selector: (row) => row.email || "N/A",
            sortable: true,
        },
        {
            name: 'Phone',
            selector: (row) => row.phone || "N/A",
            sortable: true,
        },
        {
            name: 'Role',
            selector: (row) => {
                const role = row.roles?.name || "N/A";
                return role.charAt(0).toUpperCase() + role.slice(1);
            },
            sortable: true,
        },

        {
            name: 'Status',
            selector: (row) => row.is_active ? "Active" : "Non-active",
            sortable: true,
            cell: (row) => (
                <span className={row.is_active ? "text-green-500 font-semibold" : "text-red-500 font-semibold"}>
                    {row.is_active ? "Active" : "Non-active"}
                </span>
            )
        },
        {
            name: 'Permissions',
            selector: (row) => row.permissions?.length || 0,
            sortable: false,
            width: '180px',
            cell: (row) => (
                <button
                    onClick={() => {
                        setSelectedPermissions(row.permissions || []);
                        setIsModalOpen(true);
                    }}
                    className="text-sm text-blue-600 underline hover:text-blue-800"
                >
                    View Permissions
                </button>
            )
        }

    ];
    if (loading) {
        return (
            <div className="flex fixed top-0 left-0 z-[999999] items-center justify-center h-screen max-auto w-full">
                <BeatLoader color="#4CAF50" size={15} />
            </div>
        );
    }
    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold mt-4">Team Members</span>
            </div>

            {error && <div className="text-red-500 font-semibold mb-4">{error}</div>}


            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredData.length > 0 ? filteredData : []} // Ensures headers stay even when no data
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    subHeader
                    subHeaderComponent={<SearchFilter setSearchValue={setSearchValue} searchValue={searchValue} />}
                    noDataComponent={
                        <div className="py-4 text-gray-600 font-semibold text-center">No matching team members found</div>
                    }
                    paginationRowsPerPageOptions={[10, 25, 50]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                    }}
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
                                fontSize: 14,
                                color: '#fff',
                                backgroundColor: 'green',
                            },
                        },
                    }}
                />

            </div>
            <PermissionsModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                permissions={selectedPermissions}
            />
        </div>
    );
};

export default TeamListing;
