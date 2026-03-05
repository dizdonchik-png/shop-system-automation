const { test, expect } = require('@playwright/test');
const { USER, ADMIN } = require('../test-data/credentials');

const { generateTestProduct, generateTestWarehouse  } = require('../test-data/productData');
const { apiLogin } = require('../test-data/helpers'); 

const { AuthService } = require('../api-services/AuthService');
const { ProductService } = require('../api-services/ProductService');
const { OrderService } = require('../api-services/OrderService');
const { WarehouseService } = require('../api-services/WarehouseService');
const { BucketService } = require('../api-services/BucketService');

test.describe('API & Swagger Module', () => {

  test('TC#1: Verify Swagger UI documentation is accessible @TC1', async ({ request }) => {
    const authService = new AuthService(request);

    const response = await authService.getDocs();
    expect(response.status()).toBe(200);

    const responseBody = await response.text();
    expect(responseBody).toContain('Swagger UI');
  });

  test('TC#2: Authenticate user with valid credentials @TC2', async ({ request }) => {
    const responseBody = await apiLogin(request, USER);
    
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('role', 'USER');
    expect(responseBody).toHaveProperty('email', USER.email);
  });

  test('TC#3: Attempt authentication with unregistered email @TC3', async ({ request }) => {
    const authService = new AuthService(request);

    const response = await authService.login({
      email: 'fake_user_123@test.com',
      password: 'wrongpassword'
    });

    expect(response.status()).toBe(401); 
  });

  test('TC#4: Fetch all products from the catalog @TC4', async ({ request }) => {
    const productService = new ProductService(request);
    const response = await productService.getAllProducts();
    
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    expect(Array.isArray(responseBody)).toBeTruthy();
    expect(responseBody.length).toBeGreaterThan(0);
  });

   test('TC#5: Admin can successfully create a new product @TC5', async ({ request }) => {
    await apiLogin(request, ADMIN);
    const productService = new ProductService(request);

    const baseProduct = generateTestProduct();
    const apiProductData = {
      ...baseProduct,
      price: Number(baseProduct.price), 
      category: 'ELECTRONICS'
    };

    const createResponse = await productService.createProduct(apiProductData);
    expect(createResponse.status()).toBe(201);

    const createdProduct = await createResponse.json();
    expect(createdProduct).toHaveProperty('id');
    expect(createdProduct.name).toBe(apiProductData.name);
  });

  test('TC#6: Prevent product creation by unauthenticated users @TC6', async ({ request }) => {
    test.fail(true, 'Недокументированная уязвимость: создание товара доступно без авторизации');
    const productService = new ProductService(request);

    const baseProduct = generateTestProduct();
    const apiProductData = {
      ...baseProduct,
      price: Number(baseProduct.price),
      category: 'ELECTRONICS'
    };

    const createResponse = await productService.createProduct(apiProductData);
    expect(createResponse.status()).toBe(401);
  });

  test('TC#7: Validate order creation with empty payload @TC7', async ({ request }) => {
    await apiLogin(request, USER);
    const orderService = new OrderService(request);

    const response = await orderService.createEmptyOrder();
    expect(response.status()).toBe(404);
  });

  test('TC#8: Prevent unauthorized access to the orders list (BUG-005) @TC8', async ({ request }) => {
    test.fail(true, 'Известный баг BUG-005: доступ к заказам без авторизации');
    const orderService = new OrderService(request);

    const response = await orderService.getAllOrders();
    expect(response.status()).toBe(401); 
  });

  test('TC#9: Admin can update order status @TC9', async ({ request }) => {
    await apiLogin(request, ADMIN);
    const orderService = new OrderService(request);

    const getOrdersResponse = await orderService.getAllOrders();
    const orders = await getOrdersResponse.json();
    const orderId = orders[0].id;

    const response = await orderService.updateOrderStatus(orderId, 'DELIVERED');
    expect(response.status()).toBe(200);
  });

  test('TC#10: Admin can delete a product (DELETE method) @TC10', async ({ request }) => {
    await apiLogin(request, ADMIN);
    const productService = new ProductService(request);

    const baseProduct = generateTestProduct();
    const createResponse = await productService.createProduct({ 
      ...baseProduct, 
      price: Number(baseProduct.price), 
      category: 'ELECTRONICS' 
    });

    const createdProduct = await createResponse.json();
    const productId = createdProduct.id;

    const deleteResponse = await productService.deleteProduct(productId);
    expect(deleteResponse.status()).toBe(200);

    const getResponse = await productService.getProductById(productId);
    expect(getResponse.status()).toBe(404);
  });

  test('TC#11: Admin can create and fetch a warehouse @TC11', async ({ request }) => {
    await apiLogin(request, ADMIN);
    const warehouseService = new WarehouseService(request);

    const newWarehouseData = generateTestWarehouse();
    const apiWarehouseData = {
      title: newWarehouseData.name,
      address: newWarehouseData.address
    };

    const createResponse = await warehouseService.createWarehouse(apiWarehouseData);
    expect(createResponse.status()).toBe(201);
    
    const getResponse = await warehouseService.getAllWarehouses();
    expect(getResponse.status()).toBe(200);

    const warehouses = await getResponse.json();
    const warehouseExists = warehouses.some(w => w.title  === apiWarehouseData.title);
    expect(warehouseExists).toBeTruthy();
  });

  test('TC#12: User can manage shopping cart (Bucket) @TC12', async ({ request }) => {
    const userData = await apiLogin(request, USER);
    const userId = userData.id;

    const productService = new ProductService(request);
    const bucketService = new BucketService(request);
    
    const productsResponse = await productService.getAllProducts();
    const productsList = await productsResponse.json();
    const testProductId = productsList[0].id;

    const addResponse = await bucketService.addProduct(userId, testProductId);
    expect(addResponse.status()).toBe(201);

    const removeResponse = await bucketService.removeProduct(userId, testProductId);
    expect(removeResponse.status()).toBe(200);
  });

});