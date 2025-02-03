const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();

    // Helper function to get ordinal suffix
    const getOrdinalSuffix = (n) => {
        if (n > 3 && n < 21) return 'th'; // Handles 11th, 12th, 13th
        switch (n % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    };

    return `${month} ${day}${getOrdinalSuffix(day)} ${year}`;
};
export default formatDate;