const fs = require('fs').promises;
const path = require('path');

class ProductManager {
  constructor(filename = 'products.json') {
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

  async getProducts() {
    return await this.#readFile();
  }

  async getProductById(id) {
    const products = await this.#readFile();
    return products.find(p => String(p.id) === String(id)) || null;
  }

  async addProduct(productData) {
    const products = await this.#readFile();
    const required = ['title','description','code','price','status','stock','category','thumbnails'];
    for (const r of required) {
      if (!(r in productData)) throw new Error(`Falta el campo obligatorio: ${r}`);
    }

    const newProduct = {
      id: this.#generateId(),
      title: productData.title,
      description: productData.description,
      code: productData.code,
      price: Number(productData.price),
      status: Boolean(productData.status),
      stock: Number(productData.stock),
      category: productData.category,
      thumbnails: Array.isArray(productData.thumbnails) ? productData.thumbnails : []
    };

    products.push(newProduct);
    await this.#writeFile(products);
    return newProduct;
  }

  async updateProduct(id, updateData) {
    const products = await this.#readFile();
    const idx = products.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return null;

    delete updateData.id;

    const productoActual = products[idx];
    const updated = { ...productoActual, ...updateData };

    if ('price' in updateData) updated.price = Number(updateData.price);
    if ('stock' in updateData) updated.stock = Number(updateData.stock);
    if ('status' in updateData) updated.status = Boolean(updateData.status);
    if ('thumbnails' in updateData) updated.thumbnails = Array.isArray(updateData.thumbnails) ? updateData.thumbnails : productoActual.thumbnails;

    products[idx] = updated;
    await this.#writeFile(products);
    return updated;
  }

  async deleteProduct(id) {
    const products = await this.#readFile();
    const idx = products.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return false;
    products.splice(idx, 1);
    await this.#writeFile(products);
    return true;
  }
}

module.exports = ProductManager;
