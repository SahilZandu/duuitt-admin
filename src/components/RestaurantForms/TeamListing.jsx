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
    const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
    const [isTablet, setIsTablet] = useState(window.innerWidth < 768);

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

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 640);
            setIsTablet(window.innerWidth < 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    const columns = [
        {
            name: 'Sr. No',
            selector: (row, index) => index + 1,
            sortable: true,
            omit: isMobile || isTablet,
            width: '70px',
            cell: (row, index) => (
                <span className="text-xs sm:text-sm">{index + 1}</span>
            )
        },
        {
            name: 'Name',
            selector: (row) =>
                `${row.first_name || ""} ${row.last_name || ""}`.trim() || "N/A",
            sortable: true,
            grow: isMobile ? 2 : 1,
            wrap: true,
            cell: (row) => (
                <div className="py-1">
                    <span className="text-xs sm:text-sm md:text-base font-medium block break-words">
                        {`${row.first_name || ""} ${row.last_name || ""}`.trim() || "N/A"}
                    </span>
                    {isMobile && (
                        <span className="text-[10px] sm:text-xs text-gray-500 block mt-0.5">
                            {row.roles?.name ? row.roles.name.charAt(0).toUpperCase() + row.roles.name.slice(1) : ""}
                        </span>
                    )}
                </div>
            )
        },
        {
            name: 'Email',
            selector: (row) => row.email || "N/A",
            sortable: true,
            omit: isMobile || isTablet,
            minWidth: '180px',
            wrap: true,
            cell: (row) => (
                <span className="text-[10px] sm:text-xs md:text-sm break-all">
                    {row.email || "N/A"}
                </span>
            )
        },
        {
            name: 'Phone',
            selector: (row) => row.phone || "N/A",
            sortable: true,
            omit: isMobile,
            width: isTablet ? '110px' : '130px',
            cell: (row) => (
                <span className="text-[10px] sm:text-xs md:text-sm">
                    {row.phone || "N/A"}
                </span>
            )
        },
        {
            name: 'Role',
            selector: (row) => {
                const role = row.roles?.name || "N/A";
                return role.charAt(0).toUpperCase() + role.slice(1);
            },
            sortable: true,
            omit: isMobile,
            width: isTablet ? '90px' : '120px',
            cell: (row) => {
                const role = row.roles?.name || "N/A";
                const displayRole = role.charAt(0).toUpperCase() + role.slice(1);
                return (
                    <span className="text-[10px] sm:text-xs md:text-sm font-medium">
                        {displayRole}
                    </span>
                );
            }
        },

        {
            name: 'Status',
            selector: (row) => row.is_active ? "Active" : "Non-active",
            sortable: true,
            width: isMobile ? '85px' : isTablet ? '95px' : '110px',
            cell: (row) => (
                <span className={`text-[10px] sm:text-xs font-semibold ${row.is_active ? "text-green-500" : "text-red-500"}`}>
                    {row.is_active ? "Active" : "Inactive"}
                </span>
            )
        },
        {
            name: isMobile ? '' : 'Permissions',
            selector: (row) => row.permissions?.length || 0,
            sortable: false,
            right: true,
            width: isMobile ? '70px' : isTablet ? '100px' : '140px',
            cell: (row) => (
                <button
                    onClick={() => {
                        setSelectedPermissions(row.permissions || []);
                        setIsModalOpen(true);
                    }}
                    className="text-[10px] sm:text-xs text-blue-600 hover:text-blue-800 py-1 px-1 sm:px-2 md:px-3 underline font-medium whitespace-nowrap"
                >
                    {isMobile ? 'View' : 'Permissions'}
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
        <div className="page p-3 sm:p-4 md:p-6">
            <div className="page-header mb-3 sm:mb-4 md:mb-6 flex flex-wrap justify-between items-center gap-2 sm:gap-4">
                <span className="text-lg sm:text-xl md:text-2xl font-semibold">Team Members</span>
            </div>

            {error && <div className="text-xs sm:text-sm md:text-base text-red-500 font-semibold mb-3 sm:mb-4 p-2 sm:p-3 bg-red-50 rounded">{error}</div>}


            <div className="bg-white shadow-sm sm:shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredData.length > 0 ? filteredData : []} // Ensures headers stay even when no data
                    pagination
                    paginationPerPage={isMobile ? 10 : 25}
                    highlightOnHover
                    dense={isMobile}
                    responsive
                    subHeader
                    subHeaderComponent={
                        <div className="p-2 sm:p-3 md:p-4">
                            <SearchFilter setSearchValue={setSearchValue} searchValue={searchValue} />
                        </div>
                    }
                    noDataComponent={
                        <div className="py-6 sm:py-8 md:py-10 px-4 text-xs sm:text-sm md:text-base text-gray-600 font-medium text-center">No matching team members found</div>
                    }
                    paginationRowsPerPageOptions={isMobile ? [10, 25] : [10, 25, 50]}
                    paginationComponentOptions={{
                        rowsPerPageText: isMobile ? 'Rows:' : 'Rows per page:',
                        rangeSeparatorText: 'of',
                        noRowsPerPage: isMobile,
                    }}
                    customStyles={{
                        table: {
                            style: {
                                minWidth: isMobile ? '100%' : 'auto',
                            },
                        },
                        tableWrapper: {
                            style: {
                                display: 'block',
                                overflowX: 'auto',
                            },
                        },
                        rows: {
                            style: {
                                borderBottom: '1px solid #e5e7eb',
                                fontSize: isMobile ? '11px' : isTablet ? '12px' : '14px',
                                minHeight: isMobile ? '50px' : isTablet ? '52px' : '56px',
                            },
                        },
                        headRow: {
                            style: {
                                fontWeight: 600,
                                fontSize: isMobile ? '11px' : isTablet ? '12px' : '14px',
                                color: '#fff',
                                backgroundColor: 'green',
                                minHeight: isMobile ? '40px' : isTablet ? '44px' : '48px',
                                borderBottom: '2px solid #166534',
                            },
                        },
                        headCells: {
                            style: {
                                paddingLeft: isMobile ? '6px' : isTablet ? '10px' : '16px',
                                paddingRight: isMobile ? '6px' : isTablet ? '10px' : '16px',
                                paddingTop: isMobile ? '8px' : '12px',
                                paddingBottom: isMobile ? '8px' : '12px',
                            },
                        },
                        cells: {
                            style: {
                                paddingLeft: isMobile ? '6px' : isTablet ? '10px' : '16px',
                                paddingRight: isMobile ? '6px' : isTablet ? '10px' : '16px',
                                paddingTop: isMobile ? '8px' : '12px',
                                paddingBottom: isMobile ? '8px' : '12px',
                            },
                        },
                        pagination: {
                            style: {
                                fontSize: isMobile ? '11px' : isTablet ? '12px' : '13px',
                                minHeight: isMobile ? '48px' : isTablet ? '52px' : '56px',
                                padding: isMobile ? '8px' : isTablet ? '10px' : '12px',
                            },
                        },
                        subHeader: {
                            style: {
                                padding: '0',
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
