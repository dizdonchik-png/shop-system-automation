const { expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const API_URL = 'http://localhost:3000';

async function loginAs(page, credentials) {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(credentials.email, credentials.password);
  await loginPage.verifySuccessfulLogin();
}

async function apiLogin(request, credentials) {
  const response = await request.post(`${API_URL}/auth/login`, {
    data: { email: credentials.email, password: credentials.password }
  });
  expect(response.status()).toBe(201); 
  return await response.json(); 
}

module.exports = { loginAs, apiLogin, API_URL };