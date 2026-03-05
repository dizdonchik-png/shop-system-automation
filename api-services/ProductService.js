const { API_URL } = require('../test-data/helpers');

class ProductService {
  constructor(request) {
    this.request = request;
  }
  async getAllProducts() {
    return await this.request.get(`${API_URL}/product`);
  }
  async createProduct(productData) {
    return await this.request.post(`${API_URL}/product`, { data: productData });
  }
  async getProductById(productId) {
    return await this.request.get(`${API_URL}/product/${productId}`);
  }
  async deleteProduct(productId) {
    return await this.request.delete(`${API_URL}/product/${productId}`);
  }
}
module.exports = { ProductService };