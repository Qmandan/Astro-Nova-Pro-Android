import assert from 'node:assert/strict'
import {birthDateOf} from '../src/api/birth-date.mjs'
import {openMultiTransit} from '../src/api/pro-transit.mjs'
const api=await openMultiTransit()
try {
 for(const date of ['2000-01-01','01.01.2000','1. 1. 2000','01/01/2000','1-1-2000','\u200e01.01.2000']){
  assert.equal(birthDateOf({date}),'01.01.2000')
  const [ctx]=api.buildContexts({name:'Test',natal:2451545,id:'A',p:{date}},'profection',2460000,2460001,['planet:0'])
  assert.equal(ctx.age,23)
 }
 for(const date of ['31.02.2000','2001-02-29','','12.15.2000'])assert.equal(birthDateOf({date}),null)
 assert.equal(birthDateOf({date:'2024-02-29'}),'29.02.2024')
}finally{api.close()}
