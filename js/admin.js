// js/admin.js
let editingProductDocId = null;
let currentSearchQuery = '';
let currentSortType = 'id_asc';
let currentPetTypeFilter = 'all';

async function checkAdminAccess() {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
        document.getElementById('notAdminMsg').style.display = 'block';
        document.getElementById('adminContent').style.display = 'none';
        return false;
    }
    document.getElementById('notAdminMsg').style.display = 'none';
    document.getElementById('adminContent').style.display = 'block';
    return true;
}

function showAdminSection(section) {
    const sections = ['dashboardSection', 'productsSection', 'addProductSection', 'ordersSection', 'usersSection'];
    for (let i = 0; i < sections.length; i++) {
        const el = document.getElementById(sections[i]);
        if (el) el.style.display = 'none';
    }
    const navLinks = document.querySelectorAll('.admin-sidebar a');
    for (let i = 0; i < navLinks.length; i++) {
        navLinks[i].classList.remove('active');
    }
    
    if (section === 'dashboard') {
        const el = document.getElementById('dashboardSection');
        if (el) el.style.display = 'block';
        const nav = document.getElementById('navDashboard');
        if (nav) nav.classList.add('active');
        renderDashboard();
    } else if (section === 'products') {
        const el = document.getElementById('productsSection');
        if (el) el.style.display = 'block';
        const nav = document.getElementById('navProducts');
        if (nav) nav.classList.add('active');
        renderProductsTable();
    } else if (section === 'addProduct') {
        const el = document.getElementById('addProductSection');
        if (el) el.style.display = 'block';
        const nav = document.getElementById('navAddProduct');
        if (nav) nav.classList.add('active');
    } else if (section === 'orders') {
        const el = document.getElementById('ordersSection');
        if (el) el.style.display = 'block';
        const nav = document.getElementById('navOrders');
        if (nav) nav.classList.add('active');
        renderOrdersTable();
    } else if (section === 'users') {
        const el = document.getElementById('usersSection');
        if (el) el.style.display = 'block';
        const nav = document.getElementById('navUsers');
        if (nav) nav.classList.add('active');
        renderUsersTable();
    }
}

async function renderDashboard() {
    try {
        const products = await getProducts();
        const orders = await getAllOrdersFromDB();
        const users = await getUsersFromDB();
        let totalRevenue = 0;
        for (let i = 0; i < orders.length; i++) {
            totalRevenue += orders[i].total || 0;
        }
        const statsGrid = document.getElementById('statsGrid');
        if (statsGrid) {
            statsGrid.innerHTML = `
                <div class="stat-card"><h3>📦 Товаров</h3><div class="value">${products.length}</div></div>
                <div class="stat-card"><h3>💰 Выручка</h3><div class="value">${totalRevenue.toLocaleString()} ₽</div></div>
                <div class="stat-card"><h3>📋 Заказов</h3><div class="value">${orders.length}</div></div>
                <div class="stat-card"><h3>👥 Пользователей</h3><div class="value">${users.length}</div></div>
            `;
        }
    } catch(e) {
        console.error(e);
    }
}

