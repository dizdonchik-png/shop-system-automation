const { API_URL } = require('../test-data/helpers');

class WarehouseService {
  constructor(request) {
    this.request = request;
  }
  async createWarehouse(warehouseData) {
    return await this.request.post(`${API_URL}/warehouse`, { data: warehouseData });
  }
  async getAllWarehouses() {
    return await this.request.get(`${API_URL}/warehouse`);
  }
}
module.exports = { WarehouseService };