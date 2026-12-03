const { randomUUID } = require('node:crypto');
const API = 'http://127.0.0.1:5000/api';
const PRODUCT = 'CI Test Shirt';
const user = () => ({fullName:'Lab Test User',email:`lab-${randomUUID()}@example.test`,password:'TestPassword123!'});
module.exports = { API, PRODUCT, user };