async function renderProductsTable() {
    try {
        let products = await getProducts();
        
        if (currentPetTypeFilter !== 'all') {
            const filtered = [];
            for (let i = 0; i < products.length; i++) {
                if (products[i].petType === currentPetTypeFilter) {
                    filtered.push(products[i]);
                }
            }
            products = filtered;
        }
        
        if (currentSearchQuery) {
            const query = currentSearchQuery.toLowerCase();
            const searched = [];
            for (let i = 0; i < products.length; i++) {
                const p = products[i];
                if (p.name.toLowerCase().indexOf(query) !== -1 || (p.brand && p.brand.toLowerCase().indexOf(query) !== -1)) {
                    searched.push(p);
                }
            }
            products = searched;
        }
        
        if (currentSortType === 'id_asc') {
            products.sort(function(a, b) { return (a.productId || 0) - (b.productId || 0); });
        } else if (currentSortType === 'id_desc') {
            products.sort(function(a, b) { return (b.productId || 0) - (a.productId || 0); });
        } else if (currentSortType === 'name_asc') {
            products.sort(function(a, b) { return a.name.localeCompare(b.name); });
        } else if (currentSortType === 'name_desc') {
            products.sort(function(a, b) { return b.name.localeCompare(a.name); });
        } else if (currentSortType === 'price_asc') {
            products.sort(function(a, b) { return a.price - b.price; });
        } else if (currentSortType === 'price_desc') {
            products.sort(function(a, b) { return b.price - a.price; });
        } else if (currentSortType === 'stock_asc') {
            products.sort(function(a, b) { return a.stock - b.stock; });
        } else if (currentSortType === 'stock_desc') {
            products.sort(function(a, b) { return b.stock - a.stock; });
        }
        
        const container = document.getElementById('productsList');
        if (!container) return;
        
        if (products.length === 0) {
            container.innerHTML = '<p style="text-align:center;padding:2rem;">📦 Нет товаров. Добавьте первый товар.</p>';
            return;
        }
        
        let html = '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;">';
        html += '<thead><tr>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">ID</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Изображение</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Название</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Цена</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Остаток</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Тип</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Действия</th>';
        html += '</tr></thead><tbody>';
        
        for (let i = 0; i < products.length; i++) {
            const p = products[i];
            const docId = p.id;
            // Безопасное получение короткого ID
            let shortId = '';
            if (docId && typeof docId === 'string') {
                shortId = docId.length > 6 ? docId.slice(-6) : docId;
            } else if (p.productId) {
                shortId = String(p.productId);
            } else {
                shortId = String(i + 1);
            }
            
            const imgHtml = p.imageUrl ? '<img src="' + p.imageUrl + '" style="width:50px;height:50px;object-fit:cover;border-radius:8px;" onerror="this.src=\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%2394a3b8%22%3E%3Cpath d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15h-2v-2h2v2zm0-4h-2V7h2v6z%22/%3E%3C/svg%3E\')">' : '<span style="font-size:1.5rem;">🐾</span>';
            
            html += '<tr>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + shortId + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;text-align:center;">' + imgHtml + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;"><strong>' + escapeHtml(p.name) + '</strong><br><span style="font-size:0.7rem;color:#64748b;">' + escapeHtml(p.brand || '') + '</span></td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;color:#15803d;font-weight:bold;">' + p.price.toLocaleString() + ' ₽</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + p.stock + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + getPetTypeIcon(p.petType) + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">';
            html += '<button class="btn-edit" onclick="openEditModal(\'' + docId + '\')" style="background:#eab308;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;margin-right:5px;">✏️ Редактировать</button>';
            html += '<button class="btn-delete" onclick="deleteProductHandler(\'' + docId + '\')" style="background:#ef4444;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;">🗑️ Удалить</button>';
            html += '</td>';
            html += '</tr>';
        }
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
    } catch(e) {
        console.error('Ошибка загрузки товаров:', e);
        const container = document.getElementById('productsList');
        if (container) {
            container.innerHTML = '<p style="text-align:center;padding:2rem;color:#dc2626;">❌ Ошибка загрузки товаров: ' + e.message + '</p>';
        }
    }
}

function getPetTypeIcon(petType) {
    const icons = {
        'cat': '🐱 Кошка',
        'dog': '🐶 Собака',
        'rodent': '🐹 Грызун',
        'bird': '🐦 Птица',
        'fish': '🐟 Рыба'
    };
    return icons[petType] || petType;
}

function applyProductsFilters() {
    const searchInput = document.getElementById('searchProductsInput');
    const sortSelect = document.getElementById('sortProductsSelect');
    const petTypeSelect = document.getElementById('filterPetTypeSelect');
    
    if (searchInput) currentSearchQuery = searchInput.value;
    if (sortSelect) currentSortType = sortSelect.value;
    if (petTypeSelect) currentPetTypeFilter = petTypeSelect.value;
    
    renderProductsTable();
}

function resetProductsFilters() {
    const searchInput = document.getElementById('searchProductsInput');
    const sortSelect = document.getElementById('sortProductsSelect');
    const petTypeSelect = document.getElementById('filterPetTypeSelect');
    
    if (searchInput) searchInput.value = '';
    if (sortSelect) sortSelect.value = 'id_asc';
    if (petTypeSelect) petTypeSelect.value = 'all';
    
    currentSearchQuery = '';
    currentSortType = 'id_asc';
    currentPetTypeFilter = 'all';
    
    renderProductsTable();
}

