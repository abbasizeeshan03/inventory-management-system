document.addEventListener('DOMContentLoaded', () => {
    const itemForm = document.getElementById('itemForm');
    const itemIdInput = document.getElementById('itemId');
    const itemNameInput = document.getElementById('itemName');
    const itemSkuInput = document.getElementById('itemSku');
    const itemQuantityInput = document.getElementById('itemQuantity');
    const itemPriceInput = document.getElementById('itemPrice');
    
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const inventoryTableBody = document.getElementById('inventoryTableBody');
    const itemCountBadge = document.getElementById('itemCount');
    const alertContainer = document.getElementById('alertContainer');

    // Base API Endpoint URL
    const API_URL = '/api/items';

    // 1. READ: Fetch items and display them in the table view
    async function loadInventory() {
        try {
            const response = await fetch(API_URL);
            const items = await response.json();
            
            itemCountBadge.textContent = `${items.length} Item${items.length === 1 ? '' : 's'} Total`;
            
            if (items.length === 0) {
                inventoryTableBody.innerHTML = `
                    <tr>
                        <td colspan="5" class="text-center py-4 text-muted">No items in inventory. Add one on the left!</td>
                    </tr>`;
                return;
            }

            inventoryTableBody.innerHTML = items.map(item => `
                <tr>
                    <td><strong>${escapeHtml(item.name)}</strong></td>
                    <td><code class="text-dark">${escapeHtml(item.sku)}</code></td>
                    <td>
                        <span class="badge ${item.quantity <= 5 ? 'bg-danger' : 'bg-success'}">
                            ${item.quantity} units
                        </span>
                    </td>
                    <td>$${parseFloat(item.price).toFixed(2)}</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="setupEdit(${JSON.stringify(item).replace(/"/g, '&quot;')})">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteItem(${item.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            showAlert('danger', 'Failed to connect to server backend.');
        }
    }

    // 2. CREATE & UPDATE handler
    itemForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Trigger native client side Bootstrap validation states
        if (!itemForm.checkValidity()) {
            e.stopPropagation();
            itemForm.classList.add('was-validated');
            return;
        }

        const id = itemIdInput.value;
        const itemData = {
            name: itemNameInput.value.trim(),
            sku: itemSkuInput.value.trim(),
            quantity: parseInt(itemQuantityInput.value),
            price: parseFloat(itemPriceInput.value)
        };

        const isEditing = id !== '';
        const url = isEditing ? `${API_URL}/${id}` : API_URL;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Something went wrong.');
            }

            showAlert('success', isEditing ? 'Item updated successfully!' : 'Item added successfully!');
            resetForm();
            loadInventory();
        } catch (err) {
            showAlert('danger', err.message);
        }
    });

    // 3. Setup form for editing an item
    window.setupEdit = (item) => {
        formTitle.textContent = 'Edit Item Details';
        submitBtn.textContent = 'Update Item';
        submitBtn.className = 'btn btn-primary';
        cancelEditBtn.classList.remove('d-none');
        itemForm.classList.remove('was-validated');

        itemIdInput.value = item.id;
        itemNameInput.value = item.name;
        itemSkuInput.value = item.sku;
        itemQuantityInput.value = item.quantity;
        itemPriceInput.value = item.price;
    };

    // 4. DELETE Handler
    window.deleteItem = async (id) => {
        if (!confirm('Are you sure you want to delete this inventory item?')) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            const result = await response.json();

            if (!response.ok) throw new Error(result.error);

            showAlert('success', 'Item deleted successfully.');
            loadInventory();
            if (itemIdInput.value == id) resetForm();
        } catch (err) {
            showAlert('danger', err.message);
        }
    };

    // UI Helper: Cancel Editing Mode
    cancelEditBtn.addEventListener('click', resetForm);

    function resetForm() {
        formTitle.textContent = 'Add New Item';
        submitBtn.textContent = 'Save Item';
        submitBtn.className = 'btn btn-success';
        cancelEditBtn.classList.add('d-none');
        itemForm.classList.remove('was-validated');
        itemForm.reset();
        itemIdInput.value = '';
    }

    // UI Helper: Show alert banner messages
    function showAlert(type, message) {
        alertContainer.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>`;
    }

    // Security Helper: Protect against malicious text injection inputs
    function escapeHtml(str) {
        return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }

    // Initialize display list on first view launch
    loadInventory();
});