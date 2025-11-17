const SearchFilter = ({setSearchValue,searchValue}) => {

    const handleInputChange = (event) => {
        setSearchValue(event.target.value);
    };

    return (
        <>
            <input
                type="search"
                name="search"
                id="search"
                className="table-data-search p-2 border rounded-md w-full sm:w-48 md:w-56 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Search..."
                value={searchValue}
                onChange={handleInputChange}
            />
        </>
    );
};

export default SearchFilter;


