const fs = require('fs').promises;
const path = require('path');

class CartManager {
  constructor(filename = 'carts.json') {
    this.path = path.resolve(__dirname, '..', 'data', filename);
  }

  async #readFile() {
    try {
      const data = await fs.readFile(this.path, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      if (err.code === 'ENOENT') {
        await this.#writeFile([]);
        return [];
      }
      throw err;
    }
  }

  async #writeFile(data) {
    await fs.mkdir(path.dirname(this.path), { recursive: true });
    return fs.writeFile(this.path, JSON.stringify(data, null, 2), 'utf-8');
  }

  #generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  async createCart() {
    const carts = await this.#readFile();
    const newCart = { id: this.#generateId(), products: [] };
    carts.push(newCart);
    await this.#writeFile(carts);
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.#readFile();
    return carts.find(c => String(c.id) === String(id)) || null;
  }

  async addProductToCart(cartId, productId, quantity = 1) {
    const carts = await this.#readFile();
    const idx = carts.findIndex(c => String(c.id) === String(cartId));
    if (idx === -1) return null;

    const cart = carts[idx];
    const prodIdx = cart.products.findIndex(p => String(p.product) === String(productId));

    if (prodIdx === -1) {
      cart.products.push({ product: String(productId), quantity: Number(quantity) });
    } else {
      cart.products[prodIdx].quantity = Number(cart.products[prodIdx].quantity) + Number(quantity);
    }

    carts[idx] = cart;
    await this.#writeFile(carts);
    return cart;
  }
}

module.exports = CartManager;