function openEditModal(docId) {
    console.log('✏️ openEditModal вызвана с docId:', docId);
    if (!docId) {
        alert('Ошибка: ID товара не передан');
        return;
    }
    editingProductDocId = docId;
    loadProductToEdit(docId);
    document.getElementById('editProductModal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editProductModal').classList.remove('active');
    editingProductDocId = null;
}

async function loadProductToEdit(docId) {
    if (!docId) {
        alert('Ошибка: ID товара не передан');
        closeEditModal();
        return;
    }
    
    try {
        const doc = await db.collection('products').doc(String(docId)).get();
        
        if (!doc.exists) {
            alert('Товар не найден в базе данных.');
            closeEditModal();
            renderProductsTable();
            return;
        }
        
        const p = doc.data();
        
        document.getElementById('editProductName').value = p.name || '';
        document.getElementById('editProductPrice').value = p.price || 0;
        document.getElementById('editProductStock').value = p.stock || 0;
        document.getElementById('editProductPetType').value = p.petType || 'cat';
        document.getElementById('editProductBrand').value = p.brand || '';
        document.getElementById('editProductImage').value = p.imageUrl || '';
        document.getElementById('editProductDescription').value = p.description || '';
        document.getElementById('editProductIsPopular').value = p.isPopular ? 'true' : 'false';
        
        const preview = document.getElementById('editImagePreview');
        if (preview) {
            if (p.imageUrl) {
                preview.innerHTML = '<img src="' + p.imageUrl + '" style="width:100%;height:100%;object-fit:cover;" onerror="this.parentElement.innerHTML=\'<span>🖼️</span>\'">';
            } else {
                preview.innerHTML = '<span>🖼️</span>';
            }
        }
    } catch(e) {
        console.error('Ошибка загрузки товара:', e);
        alert('Ошибка загрузки товара: ' + e.message);
        closeEditModal();
    }
}

async function saveEditedProduct() {
    if (!editingProductDocId) {
        alert('Ошибка: ID товара не найден');
        return;
    }
    
    const name = document.getElementById('editProductName').value;
    const price = parseInt(document.getElementById('editProductPrice').value);
    const stock = parseInt(document.getElementById('editProductStock').value);
    const petType = document.getElementById('editProductPetType').value;
    const brand = document.getElementById('editProductBrand').value;
    const imageUrl = document.getElementById('editProductImage').value || null;
    const description = document.getElementById('editProductDescription').value;
    const isPopular = document.getElementById('editProductIsPopular').value === 'true';
    
    if (!name || !price) {
        alert('Заполните название и цену!');
        return;
    }
    
    try {
        await db.collection('products').doc(String(editingProductDocId)).update({
            name: name,
            price: price,
            stock: stock,
            petType: petType,
            brand: brand,
            imageUrl: imageUrl,
            description: description,
            isPopular: isPopular
        });
        
        closeEditModal();
        await renderProductsTable();
        await renderDashboard();
        alert('✅ Товар успешно обновлён!');
    } catch(e) {
        console.error('Ошибка сохранения:', e);
        alert('❌ Ошибка при сохранении: ' + e.message);
    }
}

async function addProduct() {
    try {
        const name = document.getElementById('productName').value;
        const price = parseInt(document.getElementById('productPrice').value);
        const stock = parseInt(document.getElementById('productStock').value);
        const petType = document.getElementById('productPetType').value;
        const brand = document.getElementById('productBrand').value;
        const imageUrl = document.getElementById('productImage').value || null;
        const description = document.getElementById('productDescription').value;
        const isPopular = document.getElementById('productIsPopular').value === 'true';
        
        if (!name || !price) {
            alert('Заполните название и цену!');
            return;
        }
        
        const allProducts = await getProducts();
        let maxId = 0;
        for (let i = 0; i < allProducts.length; i++) {
            const pid = allProducts[i].productId || 0;
            if (pid > maxId) maxId = pid;
        }
        const newProductId = maxId + 1;
        
        const newProduct = {
            productId: newProductId,
            name: name,
            price: price,
            oldPrice: null,
            stock: stock,
            petType: petType,
            brand: brand || '',
            imageUrl: imageUrl,
            description: description || '',
            isPopular: isPopular,
            isActive: true,
            rating: 0,
            reviewsCount: 0,
            createdAt: new Date().toISOString()
        };
        
        await db.collection('products').add(newProduct);
        alert('✅ Товар добавлен!');
        
        document.getElementById('productName').value = '';
        document.getElementById('productPrice').value = '';
        document.getElementById('productStock').value = '';
        document.getElementById('productBrand').value = '';
        document.getElementById('productImage').value = '';
        document.getElementById('productDescription').value = '';
        document.getElementById('imagePreview').innerHTML = '<span>🖼️</span>';
        
        await renderProductsTable();
        await renderDashboard();
        showAdminSection('products');
    } catch(e) {
        console.error('Ошибка добавления:', e);
        alert('❌ Ошибка при добавлении товара: ' + e.message);
    }
}

