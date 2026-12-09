import fs from 'node:fs';
const data = process.env.UAT_DATA_FILE ? JSON.parse(fs.readFileSync(process.env.UAT_DATA_FILE,'utf8')) : {searchFragment:'lap',outOfStockQuantity:1,overStockQuantity:11};
if(typeof data.searchFragment!=='string'||!/^lap$/i.test(data.searchFragment)||!Number.isInteger(data.outOfStockQuantity)||data.outOfStockQuantity<1||data.outOfStockQuantity>100||!Number.isInteger(data.overStockQuantity)||data.overStockQuantity<11||data.overStockQuantity>100)throw Error('Invalid UAT scenario data');
export const uatData:{searchFragment:string;outOfStockQuantity:number;overStockQuantity:number}=data;
