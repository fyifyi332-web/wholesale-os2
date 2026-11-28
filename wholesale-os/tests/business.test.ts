import {describe,it,expect} from 'vitest';
import {seedState} from '../lib/seed';
import {createLead,createOrderFromLead,confirmOrder,addPayment,adjustStock,upsertProduct} from '../lib/store-logic';
import {buildReport,customerDebt} from '../lib/finance';

describe('учёт заявок, склада и финансов',()=>{
 it('заявка рассчитывает сумму, не списывает склад и не создаёт дубликат клиента',()=>{const s=seedState(), stock=s.products[0].stockBySize.XL;const r=createLead(s,{name:'Магомед',phone:'+7 928 555-01-01',type:'wholesale',productId:'p1',qty:10,size:'XL',delivery:true,city:'Грозный',message:''});expect(r.ok).toBe(true);const next=r.data!.state;expect(next.leads[0].total).toBe(55000);expect(next.customers.length).toBe(s.customers.length);expect(next.products[0].stockBySize.XL).toBe(stock);});
 it('подтверждает заказ только при достаточном остатке и не списывает повторно',()=>{const s=seedState();const lead=createLead(s,{name:'Тест',phone:'79990000000',type:'retail',productId:'p1',qty:2,size:'XL',delivery:false,city:'',message:''}).data!;const order=createOrderFromLead(lead.state,lead.leadId).data!;const confirmed=confirmOrder(order.state,order.orderId);expect(confirmed.ok).toBe(true);expect(confirmed.data!.products[0].stockBySize.XL).toBe(s.products[0].stockBySize.XL-2);expect(confirmOrder(confirmed.data!,order.orderId).ok).toBe(false);});
 it('отклоняет недостаток и отрицательные остатки без изменения данных',()=>{const s=seedState();const before=s.products[0].stockBySize.XL;expect(adjustStock(s,'p1','XL',-999,'out','').ok).toBe(false);expect(s.products[0].stockBySize.XL).toBe(before);});
 it('частичная оплата уменьшает долг, переплата отклоняется',()=>{const s=seedState();const debt=customerDebt(s,'c3');const r=addPayment(s,{customerId:'c3',amount:1000,method:'cash',comment:''});expect(r.ok).toBe(true);expect(customerDebt(r.data!,'c3')).toBe(debt-1000);expect(addPayment(s,{customerId:'c3',amount:debt+1,method:'cash',comment:''}).ok).toBe(false);});
 it('финансы не учитывают заявки или закупки повторно в прибыли',()=>{const s=seedState();const r=buildReport(s,'2000-01-01','2100-01-01');expect(r.revenue).toBe(s.orders.filter(o=>o.status==='confirmed'||o.status==='completed').reduce((a,o)=>a+o.total,0));expect(r.grossProfit).toBe(r.revenue-r.cogs);expect(r.netProfit).toBe(r.grossProfit-r.expenses);expect(r.purchasesTotal).toBeGreaterThan(0);});
 it('одинаковый SKU запрещён',()=>{const s=seedState();const p=s.products[0];expect(upsertProduct(s,{...p,id:undefined}).ok).toBe(false)});
});