async function deleteProductHandler(docId) {
    console.log('🗑️ deleteProductHandler вызвана с docId:', docId);
    
    if (!docId) {
        alert('Ошибка: ID товара не найден');
        return;
    }
    
    if (!confirm('Вы уверены, что хотите удалить этот товар?')) {
        return;
    }
    
    try {
        const doc = await db.collection('products').doc(String(docId)).get();
        if (!doc.exists) {
            alert('Товар уже был удалён или не существует');
            renderProductsTable();
            return;
        }
        
        await db.collection('products').doc(String(docId)).delete();
        console.log('✅ Товар удалён, docId:', docId);
        
        await renderProductsTable();
        await renderDashboard();
        alert('✅ Товар успешно удалён!');
    } catch(e) {
        console.error('Ошибка при удалении:', e);
        alert('❌ Ошибка при удалении товара: ' + e.message);
    }
}

async function renderOrdersTable() {
    try {
        const orders = await getAllOrdersFromDB();
        const container = document.getElementById('ordersList');
        if (!container) return;
        
        if (orders.length === 0) {
            container.innerHTML = '<p style="text-align:center;padding:2rem;">Нет заказов</p>';
            return;
        }
        
        let html = '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;">';
        html += '<thead><tr>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">№</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Дата</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Клиент</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Сумма</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Статус</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Действия</th>';
        html += '</tr></thead><tbody>';
        
        for (let i = 0; i < orders.length; i++) {
            const o = orders[i];
            let shortId = String(o.id);
            if (shortId.length > 6) shortId = shortId.slice(-6);
            html += '<tr>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">#' + shortId + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + new Date(o.createdAt).toLocaleString() + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + escapeHtml(o.fullName) + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;color:#15803d;font-weight:bold;">' + o.total.toLocaleString() + ' ₽</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">';
            html += '<select onchange="updateOrderStatusHandler(\'' + o.id + '\', this.value)" style="padding:4px 8px;border-radius:20px;border:1px solid #cbd5e1;">';
            html += '<option value="new" ' + (o.status === 'new' ? 'selected' : '') + '>🆕 Новый</option>';
            html += '<option value="paid" ' + (o.status === 'paid' ? 'selected' : '') + '>💳 Оплачен</option>';
            html += '<option value="shipped" ' + (o.status === 'shipped' ? 'selected' : '') + '>🚚 Доставка</option>';
            html += '<option value="completed" ' + (o.status === 'completed' ? 'selected' : '') + '>✅ Выполнен</option>';
            html += '<option value="cancelled" ' + (o.status === 'cancelled' ? 'selected' : '') + '>❌ Отменён</option>';
            html += '</select>';
            html += '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;"><button class="btn-delete" onclick="deleteOrderHandler(\'' + o.id + '\')" style="background:#ef4444;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;">🗑️ Удалить</button></td>';
            html += '</tr>';
        }
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
    } catch(e) {
        console.error(e);
    }
}

async function updateOrderStatusHandler(id, status) {
    try {
        await updateOrderStatusInDB(id, status);
        renderOrdersTable();
        renderDashboard();
        alert('✅ Статус обновлён');
    } catch(e) {
        console.error(e);
        alert('❌ Ошибка');
    }
}

async function deleteOrderHandler(id) {
    if (confirm('Удалить заказ?')) {
        try {
            await deleteOrderFromDB(id);
            renderOrdersTable();
            renderDashboard();
            alert('✅ Заказ удалён');
        } catch(e) {
            console.error(e);
            alert('❌ Ошибка');
        }
    }
}

