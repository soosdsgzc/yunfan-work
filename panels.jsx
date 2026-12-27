import React,{useState} from 'react'
import {codes,names,tripsFor} from './intent.mjs'
import {quarters,quarterlyReport} from './demo.mjs'
import {I,icon,amounts,projectDashboard,STATUS,cash,fileTile} from './workspace.jsx'

export function Title({name,note,children}){
  return <div className="yf-head"><div><h1>{name}</h1>{note&&<p>{note}</p>}</div>{children}</div>
}
const labelOf=item=>item.form_code==='LEAVE'?(item.amount+' 天'):cash(item.amount)
const State=({item})=><span className={'yf-st '+(STATUS[item.status]||'s4')}>{item.status}</span>

function Detail({item,back,claim}){
  const form=item.snapshot
  const entries=Object.entries(form?.fields||{}).filter(([k,v])=>v&&k!=='计划天数')
  return <section className="yf-page v-page">
    <Title name={item.title} note={item.application_no+'　·　'+item.submitted_at}>
      <button className="yf-btn" onClick={back}>‹　我的单据</button>
    </Title>
    <div className="v-card doc-detail">
      <div className="apply-line"><State item={item}/><b>{labelOf(item)}</b></div>
      <p>{form?'本次体验生成的模拟回执，未发送审批。':'示例单据，仅用于演示。'}</p>
      <dl>{item.dates&&<div><dt>日期</dt><dd>{item.dates}</dd></div>}
        {entries.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        {form?.type==='receipt'&&form.rows.map((r,i)=><div key={i}><dt>票据 {i+1}</dt><dd>{r.日期} · {r.费用类型} · {cash(+r['金额（元）'])} · {r.票号}</dd></div>)}
        {item.form_code==='TRIP'&&item.status==='已通过'&&<div><dt>报销状态</dt><dd>{item.reimbursed?'已关联报销单':'待报销'}</dd></div>}
        {item.trip_no&&!form&&<div><dt>关联出差单</dt><dd>{item.trip_no}</dd></div>}
      </dl>
      {claim&&<button className="yf-btn pri" onClick={claim}>准备差旅报销</button>}
    </div>
  </section>
}

export function Applications({items,initial,start}){
  const [tab,setTab]=useState('全部')
  const [kind,setKind]=useState(''),[code,filter]=useState('')
  const [detail,open]=useState(initial)
  const [forms,newForm]=useState(false)
  if(detail)return <Detail item={detail} back={()=>open(null)}
    claim={tripsFor(items).includes(detail)?()=>start('receipt'):null}/>
  if(forms)return <section className="yf-page">
    <Title name="发起申请" note="选择表单，核对资料后生成模拟回执。">
      <button className="yf-btn" onClick={()=>newForm(false)}>‹　我的单据</button>
    </Title>
    <div className="yf-grid">{Object.keys(codes).map(k=>
      <button className="yf-card yf-form" key={k} onClick={()=>start(k)}>
        <span className="yf-ct"><span className="yf-ric">{icon(I[({discount:'tag',coupon:'ticket'})[k]||k],17)}</span>{names[k]}{icon(I.right,15)}</span>
      </button>)}</div>
  </section>
  const match=(a,t)=>t==='全部'||a.status===t
  const shown=items.filter(a=>match(a,tab)&&(!code||a.form_code===code))
  const model=projectDashboard(items)
  return <section className="yf-page">
    <Title name="我的单据" note="已通过的是示例单据。本次申请可在「模拟完成」中查看。">
      <button className="yf-btn pri" onClick={()=>newForm(true)}>{icon(I.plus,16)}发起申请</button>
    </Title>
    <details className="v-summary"><summary>差旅金额与单据统计</summary>
      <div className="yd"><div className="yd-metrics">{model.metrics.map(m=>
        <button key={m.key} className="yd-box yd-stat" onClick={()=>{setTab(m.tab);filter(m.formCode)}}>
          <span className="yd-icon">{icon(I[m.key],20)}</span><span className="yd-label">{m.title}<b>{m.value}</b></span><small>{m.note}</small>
        </button>)}</div>
        {amounts(model,kind,setKind,(_,a)=>open(a))}
      </div>
    </details>
    <div className="yf-tabs">{['全部','审批中','已通过','模拟完成'].map(t=>
      <button key={t} className={'yf-tab'+(tab===t?' on':'')} aria-pressed={tab===t} onClick={()=>{setTab(t);filter('')}}>{t}<i>({items.filter(x=>match(x,t)).length})</i></button>)}</div>
    {code&&<button className="yd-filter" onClick={()=>filter('')}>{code==='TRIP'?'出差申请':'差旅报销'} · {shown.length} 张　×</button>}
    {!shown.length?<div className="yf-empty">还没有模拟回执。可以从「发起申请」开始。</div>:
      <div className="yf-list">{shown.map(a=><button className="yf-row yf-form" key={a.application_no} onClick={()=>open(a)}>
        <span className="yf-r1"><span className="yf-rt">{a.title}</span><State item={a}/></span>
        <span className="yf-rd">{a.form}{a.dates&&'　·　'+a.dates}</span>
        <span className="yf-r3"><span>{a.application_no}　{a.submitted_at.slice(0,16)}</span><b>{labelOf(a)}</b></span>
      </button>)}</div>}
  </section>
}

const guides=[
  ['差旅管理办法','第 4 条 · 差旅预算','往返交通按整段行程计算。住宿费按实际过夜数计算，当天往返不计住宿。市内交通预算每天最多 150 元。','plane'],
  ['差旅报销细则','第 2 条 · 票据核对','选择一张已通过、尚未报销的本人出差单。检查日期、票号和发票抬头。相同票号不能重复计入，市内交通按天合计。','receipt'],
  ['休假管理办法','第 3 条 · 休假天数','请假天数不得超过起止日期跨度。申请两天及以上病假，需要填写医院证明。','cal'],
  ['合同用印流程','第 5 条 · 用印前置条件','核对双方名称、金额和份数，补齐法务审核编号后再用印。试填示例编号 LGL-DEMO-01，份数填 2。','seal']
]
export function Library({start,topic}){
  const [q,edit]=useState('')
  const list=guides.filter(g=>g.join(' ').includes(q.trim()))
  return <section className="yf-page v-page">
    <Title name="资料库" note="在四份虚构制度中查条款，或从条款开始填单。"/>
    <label className="find policy-find">{icon(I.search,16)}<input placeholder="查找制度，例如「市内交通」" aria-label="查找制度" value={q} onChange={e=>edit(e.target.value)}/></label>
    {list.length?list.map(([name,source,body,key])=><details className="v-card policy" open={key===topic||!!q} key={key}>
      <summary>{name}　<small>{source}</small></summary><p>{body}</p>
      <button className="yf-btn" onClick={()=>start(key)}>{names[key]}{icon(I.right,15)}</button>
    </details>):<p role="status">没有匹配的示例条款。试试「交通」「票号」「休假」或「用印」。</p>}
  </section>
}

export function Samples({files,openFile}){
  return <section className="yf-page v-page">
    <Title name="文件中心" note="点开查看示例内容，文件均在页面内预览。"/>
    <div className="v-card"><div className="v-tiles">{files.map(f=>fileTile(f,openFile))}</div></div>
  </section>
}
const delta=n=>(n>0?'+':n<0?'−':'')+cash(Math.abs(n))
export function Expenses({slide,start,quarter,change}){
  const report=quarterlyReport(quarter)
  return <section className="yf-page v-page">
    <Title name={slide?'汇报 PPT':'费用分析'} note={slide?'一页汇报预览 · 示例数据':'切换季度，核对各组预算与实际支出。数据为虚构样本。'}>
      <button className="yf-btn" onClick={()=>start(slide?'doc':'spark')}>{slide?'查看费用明细':'预览一页汇报'}{icon(I.right,14)}</button>
    </Title>
    <div className="yf-tabs">{Object.keys(quarters).map(q=><button className={'yf-tab'+(q===quarter?' on':'')} key={q} aria-pressed={q===quarter} onClick={()=>change(q)}>{q}</button>)}</div>
    {slide?<div className="slide-output">
      <small>云帆 Work　/　{quarter}差旅费用</small>
      <h2>总支出 {cash(report.actual)}<br/>较预算{report.net>0?'多':'少'} {cash(Math.abs(report.net))}</h2>
      {report.rows.map(row=><div className="slide-bar" key={row.team}>{row.team}
        <span><i style={{width:100*row.actual/Math.max(...report.rows.map(r=>r.actual))+'%'}}/></span>
        <b>{cash(row.actual)}</b></div>)}
      <p>{report.rows[0].team}超支最多，比预算多 {cash(report.rows[0].diff)}。</p>
    </div>:<div className="v-card expense-output"><table>
      <thead><tr><th>部门</th><th>预算</th><th>实际</th><th>差额</th></tr></thead>
      <tbody>{report.rows.map(r=><tr key={r.team}><th>{r.team}</th><td>{cash(r.budget)}</td><td>{cash(r.actual)}</td><td>{delta(r.diff)}</td></tr>)}</tbody>
      <tfoot><tr><th>合计</th><td>{cash(report.budget)}</td><td>{cash(report.actual)}</td><td>{delta(report.net)}</td></tr></tfoot>
    </table><p>只算超支部门，合计超出 {cash(report.excess)}。扣除其他部门的结余后，净超支 {cash(report.net)}。</p></div>}
  </section>
}
