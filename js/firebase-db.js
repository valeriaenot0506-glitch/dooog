// js/firebase-db.js

// ========== ПРОДУКТЫ ==========
async function getProducts() {
    try {
        const snapshot = await db.collection('products').get();
        const products = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            products.push({ 
                id: doc.id, 
                productId: data.productId || doc.id,
                ...data 
            });
        });
        products.sort((a, b) => (a.productId || 0) - (b.productId || 0));
        return products;
    } catch (error) {
        console.error('❌ Ошибка getProducts:', error);
        return [];
    }
}

async function getProductById(productId) {
    try {
        const snapshot = await db.collection('products').where('productId', '==', Number(productId)).get();
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            return { id: doc.id, productId: doc.data().productId, ...doc.data() };
        }
        const doc = await db.collection('products').doc(String(productId)).get();
        if (doc.exists) {
            return { id: doc.id, productId: doc.data().productId || doc.id, ...doc.data() };
        }
        return null;
    } catch (error) {
        console.error('❌ Ошибка getProductById:', error);
        return null;
    }
}

async function addProductToDB(product) {
    try {
        const docRef = await db.collection('products').add(product);
        console.log('✅ Товар добавлен, ID документа:', docRef.id);
        return { id: docRef.id, ...product };
    } catch (error) {
        console.error('❌ Ошибка addProductToDB:', error);
        throw error;
    }
}

async function updateProduct(productId, data) {
    try {
        await db.collection('products').doc(productId).update(data);
        console.log('✅ Товар обновлён:', productId);
    } catch (error) {
        console.error('❌ Ошибка updateProduct:', error);
        throw error;
    }
}

async function deleteProductFromDB(productId) {
    try {
        await db.collection('products').doc(productId).delete();
        console.log('✅ Товар удалён из БД:', productId);
    } catch (error) {
        console.error('❌ Ошибка deleteProductFromDB:', error);
        throw error;
    }
}

// ========== ОТЗЫВЫ ==========
async function getReviews(productId) {
    try {
        const snapshot = await db.collection('reviews').where('productId', '==', Number(productId)).orderBy('createdAt', 'desc').get();
        const reviews = [];
        snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
        return reviews;
    } catch (error) {
        console.error('❌ Ошибка getReviews:', error);
        return [];
    }
}

async function addReviewToDB(review) {
    try {
        const docRef = await db.collection('reviews').add({ ...review, createdAt: new Date().toISOString() });
        console.log('✅ Отзыв добавлен');
        return { id: docRef.id, ...review };
    } catch (error) {
        console.error('❌ Ошибка addReviewToDB:', error);
        throw error;
    }
}

async function deleteReviewFromDB(reviewId) {
    try {
        await db.collection('reviews').doc(reviewId).delete();
        console.log('✅ Отзыв удалён');
    } catch (error) {
        console.error('❌ Ошибка deleteReviewFromDB:', error);
        throw error;
    }
}

// ========== КОРЗИНА ==========
async function getCart(userId) {
    try {
        const doc = await db.collection('carts').doc(String(userId)).get();
        return doc.exists ? doc.data().items || [] : [];
    } catch (error) {
        console.error('❌ Ошибка getCart:', error);
        return [];
    }
}

async function saveCartToDB(userId, items) {
    try {
        await db.collection('carts').doc(String(userId)).set({ userId: String(userId), items, updatedAt: new Date().toISOString() });
        console.log('✅ Корзина сохранена, товаров:', items.length);
    } catch (error) {
        console.error('❌ Ошибка saveCartToDB:', error);
        throw error;
    }
}

// ========== ЗАКАЗЫ ==========
async function getOrders(userId) {
    try {
        const snapshot = await db.collection('orders').where('userId', '==', String(userId)).orderBy('createdAt', 'desc').get();
        const orders = [];
        snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
        return orders;
    } catch (error) {
        console.error('❌ Ошибка getOrders:', error);
        return [];
    }
}