async function renderUsersTable() {
    try {
        const users = await getUsersFromDB();
        const container = document.getElementById('usersList');
        if (!container) return;
        
        let html = '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;">';
        html += '<thead><tr>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">ID</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Имя</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Email</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Телефон</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Роль</th>';
        html += '<th style="padding:12px;text-align:left;border-bottom:1px solid #e2e8f0;background:#f8fafc;">Действия</th>';
        html += '</tr></thead><tbody>';
        
        for (let i = 0; i < users.length; i++) {
            const u = users[i];
            let shortId = String(u.id);
            if (shortId.length > 6) shortId = shortId.slice(-6);
            html += '<tr>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + shortId + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + escapeHtml(u.name || '-') + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + escapeHtml(u.email) + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + escapeHtml(u.phone || '-') + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">' + (u.role === 'admin' ? '👑 Админ' : '👤 Пользователь') + '</td>';
            html += '<td style="padding:12px;border-bottom:1px solid #e2e8f0;">';
            if (u.role !== 'admin') {
                html += '<button class="btn-delete" onclick="deleteUserHandler(\'' + u.id + '\')" style="background:#ef4444;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;">🗑️ Удалить</button>';
            } else {
                html += '-';
            }
            html += '</td>';
            html += '</tr>';
        }
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
    } catch(e) {
        console.error(e);
    }
}

async function deleteUserHandler(id) {
    if (confirm('Удалить пользователя?')) {
        try {
            await deleteUserFromDB(id);
            renderUsersTable();
            renderDashboard();
            alert('✅ Пользователь удалён');
        } catch(e) {
            console.error(e);
            alert('❌ Ошибка');
        }
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Глобальные функции
window.showAdminSection = showAdminSection;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.saveEditedProduct = saveEditedProduct;
window.addProduct = addProduct;
window.deleteProductHandler = deleteProductHandler;
window.updateOrderStatusHandler = updateOrderStatusHandler;
window.deleteOrderHandler = deleteOrderHandler;
window.deleteUserHandler = deleteUserHandler;
window.applyProductsFilters = applyProductsFilters;
window.resetProductsFilters = resetProductsFilters;

// Предпросмотр изображений
document.addEventListener('DOMContentLoaded', function() {
    var productImage = document.getElementById('productImage');
    if (productImage) {
        productImage.addEventListener('input', function(e) {
            var preview = document.getElementById('imagePreview');
            if (preview) {
                var url = e.target.value;
                if (url) {
                    preview.innerHTML = '<img src="' + url + '" style="width:100%;height:100%;object-fit:cover;" onerror="this.parentElement.innerHTML=\'<span>🖼️</span>\'">';
                } else {
                    preview.innerHTML = '<span>🖼️</span>';
                }
            }
        });
    }
    
    var editProductImage = document.getElementById('editProductImage');
    if (editProductImage) {
        editProductImage.addEventListener('input', function(e) {
            var preview = document.getElementById('editImagePreview');
            if (preview) {
                var url = e.target.value;
                if (url) {
                    preview.innerHTML = '<img src="' + url + '" style="width:100%;height:100%;object-fit:cover;" onerror="this.parentElement.innerHTML=\'<span>🖼️</span>\'">';
                } else {
                    preview.innerHTML = '<span>🖼️</span>';
                }
            }
        });
    }
    
    var searchInput = document.getElementById('searchProductsInput');
    var sortSelect = document.getElementById('sortProductsSelect');
    var petTypeSelect = document.getElementById('filterPetTypeSelect');
    
    if (searchInput) {
        searchInput.addEventListener('input', applyProductsFilters);
    }
    if (sortSelect) {
        sortSelect.addEventListener('change', applyProductsFilters);
    }
    if (petTypeSelect) {
        petTypeSelect.addEventListener('change', applyProductsFilters);
    }
    
    if (window.location.pathname.indexOf('admin.html') !== -1) {
        checkAdminAccess().then(function(ok) {
            if (ok) {
                console.log('✅ Админ доступ разрешён');
                showAdminSection('dashboard');
            }
        });
    }
});