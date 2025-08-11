document.addEventListener('DOMContentLoaded', function() {
    initializeNavbar();

    // Check if we are on the order page by looking for a unique element
    const menuContainer = document.getElementById('menu-items-container');
    if (menuContainer) {
        initializeOrderPage();
    }
});

function initializeNavbar() {
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");

    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("active");
    });
}

function initializeOrderPage() {
    const menu = [
        { id: 1, name: 'Espresso', price: 2.50, image: 'https://images.unsplash.com/photo-1610890713913-5f3a0c2421f8?q=80&w=400&auto=format&fit=crop' },
        { id: 2, name: 'Americano', price: 3.00, image: 'https://images.unsplash.com/photo-1557095923-578505152c47?q=80&w=400&auto=format&fit=crop' },
        { id: 3, name: 'Cappuccino', price: 3.50, image: 'https://images.unsplash.com/photo-1572442388796-11668a6ce357?q=80&w=400&auto=format&fit=crop' },
        { id: 4, name: 'Latte', price: 4.00, image: 'https://images.unsplash.com/photo-1541167760496-162885647544?q=80&w=400&auto=format&fit=crop' },
        { id: 5, name: 'Iced Latte', price: 4.50, image: 'https://images.unsplash.com/photo-1563805935343-f6b6a2b0a1a0?q=80&w=400&auto=format&fit=crop' },
        { id: 6, name: 'Cold Brew', price: 4.00, image: 'https://images.unsplash.com/photo-1626082620429-f3838a1e398a?q=80&w=400&auto=format&fit=crop' },
        { id: 7, name: 'Iced Mocha', price: 5.00, image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=400&auto=format&fit=crop' },
        { id: 8, name: 'Croissant', price: 2.75, image: 'https://images.unsplash.com/photo-1621939514649-280e25e9343a?q=80&w=400&auto=format&fit=crop' },
        { id: 9, name: 'Muffin', price: 2.50, image: 'https://images.unsplash.com/photo-1607958996333-18a2437a7c93?q=80&w=400&auto=format&fit=crop' },
        { id: 10, name: 'Cinnamon Roll', price: 3.50, image: 'https://images.unsplash.com/photo-1608338439118-a156a8239031?q=80&w=400&auto=format&fit=crop' },
    ];

    let currentOrder = [];
    const TAX_RATE = 0.10;

    const menuContainer = document.getElementById('menu-items-container');
    const billItemsContainer = document.getElementById('bill-items');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    const placeOrderBtn = document.getElementById('place-order-btn');
    const clearOrderBtn = document.getElementById('clear-order-btn');
    const modal = document.getElementById('confirmation-modal');
    const modalMessage = document.getElementById('modal-message');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');

    let onConfirmAction = null;

    // 1. Populate Menu Items
    function populateMenu() {
        menu.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'order-menu-item';
            itemDiv.innerHTML = `
                <div class="item-details">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                    <div>
                        <h4>${item.name}</h4>
                        <p class="price">$${item.price.toFixed(2)}</p>
                    </div>
                </div>
                <button class="btn add-to-order" data-id="${item.id}">Add</button>
            `;
            menuContainer.appendChild(itemDiv);
        });
    }

    // 2. Update Bill Display
    function updateBill() {
        billItemsContainer.innerHTML = ''; // Clear current bill

        if (currentOrder.length === 0) {
            billItemsContainer.innerHTML = '<p>Your order is empty.</p>';
            subtotalEl.textContent = '$0.00';
            taxEl.textContent = '$0.00';
            totalEl.textContent = '$0.00';
            return;
        }

        let subtotal = 0;
        currentOrder.forEach(orderItem => {
            const billItemDiv = document.createElement('div');
            billItemDiv.className = 'bill-item';
            billItemDiv.innerHTML = `
                <div>
                    <span>${orderItem.name}</span>
                </div>
                <div>
                    <span>$${orderItem.price.toFixed(2)}</span>
                    <button class="remove-from-bill" data-order-id="${orderItem.orderId}">X</button>
                </div>
            `;
            billItemsContainer.appendChild(billItemDiv);
            subtotal += orderItem.price;
        });

        const tax = subtotal * TAX_RATE;
        const total = subtotal + tax;

        subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        taxEl.textContent = `$${tax.toFixed(2)}`;
        totalEl.textContent = `$${total.toFixed(2)}`;
    }

    // 3. Modal Logic
    function showModal(message, onConfirm) {
        modalMessage.textContent = message;
        onConfirmAction = onConfirm;
        modal.classList.add('active');
    }

    function hideModal() {
        modal.classList.remove('active');
        onConfirmAction = null;
    }

    modalConfirmBtn.addEventListener('click', () => {
        if (onConfirmAction) onConfirmAction();
        hideModal();
    });
    modalCancelBtn.addEventListener('click', hideModal);

    // 4. Event Listeners
    menuContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-order')) {
            const itemId = parseInt(e.target.getAttribute('data-id'));
            const selectedItem = menu.find(item => item.id === itemId);
            if (selectedItem) {
                // Add a unique ID to each item in the order for easy removal
                const orderItem = { ...selectedItem, orderId: Date.now() + Math.random() };
                currentOrder.push(orderItem);
                updateBill();
            }
        }
    });

    billItemsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-from-bill')) {
            const orderIdToRemove = parseFloat(e.target.getAttribute('data-order-id'));
            // Find the index of the item to remove
            const itemIndex = currentOrder.findIndex(item => item.orderId === orderIdToRemove);
            if (itemIndex > -1) {
                currentOrder.splice(itemIndex, 1); // Remove the item
                updateBill();
            }
        }
    })

    clearOrderBtn.addEventListener('click', () => {
        if (currentOrder.length > 0) {
            showModal('Are you sure you want to clear the entire order?', () => {
                currentOrder = [];
                updateBill();
            });
        }
    });

    placeOrderBtn.addEventListener('click', () => {
        if (currentOrder.length > 0) {
            showModal(`Confirm order for ${totalEl.textContent}?`, () => {
                alert('Order placed successfully! Thank you!');
                currentOrder = [];
                updateBill();
            });
        } else {
            alert('Your order is empty. Please add items to your bill.');
        }
    });

    // Initial setup
    populateMenu();
    updateBill();
}