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
                className="table-data-search p-2 border rounded-md w-48 focus:outline-none focus:ring focus:border-blue-300"
                placeholder="Search"
                value={searchValue}
                onChange={handleInputChange}
            />
        </>
    );
};

export default SearchFilter;


