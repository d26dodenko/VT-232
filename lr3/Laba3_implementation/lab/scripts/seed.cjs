const { createRequire } = require('node:module');
const path = require('node:path');
const requireBackend = createRequire(path.resolve(__dirname,'../../backend/package.json'));
const mongoose = requireBackend('mongoose');
const Product = requireBackend('./models/ProductModel');
const { PRODUCT } = require('../support/data.cjs');
(async()=>{
  if (!/^mongodb:\/\/127\.0\.0\.1:27017\/lab3_/.test(process.env.MONGO_URI||'')) throw new Error('Only local lab3_ database is allowed');
  await mongoose.connect(process.env.MONGO_URI);
  // Deliberate UI-compatible test fixture: schema uses size, UI reads sizes.
  // Native collection preserves the additional fixture field without modifying application code.
  await Product.collection.updateOne({title:PRODUCT},{$set:{title:PRODUCT,category:'Testing',description:'Isolated lab fixture',brand:'Lab Brand',price:25,rating:5,images:['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect width="100" height="100" fill="teal"/%3E%3C/svg%3E'],quantity:25,size:'M',sizes:['M','L']}},{upsert:true});
  await mongoose.disconnect();
})().catch(async e=>{console.error(e);await mongoose.disconnect().catch(()=>{});process.exitCode=1;});
