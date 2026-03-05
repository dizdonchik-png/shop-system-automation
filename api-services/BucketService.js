const { API_URL } = require('../test-data/helpers');

class BucketService {
  constructor(request) {
    this.request = request;
  }
  async addProduct(userId, productId) {
    return await this.request.post(`${API_URL}/bucket/${userId}/addProduct`, { data: { productId } });
  }
  async removeProduct(userId, productId) {
    return await this.request.delete(`${API_URL}/bucket/${userId}/removeProduct`, { data: { productId } });
  }
}
module.exports = { BucketService };