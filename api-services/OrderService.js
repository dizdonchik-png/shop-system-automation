const { API_URL } = require('../test-data/helpers');

class OrderService {
  constructor(request) {
    this.request = request;
  }
  async createEmptyOrder() {
    return await this.request.post(`${API_URL}/order`, { data: { items: [] } });
  }
  async getAllOrders() {
    return await this.request.get(`${API_URL}/order`);
  }
  async updateOrderStatus(orderId, status) {
    return await this.request.patch(`${API_URL}/order/${orderId}/status`, { data: { status } });
  }
}
module.exports = { OrderService };