import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import Apply from './Apply.jsx'
import {Dialog} from './Review.jsx'
import SkillGallery from './skill-gallery.jsx'
import {draft,mockOffice,prompts,restoreForm,sampleForm} from './demo.mjs'
import {add,codes,names,tripsFor} from './intent.mjs'
import {icon,I,SidebarName,projectDashboard,recent,makeTasks,fileTile} from './workspace.jsx'
import {Applications,Library,Expenses,Samples,Title} from './panels.jsx'

const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
const person={姓名:'小帆',部门:'产品组',职级:'P6',假期余额:{年假:5}}
const office=mockOffice(day,person)
const cache=new Map([['tasks',[
  {id:1,created:3,title:'核对杭州出差的高铁票',date:day,done:false},
  {id:2,created:2,title:'整理客户访谈纪要',date:day,done:false},
  {id:3,created:1,title:'准备季度费用汇报',date:add(day,1),done:false}
]]])
function save(key,value){
  cache.set(key,value)
  window.dispatchEvent(new Event('yf-data'))
  return true
}
const read=(key,fallback)=>cache.get(key)??fallback
const Tasks=makeTasks({saveLocal:save,readLocal:read,today:()=>day})
const menu={'云帆助手':'grid','我的待办':'cal','我的单据':'doc','文件中心':'folder','资料库':'book','技能':'tools'}
const skillKeys=['plane','receipt','cal','seal','book','doc','spark']
const flows=Object.fromEntries(skillKeys.map(k=>[k,[names[k]]]))
const files=[
  {id:'doc',name:'季度差旅费用明细.xlsx',type:'xlsx'},
  {id:'book',name:'差旅报销细则.docx',type:'docx'},
  {id:'spark',name:'季度费用汇报.pptx',type:'pptx'}
].map((f,i)=>({...f,updated:add(day,-i)+'T10:00:00',version:'示例'}))
const historySeed=['准备上海出差申请','核对杭州出差报销','分析三季度差旅费用'].map((title,i)=>({title,kind:['plane','receipt','doc'][i]}))

