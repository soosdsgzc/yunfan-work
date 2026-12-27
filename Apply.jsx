import {Review} from './Review.jsx'
import React,{useEffect,useRef,useState} from 'react'
import {names,keys,clean,billKeys,options,tripsFor,inspect,add} from './intent.mjs'

const yuan=n=>'¥'+Number(n).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
export default function Apply({inline=false,onComplete,startReview,initial,skillKeys,switchType,day,person,request,api,save,read,active,home,apps}){
 const {type}=initial,expense=type==='receipt',store='draft-'+type,lock='pending-'+type
 const [pending,setPending]=useState(()=>read(lock,false))
 const [form,setForm]=useState(()=>pending?.type===type&&pending.fields&&Array.isArray(pending.rows)?{...pending,auto:false}:initial),[busy,setBusy]=useState('')
 const [notice,setNotice]=useState(''),[server,setServer]=useState({})
 const [trips,setTrips]=useState(null),[receipt,setReceipt]=useState(null)
 const stored=useRef(false),alive=useRef(false),sending=useRef(false)
 const fixedEnd=useRef(!!initial.fields.结束日期)
 const [approval,setApproval]=useState(null)
 const ask=review=>new Promise(resolve=>setApproval({review,resolve}))
 const {fields,rows}=form
 const {errors,amount:cost}=inspect(form,day,person)
 const amount=form.type==='cal'?Number(form.fields.请假天数)||null:cost
 Object.assign(errors,server)
 const count=Object.keys(errors).length
 const current=()=>alive.current&&active()
 function persist(next){
  const data={...next.fields}
  if(next.needsTrip&&!next.fields.出差单号)data.待选原单=true
  if(expense&&next.rows.some(r=>Object.values(r).some(Boolean)))data.票据=next.rows
  if(next.text)data.原话=next.text
  const old=read(store,{})
  if(!stored.current&&Object.values(old).some(Boolean)&&JSON.stringify(old)!==JSON.stringify(data)){
    const previous=read(store+'-past',[])
    if(!save(store+'-past',[old,...previous.filter(d=>JSON.stringify(d)!==JSON.stringify(old))].slice(0,20)))return
  }
  stored.current=true
  save(store,data)
 }
 function change(next){
  if(approval){approval.resolve(false);setApproval(null)}
  setNotice('');setServer({});setForm({...next,auto:false,reply:''});persist(next)
 }
 function update(k,v,i){
  if(i!=null){
   const newRows=rows.map((r,j)=>i===j?{...r,[k]:v}:r)
   if(k==='费用类型'&&v!=='住宿')delete newRows[i].住宿晚数
   change({...form,rows:newRows});return
  }
  const f={...fields,[k]:v}
  if(k==='结束日期'){delete f.计划天数;fixedEnd.current=!!v}
  const days=Number(f.计划天数||f.请假天数)
  if((k==='开始日期'||k==='请假天数')&&(type!=='cal'||!fixedEnd.current)&&f.开始日期&&days>0&&days<=365)f.结束日期=add(f.开始日期,Math.ceil(days)-1)
  if(type==='plane'&&k.endsWith('日期')){
   if(f.开始日期&&f.开始日期===f.结束日期)f['每晚住宿预算（元）']='0'
   else if(f['每晚住宿预算（元）']==='0')delete f['每晚住宿预算（元）']
  }
  change({...form,fields:f})
 }
 async function reconcile(){
  if(sending.current||!current())return
  sending.current=true;setBusy('正在只读回查 OA 单据状态…');setNotice('')
  try{
   const res=await request('reconcile',{form})
   if(!current())return
   if(res.ok&&res.found&&res.receipt){
    save(lock,false);setPending(false);save('lastReceipt',res.receipt);setReceipt(res.receipt);onComplete?.(res.receipt);return
   }
   setNotice(res.message||'暂未查到已受理单据，请到「我的单据」确认。')
  }finally{sending.current=false;setBusy('')}
 }
 async function submit(){
  if(count||pending||sending.current||read(lock,false)||!current())return
  sending.current=true;setBusy('正在核对申请资料…');setNotice('')
  try{
   const review=await request('review',{form})
   if(!current())return
   if(!review.ok||!review.token){setServer(review.errors||{});setNotice(review.message||'未通过校验，尚未生成回执。');return}
   if(!await ask(review)){if(current())await request('invalidate',{});setNotice('已取消，草稿已保留，未生成回执。');return}
   if(!current()||read(lock,false)||!save(lock,{type,fields,rows:rows||[],text:form.text||''}))return
   setBusy('正在生成模拟回执…')
   const result=await request('submit',{form,token:review.token,approved:true})
   if(!active())return
   if(result.unknown||!result.ok&&!result.message||result.ok&&!result.receipt){
    setPending(true);return
   }
   save(lock,false)
   if(!result.ok){setServer(result.errors||{});setNotice(result.message);return}
   save('lastReceipt',result.receipt)
   if(alive.current){
    const previous=read(store+'-past',[])
    save(store,previous.shift()||{});save(store+'-past',previous)
   }
   setReceipt(result.receipt);onComplete?.(result.receipt)
  }finally{sending.current=false;setBusy('')}
 }
 useEffect(()=>{
  alive.current=true
  if(pending)return ()=>{alive.current=false}
  if(initial.text||Object.values(initial.fields).some(Boolean))persist(initial)
  if(expense&&!inline)api('/applications').then(r=>{
   if(!current())return
   const valid=tripsFor(r.items||[])
   setTrips(valid)
   if(!r.ok||!valid.length||initial.fields.出差单号||initial.needsTrip)return
   const matches=valid.filter(t=>t.destination&&initial.text?.includes(t.destination))
   const single=matches.length===1?matches[0]:null
   if(single)setForm(prev=>{
    if(prev.fields.出差单号)return prev
    const next={...prev,fields:{...prev.fields,出差单号:single.application_no},auto:false}
    persist(next);return next
   })
  })
  if(initial.auto&&!count&&!pending&&(!startReview||startReview()))submit()
  return ()=>{alive.current=false}
 },[])
 function input(item,i){
  const k=clean(item),obj=i==null?fields:rows[i]
  if(k==='每晚住宿预算（元）'&&fields.开始日期&&fields.开始日期===fields.结束日期)return null
  if(k==='住宿晚数'&&obj.费用类型!=='住宿')return null
  const error=errors[(i==null?'':i+'.')+k]
  const props={'aria-label':k,'aria-invalid':!!error,value:obj[k]||'',onChange:e=>update(k,e.target.value,i)}
  const choices=options[k]
  return <label key={k} className={error?'needs':''}><span>{k}<small>{error||(item.endsWith('?')?'选填':'')}</small></span>
   {choices?<select {...props}><option value="">请选择</option>{choices.map(x=><option key={x}>{x}</option>)}</select>:
    <input {...props} type={k.endsWith('日期')?'date':'text'} maxLength={500} placeholder={k==='使用门槛（元）'?'填写金额或无门槛':k==='出差单号'?'TR-…':k==='抬头'?'按发票原文填写':'请输入'+k} inputMode={k!=='使用门槛（元）'&&/元）|天数|晚数|份数/.test(k)?'decimal':'text'}/>}
  </label>
 }
 if(inline&&!pending&&!receipt)return <div className="inline-review">
  {approval&&<Review form={form} review={approval.review} close={ok=>{setApproval(null);approval.resolve(ok)}}/>}
  {notice&&<p role="alert">{notice}</p>}
  {!count&&<button className="yf-btn pri" disabled={!!busy} onClick={submit}>{busy||'核对并授权 · '+names[type]}</button>}
 </div>
 if(receipt)return <section className="yf-page v-page apply"><div className="v-card confirmation" role="status">
  <b>✓　已生成模拟回执</b><h1>{receipt.title}回执</h1><strong>{receipt.no}</strong>
  <p>{person.姓名}　·　{receipt.status}{receipt.amount!=null&&'　·　'+(type==='cal'?receipt.amount+' 天':yuan(receipt.amount))}</p>
  {receipt.approver&&<p>当前审批人　{String(receipt.approver)}</p>}
  {!!receipt.chain.length&&<p>审批流程　{receipt.chain.join(' → ')}</p>}
  <p>{receipt.time&&new Date(receipt.time).toLocaleString('zh-CN')}　{receipt.verified?'仅本次页面有效':'无真实提交'}</p>
  <div className="v-acts"><button className="yf-btn pri" onClick={apps}>我的单据</button><button className="yf-btn" onClick={home}>返回云帆助手</button></div>
 </div></section>
 return <section className="yf-page v-page apply">
  {approval&&<Review form={form} review={approval.review} close={ok=>{setApproval(null);approval.resolve(ok)}}/>}
  <div className="yf-head"><div><h1>{names[type]}</h1><p>{person.姓名}　·　{person.部门}　·　本地演示</p></div><button className="yf-btn" onClick={apps}>我的单据</button></div>
  <div className="v-card">
   <div className="apply-switch">{(skillKeys||Object.keys(names)).map(k=>[k,names[k]]).map(([k,label])=><button disabled={!!busy||type===k} aria-current={type===k?'page':undefined} key={k} onClick={()=>switchType(k)}>{label}</button>)}</div>
   {form.reply&&<div className="agent-note" role="status"><b>云帆助手</b>　{form.reply}</div>}
   {form.modelIssue&&<p role="alert">DeepSeek 暂时未返回结果，已按原文提取可识别字段，请核对。</p>}
   {form.text&&<div className="source">{form.text}</div>}
   <div className="apply-line"><b>{count?'请补充或核对 '+count+' 项':form.ambiguous?'请手动核对以下内容':'资料已填齐'}</b>
   <span>{fields.计划天数?'行程 '+fields.计划天数+' 天，选定出发日后自动计算返程日':type==='cal'?'请核实工作日和假期天数':'草稿仅本次页面有效'}</span></div>
   <fieldset disabled={!!busy||pending}>
    {expense&&trips?.length>0&&<label>本人可报销的出差单<select aria-label="选择出差原单" value={fields.出差单号||''} onChange={e=>update('出差单号',e.target.value)}>
     <option value="">选择出差原单</option>{trips.map(t=><option key={t.application_no} value={t.application_no}>{[t.application_no,t.title,t.dates].filter(Boolean).join(' · ')}</option>)}
    </select></label>}
    {expense&&trips?.length===0&&<p role="status">示例出差单已报销，可以到「我的单据」查看模拟回执。</p>}
    {expense&&errors.出差单号&&<p role="alert">{errors.出差单号}</p>}
    <div className="apply-grid">{keys[type].filter(k=>!expense||k!=='出差单号').map(k=>input(k))}</div>
    {expense&&fields.费用明细&&<p>原草稿明细　{fields.费用明细}</p>}
    {expense&&rows.map((r,i)=><div className="bill" key={i}>
     <div className="apply-line"><b>票据 {String(i+1).padStart(2,'0')}</b>{rows.length>1&&<button className="yf-btn" onClick={()=>change({...form,rows:rows.filter((_,j)=>j!==i)})}>移除此笔</button>}</div>
     <div className="apply-grid">{billKeys.map(k=>input(k,i))}</div></div>)}
    {expense&&rows.length<60&&<button className="yf-btn" onClick={()=>change({...form,rows:[...rows,{}]})}>＋ 添加票据</button>}
   </fieldset>
   {(notice||errors.票据)&&<p role="alert">{notice||errors.票据}</p>}
   {pending&&<div role="alert">上次提交结果待核实（响应超时）。请先执行一次只读查单，不要重复提交。
    <button className="yf-btn pri" disabled={!!busy} onClick={reconcile}>刷新查单核实</button>
    <button className="yf-btn" disabled={!!busy} onClick={async()=>{if(await ask({unknown:true})&&current()){save(lock,false);setPending(false)}}}>已查单，确认未受理</button></div>}
   <div className="apply-line end"><b role="status">{busy||(amount!=null&&amount>0?(type==='cal'?'请假天数 '+amount+' 天':(type==='plane'?'预算合计 ':type==='seal'?'合同金额 ':type==='discount'?'折后报价 ':type==='coupon'?'总面额 ':'报销合计 ')+yuan(amount)):'请先补齐必填信息')}</b>
   <div className="v-acts"><button className="yf-btn" disabled={!!busy} onClick={home}>返回云帆助手</button>
   <button className="yf-btn pri" disabled={!!busy||!!count||pending} onClick={submit}>核对申请</button></div></div>
  </div>
 </section>
}
