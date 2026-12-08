const test=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');
const window={};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../campaign-links.js'),'utf8'),{window,URL});
test('campaign links retain product and existing discount parameters, with different sources per page',()=>{
 const health=new URL(window.campaignProductUrl('https://www.vitalitypotion.co.kr/product/detail.html?product_no=74&coupon=abc','health',74));
 assert.equal(health.searchParams.get('product_no'),'74');assert.equal(health.searchParams.get('coupon'),'abc');assert.equal(health.searchParams.get('utm_source'),'baeknyeon');
 const fortune=new URL(window.campaignProductUrl('https://www.cheonsirok.co.kr/products/reunion','fortune','reunion'));
 assert.equal(fortune.searchParams.get('utm_source'),'destiny_edit');assert.equal(fortune.searchParams.get('utm_campaign'),'destiny_edit_saju');assert.equal(fortune.searchParams.get('utm_content'),'reunion');
 const naver=new URL(window.campaignProductUrl('https://smartstore.naver.com/corevital/products/123','health',123));assert.equal(naver.searchParams.get('utm_source'),'baeknyeon');
 assert.equal(window.campaignProductUrl('https://www.youtube.com/channel','health','youtube'),'https://www.youtube.com/channel');
});
