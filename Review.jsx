import React,{useEffect,useRef} from 'react'
import {clean,keys,billKeys} from './intent.mjs'
export function Dialog({title,onClose,children}){
 const ref=useRef(null)
 useEffect(()=>{
  const node=ref.current
  node.showModal()
  node.querySelector('button')?.focus()
  return ()=>node.close()
 },[])
 return <dialog ref={ref} className="yf-check" aria-label={title} onCancel={e=>{e.preventDefault();onClose(false)}}>
  <div className="check-head"><strong>{title}</strong><button aria-label="关闭" onClick={()=>onClose(false)}>×</button></div>
  {children}
 </dialog>
}
const money=v=>'¥'+Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
export function Review({review,form,close}){
 const {type,fields,rows}=form
 const uncertain=review.unknown
 const settled=useRef(false)
 const finish=ok=>{
  if(settled.current)return
  settled.current=true
  close(ok)
 }
 return <Dialog title={uncertain?'核实上次提交结果':'核对'+review.title} onClose={()=>finish(false)}>
  {uncertain?<p>请先在「我的单据」核实。只有在确认上次未受理后，才可重新申请。</p>:<>
   <div className="review-person"><span>申请人　{review.applicant}</span>{review.amount!=null&&<b>{money(review.amount)}</b>}</div>
   <dl>{keys[type].map(clean).filter(k=>fields[k]).map(k=><div key={k}><dt>{k}</dt><dd>{fields[k]}</dd></div>)}</dl>
   {type==='receipt'&&<div className="review-scroll"><table><thead><tr>{billKeys.map(k=><th key={k}>{k}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=><tr key={i}>{billKeys.map(k=><td key={k}>{r[k]||'—'}</td>)}</tr>)}</tbody></table></div>}
   <p>仅在当前页面生成模拟回执，无实际提交。修改后需重新核对。</p>
  </>}
  <div className="check-actions"><button className="yf-btn" onClick={()=>finish(false)}>取消</button>
   <button className="yf-btn pri" onClick={()=>finish(true)}>{uncertain?'已查单，确认未受理':'确认模拟提交'}</button></div>
 </Dialog>
}