async function getAllOrdersFromDB() {
    try {
        const snapshot = await db.collection('orders').orderBy('createdAt', 'desc').get();
        const orders = [];
        snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
        return orders;
    } catch (error) {
        console.error('❌ Ошибка getAllOrdersFromDB:', error);
        return [];
    }
}

async function createOrderInDB(orderData) {
    try {
        const docRef = await db.collection('orders').add({ ...orderData, createdAt: new Date().toISOString(), status: 'new' });
        console.log('✅ Заказ создан, ID:', docRef.id);
        return { id: docRef.id, ...orderData };
    } catch (error) {
        console.error('❌ Ошибка createOrderInDB:', error);
        throw error;
    }
}

async function updateOrderStatusInDB(orderId, status) {
    try {
        await db.collection('orders').doc(orderId).update({ status });
        console.log('✅ Статус заказа обновлён:', orderId, status);
    } catch (error) {
        console.error('❌ Ошибка updateOrderStatusInDB:', error);
        throw error;
    }
}

async function deleteOrderFromDB(orderId) {
    try {
        await db.collection('orders').doc(orderId).delete();
        console.log('✅ Заказ удалён из БД:', orderId);
    } catch (error) {
        console.error('❌ Ошибка deleteOrderFromDB:', error);
        throw error;
    }
}

// ========== ПОЛЬЗОВАТЕЛИ ==========
async function getUsersFromDB() {
    try {
        const snapshot = await db.collection('users').get();
        const users = [];
        snapshot.forEach(doc => users.push({ id: doc.id, ...doc.data() }));
        return users;
    } catch (error) {
        console.error('❌ Ошибка getUsersFromDB:', error);
        return [];
    }
}

async function getUserByIdFromDB(userId) {
    try {
        const doc = await db.collection('users').doc(userId).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    } catch (error) {
        console.error('❌ Ошибка getUserByIdFromDB:', error);
        return null;
    }
}

async function updateUserInDB(userId, data) {
    try {
        await db.collection('users').doc(userId).update(data);
        console.log('✅ Пользователь обновлён:', userId);
    } catch (error) {
        console.error('❌ Ошибка updateUserInDB:', error);
        throw error;
    }
}

async function deleteUserFromDB(userId) {
    try {
        await db.collection('users').doc(userId).delete();
        console.log('✅ Пользователь удалён из БД:', userId);
    } catch (error) {
        console.error('❌ Ошибка deleteUserFromDB:', error);
        throw error;
    }
}

// ========== СТАТИСТИКА ==========
async function getStatsFromDB() {
    try {
        const products = await getProducts();
        const orders = await getAllOrdersFromDB();
        const users = await getUsersFromDB();
        const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
        return {
            productsCount: products.length,
            ordersCount: orders.length,
            usersCount: users.length,
            totalRevenue: totalRevenue
        };
    } catch (error) {
        console.error('❌ Ошибка getStatsFromDB:', error);
        return { productsCount: 0, ordersCount: 0, usersCount: 0, totalRevenue: 0 };
    }
}

// ========== ЭКСПОРТ В ГЛОБАЛЬНУЮ ОБЛАСТЬ ==========
window.getProducts = getProducts;
window.getProductById = getProductById;
window.addProductToDB = addProductToDB;
window.updateProduct = updateProduct;
window.deleteProductFromDB = deleteProductFromDB;

window.getReviews = getReviews;
window.addReviewToDB = addReviewToDB;
window.deleteReviewFromDB = deleteReviewFromDB;

window.getCart = getCart;
window.saveCartToDB = saveCartToDB;

window.getOrders = getOrders;
window.getAllOrdersFromDB = getAllOrdersFromDB;
window.createOrderInDB = createOrderInDB;
window.updateOrderStatusInDB = updateOrderStatusInDB;
window.deleteOrderFromDB = deleteOrderFromDB;

window.getUsersFromDB = getUsersFromDB;
window.getUserByIdFromDB = getUserByIdFromDB;
window.updateUserInDB = updateUserInDB;
window.deleteUserFromDB = deleteUserFromDB;

window.getStatsFromDB = getStatsFromDB;

console.log('✅ firebase-db.js загружен, все функции экспортированы');