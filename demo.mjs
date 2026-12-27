import {add, codes, inspect, names, parse, tripsFor} from './intent.mjs'

export const prompts = {
  plane:'明天去上海出差两天，拜访客户，坐高铁，往返交通600元，每晚住宿400元，市内交通120元。',
  receipt:'核对杭州出差的高铁票，准备差旅报销。',
  cal:'明天请一天年假，事由是搬家。',
  seal:'帮我发起合同用印，合同名称：展览策划合同，对方单位：海岸书店，合同金额：8000元。',
  discount:'为海岸书店的阅读服务申请九折报价。',
  coupon:'阅读季活动发放 100 张 10 元优惠券，有效期 7 天。'
}
const extraSamples={
  discount:{客户名称:'海岸书店',产品名称:'阅读服务','标准报价（元）':'8000',申请折扣:'9',申请理由:'年度续订'},
  coupon:{活动名称:'阅读季','单张面额（元）':'10',发放数量:'100','使用门槛（元）':'无门槛',有效天数:'7',发放渠道:'线下书店'}
}
const tripId=date=>'TR-'+date.replaceAll('-','')+'-001'

// All examples are fictitious. Their dates move with the current work session.
export function sampleItems(day){
  function item(no,type,title,amount,offset,status,extra={}){
    return {application_no:no,form_code:codes[type],form:names[type],title,amount,
      submitted_at:add(day,offset)+' 10:20',status,...extra}
  }
  return [
    item('SE-104','seal','展台搭建合同用印',8800,-1,'审批中'),
    item('LV-103','cal','请假调休（年假）',1,-2,'已通过',{dates:add(day,5)}),
    item(tripId(add(day,-6)),'plane','出差申请（杭州）',480,-6,'已通过',
      {destination:'杭州',dates:add(day,-4),reimbursed:false}),
    item('RE-101','receipt','差旅报销（南京）',820,-9,'已通过',
      {destination:'南京',trip_no:tripId(add(day,-14)),dates:add(day,-11)}),
    item(tripId(add(day,-14)),'plane','出差申请（南京）',900,-14,'已通过',
      {destination:'南京',dates:add(day,-11),reimbursed:true})
  ]
}
export function draft(text,day,forced){
  const form=parse(text,day,{},forced)
  if(form.kind!=='form'||!Object.hasOwn(codes,form.type))return null
  return {...form,auto:false}
}
export function sampleForm(type,day,items){
  const form={kind:'form',type,text:prompts[type],auto:false,rows:[],fields:{}}
  if(extraSamples[type])return {...form,fields:{...extraSamples[type]}}
  if(type!=='receipt')return draft(prompts[type],day,type)
  const [trip]=tripsFor(items)
  if(!trip)return {...form,text:'已处理全部示例出差单。'}
  return {...form,fields:{出差单号:trip.application_no,报销说明:'杭州往返高铁'},
    rows:[{费用类型:'城市间交通',日期:trip.dates,'金额（元）':'360',票号:'TRAIN-001',抬头:'云帆科技有限公司'}]}
}
export function restoreForm(type,data){
  const {原话,票据,待选原单,...fields}=data
  return {kind:'form',type,text:原话||'',fields,rows:票据||[],needsTrip:待选原单,auto:false}
}

// A confirmation refers to one unchanged draft and expires on use or cancellation.
export function mockOffice(day,person){
  const receipts=[],items=sampleItems(day)
  let pending
  async function request(action,{form,approved,token}={}){
    if(action==='invalidate'){pending=null;return {ok:true}}
    if(action==='review')pending=null
    const {errors,amount:cost}=inspect(form,day,person)
    const amount=form.type==='cal'?Number(form.fields.请假天数)||null:cost
    const trip=tripsFor(items).find(t=>t.application_no===form.fields.出差单号)
    if(form.type==='receipt'&&!trip)errors.出差单号='请选择一张尚未报销的示例出差单'
    if(Object.keys(errors).length)return {ok:false,errors,message:'请核对提示的字段。'}
    const text=JSON.stringify(form)
    if(action==='review'){
      pending={token:crypto.randomUUID(),text}
      return {ok:true,token:pending.token,applicant:person.姓名,title:names[form.type],amount:form.type==='cal'?null:amount}
    }
    if(action!=='submit'||!approved||!pending||token!==pending.token||pending.text!==text)
      return {ok:false,message:'请重新核对草稿。'}
    pending=null
    const receipt={title:names[form.type],no:'DEMO-'+String(receipts.length+1).padStart(3,'0'),
      status:'模拟完成',amount,chain:[],time:Date.now()}
    receipts.unshift(receipt)
    if(trip&&form.type==='receipt')trip.reimbursed=true
    const city=form.fields.目的地||trip?.destination
    items.unshift({application_no:receipt.no,form_code:codes[form.type],form:receipt.title,
      title:receipt.title+(city?'（'+city+'）':''),destination:city,trip_no:trip?.application_no,
      submitted_at:day+' '+new Date(receipt.time).toLocaleTimeString('zh-CN',{hour12:false}),
      status:receipt.status,amount,snapshot:JSON.parse(text)})
    return {ok:true,receipt}
  }
  return {request,receipts,items}
}

export const quarters={
  '一季度':[['市场组',7800,8450],['产品组',6200,6800],['交付组',4600,4120]],
  '二季度':[['市场组',8200,8100],['产品组',6800,7130],['交付组',4500,5050]],
  '三季度':[['市场组',9800,11100],['产品组',7200,7650],['交付组',5600,5100]]
}
export function quarterlyReport(quarter){
  const rows=quarters[quarter].map(([team,budget,actual])=>({team,budget,actual,diff:actual-budget}))
    .sort((a,b)=>b.diff-a.diff)
  const total=k=>rows.reduce((s,r)=>s+r[k],0)
  return {rows,budget:total('budget'),actual:total('actual'),net:total('diff'),
    excess:rows.reduce((s,r)=>s+Math.max(0,r.diff),0)}
}
