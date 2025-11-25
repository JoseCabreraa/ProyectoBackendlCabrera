const express = require('express');
const ProductManager = require('../managers/ProductManager');
const router = express.Router();
const pm = new ProductManager();

router.get('/', async (req, res) => {
  const products = await pm.getProducts();
  res.render('home', { products });
});

router.get('/realtimeproducts', async (req, res) => {
  res.render('realTimeProducts');
});

module.exports = router;
