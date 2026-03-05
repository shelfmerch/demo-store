const express = require('express');
const router = express.Router();
const printifyController = require('../controllers/printifyController');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.get('/shops', printifyController.getShops);
router.get('/user', printifyController.getUserInfo);

router.get('/catalog/blueprints', printifyController.getCatalogBlueprints);
router.get('/catalog/blueprints/:blueprintId', printifyController.getBlueprint);
router.get('/catalog/providers/:blueprintId', printifyController.getPrintProviders);
router.get('/catalog/variants/:blueprintId/:providerId', printifyController.getVariants);

router.post('/uploads', printifyController.uploadArtwork);
router.post('/uploads/local', upload.single('file'), printifyController.uploadArtworkLocal);

router.post('/products', printifyController.createProduct);
router.get('/products', printifyController.getProducts);

router.post('/orders', printifyController.createOrder);
router.get('/orders', printifyController.getOrders);

router.post('/webhooks/install', printifyController.installWebhooks);

module.exports = router;
