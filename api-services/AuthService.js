const { API_URL } = require('../test-data/helpers');

class AuthService {
  constructor(request) {
    this.request = request;
  }
  async getDocs() {
    return await this.request.get(`${API_URL}/api-docs`);
  }
  async login(credentials) {
    return await this.request.post(`${API_URL}/auth/login`, {
      data: credentials
    });
  }
}
module.exports = { AuthService };