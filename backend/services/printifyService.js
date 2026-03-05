const axios = require('axios');

const shelfmerchApi = axios.create({
    baseURL: process.env.SHELFMERCH_API_URL || 'https://localhost:5000/api/v1',
});

// Request interceptor to add Auth header
shelfmerchApi.interceptors.request.use((config) => {
    if (!process.env.SHELFMERCH_API_TOKEN) {
        console.error('SHELFMERCH_API_TOKEN is not set in environment variables');
    }
    config.headers['Authorization'] = `Bearer ${process.env.SHELFMERCH_API_TOKEN}`;
    config.headers['Content-Type'] = 'application/json';
    return config;
}, (error) => {
    return Promise.reject(error);
});

const getShopId = () => process.env.SHELFMERCH_SHOP_ID;

const printifyService = {
    getShops: async () => {
        const response = await shelfmerchApi.get('/shops.json');
        return response.data;
    },

    getUserInfo: async () => {
        const response = await shelfmerchApi.get('/user.json');
        return response.data;
    },

    getCatalogBlueprints: async () => {
        const response = await shelfmerchApi.get('/catalog/blueprints.json');
        return response.data;
    },

    getProductBlueprint: async (blueprintId) => {
        const response = await shelfmerchApi.get(`/catalog/blueprints/${blueprintId}.json`);
        return response.data;
    },

    getPrintProviders: async (blueprintId) => {
        const response = await shelfmerchApi.get(`/catalog/blueprints/${blueprintId}/print_providers.json`);
        return response.data;
    },

    getVariants: async (blueprintId, providerId) => {
        const response = await shelfmerchApi.get(`/catalog/blueprints/${blueprintId}/print_providers/${providerId}/variants.json`);
        return response.data;
    },

    uploadArtwork: async (data) => {
        // data should be { file_name, url } or base64
        const response = await shelfmerchApi.post('/uploads/images.json', data);
        return response.data;
    },

    createProduct: async (productData) => {
        const shopId = getShopId();
        const response = await shelfmerchApi.post(`/shops/${shopId}/products.json`, productData);
        return response.data;
    },

    getProducts: async () => {
        const shopId = getShopId();
        const response = await shelfmerchApi.get(`/shops/${shopId}/products.json`);
        return response.data;
    },

    createOrder: async (orderData) => {
        const shopId = getShopId();
        const response = await shelfmerchApi.post(`/shops/${shopId}/orders.json`, orderData);
        return response.data;
    },

    getOrders: async () => {
        const shopId = getShopId();
        const response = await shelfmerchApi.get(`/shops/${shopId}/orders.json`);
        return response.data;
    },

    installWebhook: async (webhookData) => {
        const shopId = getShopId();
        const response = await shelfmerchApi.post(`/shops/${shopId}/webhooks.json`, webhookData);
        return response.data;
    },

    getWebhooks: async () => {
        const shopId = getShopId();
        const response = await shelfmerchApi.get(`/shops/${shopId}/webhooks.json`);
        return response.data;
    }
};

module.exports = printifyService;
