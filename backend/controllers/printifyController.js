const printifyService = require('../services/printifyService');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Upload = require('../models/Upload');
const Blueprint = require('../models/Blueprint');

exports.getShops = async (req, res, next) => {
    try {
        const data = await printifyService.getShops();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

exports.getUserInfo = async (req, res, next) => {
    try {
        const data = await printifyService.getUserInfo();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

exports.getCatalogBlueprints = async (req, res, next) => {
    try {
        // Check DB first
        const cached = await Blueprint.find().limit(50); // Get cached
        if (cached && cached.length > 0) {
            return res.json(cached);
        }

        // Fetch from Printify
        const data = await printifyService.getCatalogBlueprints();

        // Cache to DB
        const toInsert = data.map(bp => ({
            blueprintId: bp.id,
            name: bp.name,
            description: bp.description,
            category_id: bp.category_id,
            base_price: bp.base_price,
            images: bp.images
        }));

        await Blueprint.insertMany(toInsert, { ordered: false }).catch(err => console.log('Some blueprints already exist'));

        res.json(data);
    } catch (err) {
        next(err);
    }
};

exports.getBlueprint = async (req, res, next) => {
    try {
        const { blueprintId } = req.params;
        const data = await printifyService.getProductBlueprint(blueprintId);
        res.json(data);
    } catch (err) {
        next(err);
    }
};

// Returns print providers for a given blueprint
exports.getPrintProviders = async (req, res, next) => {
    try {
        const { blueprintId } = req.params;
        if (!blueprintId) {
            return res.status(400).json({ error: 'blueprintId is required' });
        }
        const data = await printifyService.getPrintProviders(blueprintId);
        res.json(data);
    } catch (err) {
        next(err);
    }
};

exports.getVariants = async (req, res, next) => {
    try {
        const { blueprintId, providerId } = req.params;
        const data = await printifyService.getVariants(blueprintId, providerId);

        // Enrich the data by pulling baseImageUrls down to the variant level
        // so the frontend doesn't need to guess where the clean mockup images are.
        if (data && data.variants && data.print_areas) {
            data.variants = data.variants.map(variant => {
                // Find print areas relevant to this variant
                const validAreas = data.print_areas.filter(pa => pa.variant_ids.includes(variant.id));
                let baseImageUrls = {};

                validAreas.forEach(pa => {
                    pa.placeholders.forEach(pl => {
                        // Printify's variant images for placeholders usually exist in pl.images
                        if (pl.images && pl.images.length > 0) {
                            baseImageUrls[pl.position] = pl.images[0].src;
                        }
                    });
                });

                return {
                    ...variant,
                    baseImageUrls
                };
            });
        }
        res.json(data);
    } catch (err) {
        next(err);
    }
};

exports.uploadArtwork = async (req, res, next) => {
    try {
        const { url, file_name } = req.body;
        if (!url || !file_name) {
            return res.status(400).json({ error: 'url and file_name are required' });
        }

        // 1. Upload to Printify
        const printifyUpload = await printifyService.uploadArtwork({ url, file_name });

        // 2. Save to DB
        const uploadRecord = await Upload.create({
            uploadId: printifyUpload.id,
            fileName: printifyUpload.file_name,
            url: url
        });

        res.json({ printifyUpload, dbRecord: uploadRecord });
    } catch (err) {
        next(err);
    }
};

exports.uploadArtworkLocal = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const file_name = req.file.originalname;
        const contents = req.file.buffer.toString('base64');

        const printifyUpload = await printifyService.uploadArtwork({
            file_name,
            contents
        });

        // Save to DB
        const uploadRecord = await Upload.create({
            uploadId: printifyUpload.id,
            fileName: printifyUpload.file_name,
            url: printifyUpload.url || 'base64'
        });

        res.json({ printifyUpload, dbRecord: uploadRecord });
    } catch (err) {
        console.error("Printify Upload Error:", err.response?.data || err.message);
        res.status(500).json({ error: 'Failed to upload artwork to Printify' });
    }
};

exports.createProduct = async (req, res, next) => {
    try {
        const productData = req.body;

        // 1. Create product in Printify
        const printifyProduct = await printifyService.createProduct(productData);

        // 2. Save product info to local DB
        const productRecord = await Product.create({
            printifyProductId: printifyProduct.id,
            blueprintId: printifyProduct.blueprint_id,
            providerId: printifyProduct.print_provider_id,
            title: printifyProduct.title,
            description: printifyProduct.description,
            variants: printifyProduct.variants,
            images: printifyProduct.images.map(img => img.src)
        });

        res.json({ printifyProduct, dbRecord: productRecord });
    } catch (err) {
        next(err);
    }
};

exports.getProducts = async (req, res, next) => {
    try {
        // Optionally fetch from DB or from Printify
        // To be a full demo, we should get sync from Printify, or just fetch from DB
        // For demo purposes, let's fetch local DB products which have the valid Printify IDs
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        next(err);
    }
};

exports.createOrder = async (req, res, next) => {
    try {
        const orderData = req.body;
        // Expected orderData matches Printify format

        // 1. Send Order to Printify
        const printifyOrder = await printifyService.createOrder(orderData);

        // 2. Save Order in DB
        const orderRecord = await Order.create({
            printifyOrderId: printifyOrder.id,
            customerInfo: orderData.address_to,
            items: orderData.line_items.map(item => ({
                productId: item.product_id,
                variantId: item.variant_id,
                quantity: item.quantity
            })),
            status: printifyOrder.status || 'created'
        });

        res.json({ printifyOrder, dbRecord: orderRecord });
    } catch (err) {
        next(err);
    }
};

exports.getOrders = async (req, res, next) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        next(err);
    }
};

exports.installWebhooks = async (req, res, next) => {
    try {
        const events = [
            'order:created',
            'order:updated',
            'order:sent-to-production',
            'order:shipment:created',
            'order:shipment:delivered',
            'order:canceled'
        ];

        // In production, your webhook URL must be public (e.g., ngrok)
        const baseUrl = req.body.url;

        if (!baseUrl) {
            return res.status(400).json({ error: 'Webhook URL required (e.g. your ngrok url)' });
        }

        const installed = [];
        for (const event of events) {
            const resp = await printifyService.installWebhook({
                url: `${baseUrl}/api/webhooks/printify`,
                event: event
            });
            installed.push(resp);
        }
        res.json({ success: true, installed });
    } catch (err) {
        next(err);
    }
};
