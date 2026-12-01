const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './lab', timeout: 45000, expect:{timeout:10000}, workers:1, retries:0,
  outputDir:'lab/reports/test-results',
  reporter:[['list'],['html',{outputFolder:'lab/reports/playwright',open:'never'}],['junit',{outputFile:'lab/reports/junit.xml'}]],
  use:{ screenshot:'on', trace:'retain-on-failure' },
  projects:[
    {name:'integration',testMatch:'**/integration/**/*.spec.cjs'},
    {name:'e2e',testMatch:'**/e2e/**/*.spec.cjs',use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:5173',viewport:{width:1365,height:900}}}
  ]
});
