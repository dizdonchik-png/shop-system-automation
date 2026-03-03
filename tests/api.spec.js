const { test, expect } = require('@playwright/test');
const { USER, ADMIN } = require('../test-data/credentials');

const { generateTestProduct, generateTestWarehouse  } = require('../test-data/productData');
const { apiLogin } = require('../test-data/helpers'); 

const API_URL = 'http://localhost:3000';

test.describe('API & Swagger Module', () => {

  test('TC#1: Verify Swagger UI documentation is accessible @TC1', async ({ request }) => {
    const response = await request.get(`${API_URL}/api-docs`);
    expect(response.status()).toBe(200);

    const responseBody = await response.text();
    expect(responseBody).toContain('Swagger UI');
  });

  test('TC#2: Authenticate user with valid credentials @TC2', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login`, {
      data: {
        email: USER.email,
        password: USER.password
      }
    });

    expect(response.status()).toBe(201);

    const responseBody = await response.json();
    
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('role', 'USER');
    expect(responseBody).toHaveProperty('email', USER.email);
  });

  test('TC#3: Attempt authentication with unregistered email @TC3', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login`, {
      data: {
        email: 'fake_user_123@test.com',
        password: 'wrongpassword'
      }
    });

    expect(response.status()).toBe(401); 
  });

  test('TC#4: Fetch all products from the catalog @TC4', async ({ request }) => {
    const response = await request.get(`${API_URL}/product`);
    
    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(Array.isArray(responseBody)).toBeTruthy();
    expect(responseBody.length).toBeGreaterThan(0);
  });

   test('TC#5: Admin can successfully create a new product @TC5', async ({ request }) => {
    await apiLogin(request, ADMIN);

    const baseProduct = generateTestProduct();
    const apiProductData = {
      name: baseProduct.name,
      description: baseProduct.description,
      price: Number(baseProduct.price), 
      category: 'ELECTRONICS',
      urlImage: baseProduct.urlImage
    };

    const createResponse = await request.post(`${API_URL}/product`, {
      data: apiProductData
    });

    expect(createResponse.status()).toBe(201);

    const createdProduct = await createResponse.json();
    
    expect(createdProduct).toHaveProperty('id');
    expect(createdProduct.name).toBe(apiProductData.name);
  });

  test('TC#6: Prevent product creation by unauthenticated users @TC6', async ({ request }) => {
    test.fail(true, 'Недокументированная уязвимость: создание товара доступно без авторизации');

    const baseProduct = generateTestProduct();
    const apiProductData = {
      ...baseProduct,
      price: Number(baseProduct.price),
      category: 'ELECTRONICS'
    };

    const createResponse = await request.post(`${API_URL}/product`, {
      data: apiProductData
    });

    expect(createResponse.status()).toBe(401);
  });

  test('TC#7: Validate order creation with empty payload @TC7', async ({ request }) => {
    await apiLogin(request, USER);

    const response = await request.post(`${API_URL}/order`, {
      data: { items: [] } 
    });

    expect(response.status()).toBe(404);
  });

  test('TC#8: Prevent unauthorized access to the orders list (BUG-005) @TC8', async ({ request }) => {
    test.fail(true, 'Известный баг BUG-005: доступ к заказам без авторизации');

    const response = await request.get(`${API_URL}/order`);

    expect(response.status()).toBe(401); 
  });

  test('TC#9: Admin can update order status @TC9', async ({ request }) => {
    const userData = await apiLogin(request, ADMIN);

    const getOrdersResponse = await request.get(`${API_URL}/order`);
    const orders = await getOrdersResponse.json();
    const orderId = orders[0].id;

    const response = await request.patch(`${API_URL}/order/${orderId}/status`, {
      data: { status: 'DELIVERED' }
    });

    expect(response.status()).toBe(200);
  });

  test('TC#10: Admin can delete a product (DELETE method) @TC10', async ({ request }) => {
    await apiLogin(request, ADMIN);

    const baseProduct = generateTestProduct();

    const createResponse = await request.post(`${API_URL}/product`, {
      data: { ...baseProduct, price: Number(baseProduct.price), category: 'ELECTRONICS' }
    });
    const createdProduct = await createResponse.json();
    const productId = createdProduct.id;

    const deleteResponse = await request.delete(`${API_URL}/product/${productId}`);
    
    expect(deleteResponse.status()).toBe(200);

    const getResponse = await request.get(`${API_URL}/product/${productId}`);
    expect(getResponse.status()).toBe(404);
  });

  test('TC#11: Admin can create and fetch a warehouse @TC11', async ({ request }) => {
    await apiLogin(request, ADMIN);

    const newWarehouseData = generateTestWarehouse();
    const apiWarehouseData = {
      title: newWarehouseData.name,
      address: newWarehouseData.address
    };

    const createResponse = await request.post(`${API_URL}/warehouse`, {
      data: apiWarehouseData
    });
    expect(createResponse.status()).toBe(201);
    
    const getResponse = await request.get(`${API_URL}/warehouse`);
    expect(getResponse.status()).toBe(200);
    const warehouses = await getResponse.json();

    const warehouseExists = warehouses.some(w => w.title  === apiWarehouseData.title);
    expect(warehouseExists).toBeTruthy();
  });

  test('TC#12: User can manage shopping cart (Bucket) @TC12', async ({ request }) => {
    const userData = await apiLogin(request, USER);
    
    const userId = userData.id;
    
    const productsResponse = await request.get(`${API_URL}/product`);
    const productsList = await productsResponse.json();
    const testProductId = productsList[0].id;

    const addResponse = await request.post(`${API_URL}/bucket/${userId}/addProduct`, {
      data: { productId: testProductId } 
    });
    expect(addResponse.status()).toBe(201);

    const removeResponse = await request.delete(`${API_URL}/bucket/${userId}/removeProduct`, {
      data: { productId: testProductId }
    });
    expect(removeResponse.status()).toBe(200);
  });

});