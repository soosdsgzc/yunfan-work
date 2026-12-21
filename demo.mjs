import {parse, inspect, names} from './intent.mjs'
export const prompts = {
  plane:'明天去上海出差两天，拜访客户，坐高铁，往返交通600元，每晚住宿400元，市内交通120元。',
  cal:'明天请一天年假，事由是搬家。',
  seal:'帮我发起合同用印，合同名称：展览策划合同，对方单位：海岸书店，合同金额：8000元。'
}
export function draft(text,day,forced){
  const form=parse(text,day,{},forced)
  if(form.kind!=='form'||!Object.hasOwn(prompts,form.type))return null
  return {...form,auto:false}
}
// The token below is only an in-memory confirmation for this mock form.
// There are no user accounts or network requests in the public demo.
export function mockOffice(day,person){
  const receipts=[]
  let pending
  async function request(action,{form,approved,token}={}){
    if(action==='invalidate'){ pending=null; return {ok:true} }
    const {errors,amount}=inspect(form,day,person)
    if(Object.keys(errors).length)return {ok:false,errors}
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
    return {ok:true,receipt}
  }
  return {request,receipts}
}
