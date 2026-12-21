import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import Apply from './Apply.jsx'
import {draft,mockOffice,prompts} from './demo.mjs'
import {names} from './intent.mjs'

const person={姓名:'小帆',部门:'产品组'}
const today=new Date().toLocaleDateString('sv-SE')
const office=mockOffice(today,person)
const cache=new Map()
const save=(key,value)=>cache.set(key,value)
const read=(key,fallback)=>cache.get(key)??fallback
const mark=document.querySelector('link[rel=icon]').href
function App(){
 const [count,updateCount]=useState(0)
 const [screen,show]=useState('home')
 const [text,edit]=useState(prompts.plane)
 const [warn,note]=useState('')
 const [form,set]=useState(null)
 function prepare(value,forced){
   const next=draft(value,today,forced)
   if(!next){note('这条需求还无法识别。试试明确写出「出差」「请假」或「合同用印」。');return}
   note('');set(next);show('apply')
 }
 function home(){show('home');note('')}
 function choose(type){edit(prompts[type]);note('')}
 return <div className="demo">
   <nav><button className="word" onClick={home}><img src={mark} alt=""/>云帆 Work <small>3.0</small></button>
   <div><button onClick={home}>云帆助手</button><button onClick={()=>show('list')}>模拟单据 · {count}</button></div></nav>
   <main><p className="flag">公开体验版　·　仅在浏览器内运行，刷新后清空。请使用虚构信息。</p>
   {screen==='home'?<section className="welcome">
     <img src={mark} width="66" alt=""/><h1>你好，今天想办点什么？</h1>
     <p>用一句话描述需求，云帆帮你填好申请草稿。</p>
     <div className="prompt">
       <textarea maxLength={900} aria-label="办事需求" value={text} onChange={e=>edit(e.target.value)} />
       <div className="actions"><button onClick={()=>edit('')}>清空</button>
       <button className="yf-btn pri" disabled={!text.trim()} onClick={()=>prepare(text)}>生成草稿　→</button></div>
     </div>
     {warn&&<p role="alert">{warn}</p>}
     <div className="templates">{Object.keys(prompts).map(k=><button key={k} aria-pressed={text===prompts[k]} onClick={()=>choose(k)}>{names[k]}</button>)}</div>
   </section>:screen==='apply'?<Apply onComplete={()=>updateCount(office.receipts.length)} key={form.type} initial={form} skillKeys={Object.keys(prompts)}
      switchType={k=>{choose(k);prepare(prompts[k],k)}} day={today} person={person} request={office.request}
      save={save} read={read} active={()=>true} home={home} apps={()=>show('list')}/>
   :<section className="v-card"><h1>模拟单据</h1>
      {!office.receipts.length&&<p>还没有模拟回执。核对申请后，点击「确认模拟提交」即可查看。</p>}
      {office.receipts.map(r=><p key={r.no}>{r.no}　{r.title}　{r.status}</p>)}
      <button className="yf-btn pri" onClick={home}>返回云帆助手</button></section>}
   </main></div>
}
createRoot(document.getElementById('app')).render(<App/>)
