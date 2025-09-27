document.addEventListener('DOMContentLoaded', () => {
    // --- MOCK DATA ---
    // This object simulates a real API response based on your datasets and UI mockup.
    // Later, you will replace this with a `fetch` call to your Node.js backend.
    const mockApiResponse = {
        pagination: {
            currentPage: 1,
            totalPages: 5,
            totalRecords: 48,
            limit: 10
        },
        data: [
            { transaction_id: "8691788", customer_id: "355480", name: "Michelle Harrington", transaction_date: "2023-09-18", product_category: "Clothing", amount: 324.08, order_status: "Shipped", source_file: "retail.csv" },
            { transaction_id: "2174773", customer_id: "411653", name: "Mark Williams", transaction_date: "2023-12-31", product_category: "Electronics", amount: 806.71, order_status: "Processing", source_file: "retail.csv" },
            { transaction_id: "TXN001", customer_id: "345682", name: "Kelsey Hill", transaction_date: "2024-10-08", product_category: "Entertainment", amount: 868.00, order_status: "Delivered", source_file: "upi.xlsx" },
            { transaction_id: "6679610", customer_id: "367716", name: "John Doe", transaction_date: "2023-04-26", product_category: "Books", amount: 1063.43, order_status: "Processing", source_file: "retail.csv" },
            { transaction_id: "7232460", customer_id: "496125", name: "Jane Smith", transaction_date: "2023-05-08", product_category: "Electronics", amount: 2466.85, order_status: "Shipped", source_file: "retail.csv" },
            { transaction_id: "TXN002", customer_id: "433825", name: "Emily Johnson", transaction_date: "2024-04-11", product_category: "Grocery", amount: 1011.00, order_status: "Delivered", source_file: "upi.xlsx" },
            { transaction_id: "5561211", customer_id: "438596", name: "Michael Brown", transaction_date: "2024-02-14", product_category: "Home Decor", amount: 2401.47, order_status: "Processing", source_file: "retail.csv" },
            { transaction_id: "8961631", customer_id: "388612", name: "Sarah Davis", transaction_date: "2023-09-06", product_category: "Home Decor", amount: 2659.98, order_status: "Pending", source_file: "retail.csv" },
            { transaction_id: "TXN003", customer_id: "356289", name: "David Wilson", transaction_date: "2024-04-02", product_category: "Grocery", amount: 477.00, order_status: "Failed", source_file: "upi.xlsx" },
            { transaction_id: "2844206", customer_id: "409032", name: "Laura Taylor", transaction_date: "2023-05-28", product_category: "Electronics", amount: 2384.72, order_status: "Pending", source_file: "retail.csv" },
            { transaction_id: "9862022", customer_id: "417680", name: "Robert Martinez", transaction_date: "2023-03-05", product_category: "Grocery", amount: 151.81, order_status: "Pending", source_file: "retail.csv" }
        ]
    };

    const state = {
        fullData: mockApiResponse.data,
        filteredData: mockApiResponse.data,
        currentPage: 1,
        recordsPerPage: 10,
    };
    
    // DOM Elements
    const tableBody = document.getElementById('results-table-body');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilter = document.getElementById('statusFilter');
    const noResultsDiv = document.getElementById('no-results');
    const prevPageBtn = document.getElementById('prev-page');
    const nextPageBtn = document.getElementById('next-page');
    const pageNumbersSpan = document.getElementById('page-numbers');
    const recordCountSpan = document.getElementById('record-count');


    function getStatusClass(status) {
        const lowerStatus = status.toLowerCase();
        switch (lowerStatus) {
            case 'shipped': return 'status-shipped';
            case 'processing': return 'status-processing';
            case 'pending': return 'status-pending';
            case 'cancelled': return 'status-cancelled';
            case 'failed': return 'status-failed';
            case 'delivered': return 'status-delivered';
            default: return 'bg-gray-100 text-gray-800';
        }
    }

    function renderTable() {
        tableBody.innerHTML = '';

        if (state.filteredData.length === 0) {
            noResultsDiv.style.display = 'block';
            tableBody.parentElement.style.display = 'none';
        } else {
            noResultsDiv.style.display = 'none';
            tableBody.parentElement.style.display = 'table';
        }

        const start = (state.currentPage - 1) * state.recordsPerPage;
        const end = start + state.recordsPerPage;
        const paginatedItems = state.filteredData.slice(start, end);

        paginatedItems.forEach(record => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${record.transaction_id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${record.customer_id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${record.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${record.transaction_date}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${record.product_category}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-semibold">$${record.amount.toFixed(2)}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <span class="status-badge ${getStatusClass(record.order_status)}">${record.order_status}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${record.source_file}</td>
            `;
            tableBody.appendChild(row);
        });

        updatePagination();
    }
    
    function applyFilters() {
        const searchTerm = searchInput.value.toLowerCase();
        const category = categoryFilter.value;
        const status = statusFilter.value;

        state.filteredData = state.fullData.filter(record => {
            const matchesSearch = searchTerm === '' ||
                record.customer_id.toLowerCase().includes(searchTerm) ||
                record.name.toLowerCase().includes(searchTerm);

            const matchesCategory = category === 'all' || record.product_category === category;
            const matchesStatus = status === 'all' || record.order_status === status;

            return matchesSearch && matchesCategory && matchesStatus;
        });

        state.currentPage = 1; // Reset to first page after filtering
        renderTable();
    }

    function populateFilters() {
        const categories = [...new Set(state.fullData.map(item => item.product_category))];
        const statuses = [...new Set(state.fullData.map(item => item.order_status))];

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });

        statuses.forEach(status => {
            const option = document.createElement('option');
            option.value = status;
            option.textContent = status;
            statusFilter.appendChild(option);
        });
    }

    function updatePagination() {
        const totalPages = Math.ceil(state.filteredData.length / state.recordsPerPage);
        
        pageNumbersSpan.textContent = `Page ${state.currentPage} of ${totalPages}`;
        
        prevPageBtn.disabled = state.currentPage === 1;
        nextPageBtn.disabled = state.currentPage === totalPages || totalPages === 0;
        
        const startRecord = state.filteredData.length > 0 ? (state.currentPage - 1) * state.recordsPerPage + 1 : 0;
        const endRecord = Math.min(startRecord + state.recordsPerPage - 1, state.filteredData.length);
        
        recordCountSpan.textContent = `Showing ${startRecord}-${endRecord} of ${state.filteredData.length} records`;
    }

    // Event Listeners
    searchInput.addEventListener('input', applyFilters);
    categoryFilter.addEventListener('change', applyFilters);
    statusFilter.addEventListener('change', applyFilters);

    prevPageBtn.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            renderTable();
        }
    });

    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(state.filteredData.length / state.recordsPerPage);
        if (state.currentPage < totalPages) {
            state.currentPage++;
            renderTable();
        }
    });

    // Initial Load
    populateFilters();
    renderTable();
});