function App(){
  const [tab,setTab]=useState('云帆助手')
  const [expanded,expand]=useState(false)
  const [text,edit]=useState(prompts.plane)
  const [warn,note]=useState('')
  const [form,set]=useState(null)
  const [rev,reset]=useState(0)
  const [q,query]=useState(''),[history,remember]=useState(historySeed)
  const [modal,dialog]=useState(false)
  const [detail,select]=useState(null)
  const [topic,focusTopic]=useState('plane')
  const [quarter,change]=useState('三季度')
  const input=useRef(null),main=useRef(null)
  useEffect(()=>{if(main.current)main.current.scrollTop=0},[rev])
  useEffect(()=>{
    const esc=e=>{if(e.key==='Escape')expand(false)}
    window.addEventListener('keydown',esc)
    return ()=>window.removeEventListener('keydown',esc)
  },[])
  function go(next){
    setTab(next);reset(r=>r+1);expand(false);note('');select(null);query('')
  }
  function home(){go('云帆助手')}
  function fresh(){edit('');home();requestAnimationFrame(()=>input.current?.focus())}
  function openApps(_,row){go('我的单据');select(row||null)}
  const hasDraft=kind=>Object.values(read('draft-'+kind,{})).some(Boolean)
  function log(item){
    remember(list=>[item,...list.filter(x=>x.title!==item.title)].slice(0,18))
  }
  function apply(next){
    set(next);go('办理申请')
    log({title:next.text||names[next.type],kind:next.type,form:next})
  }
  function start(kind,resume=false){
    if(kind==='receipt'&&!tripsFor(office.items).length){openApps(null,office.items.find(a=>a.form_code==='TRAVEL_EXPENSE'&&a.snapshot));return}
    if(kind==='book'){focusTopic('plane');go('资料库');return}
    if(kind==='doc'||kind==='spark'){go(names[kind]);return}
    if(!Object.hasOwn(codes,kind))return
    if(resume&&hasDraft(kind))apply(restoreForm(kind,read('draft-'+kind)))
    else apply(sampleForm(kind,day,office.items))
  }
  function openFile(f){
    if(f.id==='book'){focusTopic('receipt');go('资料库')}
    else start(f.id)
  }
  function send(){
    const s=text.trim()
    if(!s)return
    if(/^(查制度|查询制度)|制度|标准|限额/.test(s)){
      focusTopic(/报销|发票/.test(s)?'receipt':/休假|请假/.test(s)?'cal':/用印|合同/.test(s)?'seal':'plane')
      go('资料库');return
    }
    if(/汇报|PPT|费用分析|差旅统计/i.test(s)){
      change(s.match(/[一二三]季度/)?.[0]||'三季度')
      start(/汇报|PPT/i.test(s)?'spark':'doc');return
    }
    const example=Object.keys(prompts).find(k=>prompts[k]===s)
    const next=example?sampleForm(example,day,office.items):draft(s,day)
    if(next?.type==='receipt'&&!tripsFor(office.items).length){note('示例出差单已经报销。请在「我的单据」里查看回执。');return}
    if(next)apply(next)
    else note('未生成草稿。可以写明出差、报销、请假或用印需求，也可以在「技能」里选一个示例。')
  }
  const items=office.items
  const historyList=history.filter(h=>h.title.toLowerCase().includes(q.toLowerCase().trim()))
  const active=['办理申请','费用分析','汇报 PPT'].includes(tab)?'技能':tab
  return <div className={'web '+(expanded?'expanded':'')}>
    {modal&&<Dialog title="示例账号" onClose={()=>dialog(false)}>
      <p>小帆　·　产品组　·　年假余额 5 天</p>
      <p>这是一份本地工作台样本。提交只会生成模拟回执，不会登录、扣费或发起审批。刷新页面会恢复初始数据，请只用虚构信息。</p>
      <div className="check-actions"><button className="yf-btn pri" onClick={()=>dialog(false)}>知道了</button></div>
    </Dialog>}
    <aside><div className="brand"><SidebarName/><button aria-label="收起导航" onClick={()=>expand(false)}>×</button></div>
      {Object.entries(menu).map(([n,i])=><button key={n} aria-current={n===active?'page':undefined} className={n===active?'active':''} onClick={()=>go(n)}>{icon(I[i])}{n}</button>)}
      <h5>最近任务</h5><section>{historyList.map(h=><button key={h.title} title={h.title} onClick={()=>{
        if(hasDraft(h.kind))start(h.kind,true)
        else if(h.form&&h.kind!=='receipt')apply(h.form)
        else{if(h.kind==='doc')change('三季度');start(h.kind,true)}
      }}>{h.title}</button>)}{!historyList.length&&<small>未找到任务</small>}</section>
      <button className="account" onClick={()=>{expand(false);dialog(true)}}>{icon(I.people)}<span>小帆</span><small>示例账号</small>{icon(I.right,14)}</button>
    </aside>
    {expanded&&<div className="mask" onClick={()=>expand(false)}/>}
    <article><header>
      <button className="menu" aria-label="导航" onClick={()=>expand(true)}>☰</button>
      <label className="find">{icon(I.search,16)}<input placeholder="搜索最近任务" aria-label="搜索最近任务" value={q} onChange={e=>query(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&matchMedia('(max-width:780px)').matches)expand(true)}}/></label>
      <small>3.0 · 示例数据</small>
      <button className="yf-btn pri" onClick={fresh}>＋ 新建任务</button></header>
      <main ref={main}>{tab==='云帆助手'?<div className="board idle">
        <div className="_composerHero">
          <div className="_heroWorkspaceRow" data-greet="你好，今天想办点什么？"><span className="web-tag">产品组 · 小帆</span></div>
          <section className="composer">
            <textarea ref={input} placeholder="直接说你想办的事，例如「下周二去上海出差两天」" aria-label="描述你的任务" value={text} onChange={e=>{edit(e.target.value);note('')}} onKeyDown={e=>{
              if(!e.nativeEvent.isComposing&&e.key==='Enter'&&!e.shiftKey&&e.keyCode!==229){e.preventDefault();send()}
            }} maxLength={900} rows={text.length>80?4:2}/>
            <div className="tools">
              <button className="plus" title="选择技能" aria-label="选择技能" onClick={()=>go('技能')}>{icon(I.plus,18)}</button>
              <button className="files" onClick={()=>go('文件中心')}>{icon(I.folder,16)}<span>文件中心</span></button>
              <button className="files" onClick={()=>go('技能')}>{icon(I.tools,16)}<span>技能</span></button>
              <span className="offline">本地演示</span>
              <button className="yf-btn pri send" disabled={!text.trim()} onClick={send} title="发送（Enter），换行（Shift + Enter）">{icon(['M12 20V4M4 12l8-8 8 8'],17)}发送</button>
            </div>
          </section>
          {warn&&<p role="alert">{warn}</p>}
        </div>
        <span className="yf-home yd" role="region" aria-label="我的工作台">
          <span className="yd-panels"><Tasks mini trip={tripsFor(items)[0]} claim={()=>start('receipt')} all={()=>go('我的待办')}/>{recent(projectDashboard(items),openApps)}</span>
          <span className="yd-box v-library">
            <span className="yd-head"><b>最近文件</b><button className="yd-all" onClick={()=>go('文件中心')}>查看全部{icon(I.right,14)}</button></span>
            <span className="v-tiles">{files.map(f=>fileTile(f,openFile))}</span>
          </span>
        </span>
        <footer>云帆 Work 3.0 · 仅使用示例数据，不连接模型或真实 OA，刷新后重置。</footer>
      </div>:tab==='办理申请'?<Apply key={rev} initial={form} skillKeys={Object.keys(prompts)}
        switchType={k=>start(k,true)} day={day} person={person} request={office.request}
        api={async()=>({ok:true,items})} save={save} read={read} active={()=>true} home={home} apps={()=>openApps()}/>
      :tab==='我的待办'?<Tasks key={rev}/>
      :tab==='我的单据'?<Applications key={rev} items={items} initial={detail} start={start}/>
      :tab==='技能'?<section className="yf-page v-page skill-page">
        <Title name="技能" note="选择一个办事场景，试填申请、查找制度或制作一页汇报。"/>
        <SkillGallery flows={flows} hasDraft={hasDraft} start={start} resume={k=>start(k,true)}/>
      </section>
      :tab==='资料库'?<Library key={rev} start={start} topic={topic}/>
      :tab==='文件中心'?<Samples files={files} openFile={openFile}/>
      :<Expenses slide={tab==='汇报 PPT'} start={start} quarter={quarter} change={change}/>}
      </main>
    </article>
  </div>
}
createRoot(document.getElementById('app')).render(<App/>)
