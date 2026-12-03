const { test } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../../backend/models/ProductModel');
const { getProducts, getSingleProducts } = require('../../backend/controller/ProductController');
function response() {
  const result = { statusCode: 200 };
  const res = { status(code) { result.statusCode = code; return this; }, json(body) { result.body = body; return this; } };
  return { result, res };
}
test('catalog returns repository data', async t => {
  const data = [{title:'Unit Shirt'}]; t.mock.method(Product, 'find', async () => data);
  const {result,res} = response(); await getProducts({},res,assert.fail); assert.deepEqual(result.body,data);
});
test('catalog propagates database error', async t => {
  const error = new Error('test DB error'); t.mock.method(Product,'find',async()=>{throw error;});
  const {res} = response(); let received; await getProducts({},res,e=>{received=e;}); assert.equal(received,error);
});
test('existing product is returned by id', async t => {
  const data = {title:'Unit Shirt'}; t.mock.method(Product,'findById',async id=>{assert.equal(id,'id1');return data;});
  const {result,res}=response(); await getSingleProducts({params:{id:'id1'}},res,assert.fail); assert.deepEqual(result.body,data);
});
test('unknown product returns 404', async t => {
  t.mock.method(Product,'findById',async()=>null); const {result,res}=response();
  await getSingleProducts({params:{id:'missing'}},res,assert.fail); assert.equal(result.statusCode,404); assert.equal(result.body.message,'Product not found');
});
test('product DB failure returns 500', async t => {
  t.mock.method(Product,'findById',async()=>{throw new Error('test DB error');}); const {result,res}=response();
  await getSingleProducts({params:{id:'id1'}},res,assert.fail); assert.equal(result.statusCode,500);
});
