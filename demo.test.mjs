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
