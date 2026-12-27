import test from 'node:test'
import assert from 'node:assert/strict'
import {prompts,draft,mockOffice} from './demo.mjs'
import {inspect} from './intent.mjs'
const day='2026-12-21',person={姓名:'小帆'}
test('预算为往返费用、一晚住宿和市内交通之和',()=>{
 const form=draft(prompts.plane,day)
 assert.equal(form.auto,false)
 assert.equal(form.fields.结束日期,'2026-12-23')
 assert.equal(inspect(form,day).amount,1120)
})
test('缺失交通预算时不能生成模拟回执',async()=>{
 const {request}=mockOffice(day,person)
 const form=draft('下周二去上海出差两天，帮我准备申请。',day)
 assert.equal((await request('review',{form})).ok,false)
})
test('识别年假与合同用印，保留空缺',()=>{
 assert.equal(draft(prompts.cal,day).fields.假期类型,'年假')
 assert.ok(inspect(draft(prompts.seal,day),day).errors.法务审核编号)
})
test('撤销授权、变更金额、重复提交都不能产生第二张回执',async()=>{
 const {request,receipts}=mockOffice(day,person)
 const form=draft(prompts.plane,day)
 const review=async()=> (await request('review',{form})).token
 function submit(token){return request('submit',{form,token,approved:true})}
 let key=await review()
 await request('invalidate')
 assert.equal((await submit(key)).ok,false)
 key=await review()
 form.fields['市内交通预算（元）']='100'
 assert.equal((await submit(key)).ok,false)
 key=await review()
 assert.equal((await submit(key)).ok,true)
 assert.equal((await submit(key)).ok,false)
 assert.equal(receipts.length,1)
})

import {sampleForm,quarterlyReport,restoreForm} from './demo.mjs'
import {tripsFor} from './intent.mjs'

test('关联已通过的杭州原单，回执可查且无法重复报销',async()=>{
 const {request,receipts,items}=mockOffice(day,person)
 const form=sampleForm('receipt',day,items)
 assert.equal(tripsFor(items).length,1)
 assert.equal(form.fields.出差单号,tripsFor(items)[0].application_no)
 const check=await request('review',{form})
 assert.equal(check.amount,360)
 assert.ok((await request('submit',{token:check.token,form,approved:true})).ok)
 assert.equal(items[0].application_no,receipts[0].no)
 assert.equal(items[0].snapshot.rows[0].票号,'TRAIN-001')
 assert.equal(tripsFor(items).length,0)
 assert.equal((await request('review',{form})).ok,false)
 assert.equal(receipts.length,1)
 assert.equal(mockOffice(day,person).items.length,5)
})
test('错误原单、重复票号、超出当日限额均不能报销',async()=>{
 const {request,items}=mockOffice(day,person)
 const original=sampleForm('receipt',day,items)
 const bad={...original,fields:{...original.fields,出差单号:'TR-20260101-911'}}
 assert.ok((await request('review',{form:bad})).errors.出差单号)
 const row={...original.rows[0],费用类型:'市内交通','金额（元）':'80'}
 const invalid={...original,rows:[row,row]}
 const {errors}=await request('review',{form:invalid})
 assert.ok(errors['1.票号']&&errors['1.金额（元）'])
})
test('草稿恢复后只保留用户输入，单据始终需要确认',()=>{
 const form=restoreForm('receipt',{出差单号:'TR-20260102-001',原话:'发起报销',票据:[{票号:'A'}]})
 assert.equal(form.auto,false)
 assert.deepEqual(form.fields,{出差单号:'TR-20260102-001'})
 assert.equal(form.rows[0].票号,'A')
})
test('申请按各自口径计算金额或天数，缺少法务编号不通过',async()=>{
 const {request,items}=mockOffice(day,person)
 const form=type=>sampleForm(type,day,items)
 assert.equal(inspect(form('discount'),day).amount,7200)
 assert.equal(inspect(form('coupon'),day).amount,1000)
 assert.ok(inspect(form('seal'),day).errors.法务审核编号)
 const leave=form('cal')
 const check=await request('review',{form:leave})
 assert.equal(check.amount,null)
 const result=await request('submit',{token:check.token,form:leave,approved:true})
 assert.equal(result.receipt.amount,1)
})
test('费用分析按季度分别展示正超支和净超支',()=>{
 const report=quarterlyReport('三季度')
 assert.equal(report.excess,1750)
 assert.equal(report.net,1250)
 assert.equal(report.actual,23850)
 assert.equal(report.rows[0].team,'市场组')
 assert.equal(quarterlyReport('二季度').net,780)
})
