// Hand-authored reference checks, NOT generated agent output. Keep separate from discovery input.
import {test,expect,type Page,type TestInfo} from '@playwright/test';
import {assertSql,resetInventory} from '../../core/database';
const stockSql='SELECT stock FROM products WHERE id = ?';
const countSql='SELECT COUNT(*) AS n FROM orders';
const stock=(info:TestInfo,id:string,expected:number)=>assertSql(info,'stock '+id,stockSql,[id],[{stock:expected}]);
const count=(info:TestInfo,expected:number)=>assertSql(info,'order count',countSql,[],[{n:expected}]);
async function login(page:Page,password=process.env.TEST_PASSWORD||'demo-password'){
 await page.goto('/'); await page.getByLabel('Username').fill(process.env.TEST_USERNAME||'demo');await page.getByLabel('Password').fill(password);await page.getByRole('button',{name:'Sign in'}).click();
 if(password===(process.env.TEST_PASSWORD||'demo-password'))await expect(page.getByRole('heading',{name:'Products',exact:true})).toBeVisible();
}
async function order(page:Page,id:string,quantity:number){
 await page.getByRole('link',{name:'Create order',exact:true}).click();await page.getByLabel('Product',{exact:true}).selectOption(id);await page.getByLabel('Quantity').fill(String(quantity));await page.getByRole('button',{name:'Place order'}).click();
}
async function confirmationId(page:Page){await expect(page.getByRole('heading',{name:'Order confirmation'})).toBeVisible();const text=await page.locator('dt').filter({hasText:'Order ID'}).locator('xpath=following-sibling::dd[1]').innerText();const id=Number(text);expect(Number.isSafeInteger(id)&&id>0).toBeTruthy();return id;}
async function orderRow(info:TestInfo,id:number,product:string,quantity:number,total:number){await assertSql(info,'UI order ID exists with correct values','SELECT id, product_id, quantity, total_pence FROM orders WHERE id = ?',[id],[{id,product_id:product,quantity,total_pence:total}]);}
test.beforeEach(()=>resetInventory());
test.describe('Authentication',()=>{
 test('REF-001 valid login',async({page})=>{await login(page);await expect(page.getByRole('heading',{name:'Products',exact:true})).toBeVisible();});
 test('REF-002 invalid credentials',async({page})=>{await login(page,'invalid-synthetic-password');await expect(page.getByRole('alert')).toHaveText('Invalid credentials');await expect(page.getByRole('heading',{name:'Sign in'})).toBeVisible();});
});
test.describe('Catalogue',()=>{
 test('REF-003 search by product ID and reconcile SQL',async({page},info)=>{await login(page);await page.getByLabel('Search products').fill('PRD-001');await page.getByRole('button',{name:'Search'}).click();const row=page.getByRole('row').filter({hasText:'PRD-001'});await expect(row).toHaveCount(1);await expect(row).toContainText('Laptop');await expect(row.getByRole('cell').nth(3)).toHaveText('10');await expect(page.getByRole('row')).toHaveCount(2);await assertSql(info,'catalogue row','SELECT id, name, stock, price_pence FROM products WHERE id = ?',['PRD-001'],[{id:'PRD-001',name:'Laptop',stock:10,price_pence:50000}]);});
});
test.describe('Order transactions',()=>{
 test('REF-004 purchase two laptops: 10 to 8',async({page},info)=>{await login(page);await stock(info,'PRD-001',10);await order(page,'PRD-001',2);const id=await confirmationId(page);await orderRow(info,id,'PRD-001',2,100000);await stock(info,'PRD-001',8);await count(info,1);});
 test('REF-005 insufficient inventory makes no change',async({page},info)=>{await login(page);await stock(info,'PRD-001',10);await order(page,'PRD-001',11);await expect(page.getByRole('alert')).toHaveText('Insufficient inventory');await stock(info,'PRD-001',10);await count(info,0);});
 test('REF-006 out of stock makes no change',async({page},info)=>{await login(page);await order(page,'PRD-003',1);await expect(page.getByRole('alert')).toHaveText('Insufficient inventory');await stock(info,'PRD-003',0);await count(info,0);});
 test('REF-007 order history correlates UI order ID',async({page},info)=>{await login(page);await order(page,'PRD-002',1);const id=await confirmationId(page);await page.getByRole('link',{name:'View order history'}).click();const row=page.getByRole('row').filter({hasText:'PRD-002'});await expect(row.getByRole('cell').first()).toHaveText(String(id));await expect(row.getByRole('cell').nth(3)).toHaveText('1');await orderRow(info,id,'PRD-002',1,150000);await stock(info,'PRD-002',14);});
 test('REF-008 cumulative stock reduction',async({page},info)=>{await login(page);await order(page,'PRD-001',2);const first=await confirmationId(page);await stock(info,'PRD-001',8);await order(page,'PRD-001',3);const second=await confirmationId(page);expect(second).not.toBe(first);await stock(info,'PRD-001',5);await orderRow(info,first,'PRD-001',2,100000);await orderRow(info,second,'PRD-001',3,150000);await count(info,2);});
});
