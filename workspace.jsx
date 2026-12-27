import React from 'react'
const el=React.createElement
export const STATUS={'审批中':'s1','已通过':'s2','已驳回':'s3','已撤回':'s4','模拟完成':'s2'}
function Logo(size){
  return <img src={document.querySelector('link[rel=icon]').href} alt="" width={size} height={size}/>
}
const icon = (paths, size = 18) => el("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
  ...paths.map((d, i) => el("path", { key: i, d })));
const I = {
  chat: ["M8 19H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6l-4 3z","M8 11.5h.1m3.9 0h.1m3.9 0h.1"],
  plug: ["M14 3v5m5-5v5M11 8h11v2a5.5 5.5 0 0 1-11 0z","M16.5 15.5V18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-3M2 10h6v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM5 10V6"],
  mail:["M3 5h18v14H3zM3 6l9 7 9-7"],
  folder:["M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v10H3z"],
  people:["M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM2 20a6 6 0 0 1 12 0M16 5a4 4 0 0 1 0 7M17 15q5 0 5 5"],
  meeting:["M3 5h18v13H3zM12 18v3M8 21h8M7 10h10M7 14h6"],
  tools:["M21 7l-4 4-4-4 4-4a6 6 0 0 0-8 7L3 16a3 3 0 0 0 4 4l6-6a6 6 0 0 0 8-7z"],
  bag:["M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4"],
  grid: ["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
  shelf: ["M3 4h4v16H3zM10 4v16M14 5l4-1 4 15-4 1z"],
  search: ["M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0zM16 16l5 5"],
  clock: ["M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2"],
  arrow: ["M5 19 18 6M6 6h12v12"],
  right: ["m9 6 6 6-6 6"],
  plus: ["M4 12h16M12 4v16"],
  doc: ["M7 3h7l4 4v14H7z", "M14 3v4h4", "M10 12h5", "M10 16h5"],
  book: ["M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5z", "M19 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"],
  spark: ["M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z", "M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"],
  plane: ["M10.5 13.5L3 11l18-8-8 18-2.5-7.5z"],
  receipt: ["M6 3h12v18l-3-2-3 2-3-2-3 2z", "M9 8h6", "M9 12h6"],
  cal: ["M4 6h16v14H4z", "M8 3v4", "M16 3v4", "M4 10h16"],
  seal: ["M12 3a4 4 0 0 1 4 4c0 2-1.5 3-1.5 5h-5C9.5 10 8 9 8 7a4 4 0 0 1 4-4z", "M6 16h12v3H6z", "M5 21h14"],
  tag: ["M4 5h9l7 7-7 7H4z", "M8.5 9.5h.01"],
  ticket: ["M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z", "M13 7v12"],
  ext: ["M14 4h6v6", "M20 4l-9 9", "M18 14v6H4V6h6"],
  refresh: ["M20 11a8 8 0 1 0-2.3 5.7", "M20 5v6h-6"],
};
function SidebarName() { return el("span", { className: "yf-brand" }, Logo(36), el("span",null,"云帆 Work",el("small",null,"云帆助手"))); }
const dateKey=x=>(x.submitted_at||'').slice(0,10);
const groupNames={TRIP:'出差申请',TRAVEL_EXPENSE:'差旅报销',LEAVE:'请假调休',SEAL:'合同用印',COUPON:'优惠券',DISCOUNT:'报价折扣'};
const shortCity=a=>a.destination||a.title?.match(/[（(]([^\s)）]+)/)?.[1]||'';
const formName=a=>groupNames[a.form_code]||a.form||'其他';
const cash=v=>typeof v==='number'&&Number.isFinite(v)?'¥'+v.toLocaleString('zh-CN',{maximumFractionDigits:2}):'—';
const btn=(cls,onClick,props,...content)=>el('button',{type:'button',className:cls,onClick,...props},...content);
const heading=(title,control)=>el('span',{className:'yd-head'},el('b',null,title),control);
const select=(name,value,choices,change)=>el('select',{'aria-label':name,value,onChange:e=>change(e.target.value)},
  choices.map(([v,label])=>el('option',{key:v,value:v},label)));
function projectDashboard(items){
  const rows = [...items].sort((a,b)=>(b.submitted_at||'').localeCompare(a.submitted_at||''));
  const approved = rows.filter(a=>a.status==='已通过');
  const groups = new Set(rows.map(formName));
  const pending = rows.filter(a=>a.status==='审批中').length;
  const travel = approved.filter(a=>['TRIP','TRAVEL_EXPENSE'].includes(a.form_code));
  function cost(title,key,formCode) {
    const list = travel.filter(a=>a.form_code===formCode);
    const total = list.every(a=>Number.isFinite(a.amount))
      ? list.reduce((n,a)=>n+Math.round(a.amount*100),0)/100 : null;
    return {title,key,tab:'已通过',formCode,value:cash(total),note:'已通过 '+list.length+' 张'};
  }
  return {rows,travel,metrics:[
    {title:'我的单据',key:'doc',value:rows.length,note:'共 '+groups.size+' 类申请',tab:'全部'},
    {title:'审批中',key:'clock',value:pending,note:pending?'等待审批结果':'暂无待审批单据',tab:'审批中'},
    cost('出差预算','plane','TRIP'),
    cost('报销金额','receipt','TRAVEL_EXPENSE')
  ]};
}
function latestAmounts(model,kind){
  return model.travel.filter(a=>Number.isFinite(a.amount)&&a.amount>=0&&(!kind||kind===a.form_code))
    .slice(0,5).reverse();
}
function axis(cap,steps,format){
  return el('span',{className:'yd-axis','aria-hidden':true},Array.from({length:steps+1},(_,i)=>
    el('span',{key:i},el('small',null,format(cap*(steps-i)/steps)))));
}
function amounts(model,kind,onKind,openApps){
  const entries=latestAmounts(model,kind);
  const max=Math.max(1,...entries.map(a=>a.amount));
  const step=Math.pow(10,Math.max(0,Math.floor(Math.log10(max))-1));
  const cap=Math.ceil(max/(4*step))*4*step;
  return el('span',{className:'yd-box yd-plot'},
    heading('差旅金额 · 已通过',select('金额分类',kind,[['','预算与报销'],['TRIP','出差预算'],['TRAVEL_EXPENSE','报销金额']],onKind)),
    entries.length?el('span',{className:'yd-frame yd-bars'},
      axis(cap,4,x=>x.toLocaleString('zh-CN')),
      entries.map(a=>{
        const label=shortCity(a)+(a.form_code==='TRIP'?'预算':'报销');
        return btn('yd-bar',()=>openApps('全部',a),{key:a.application_no,title:a.application_no+' · '+label+' '+cash(a.amount),'aria-label':label+' '+cash(a.amount)},
          el('span',{style:{height:100*a.amount/cap+'%'}},el('b',null,cash(a.amount))),el('small',null,label));
      })):el('span',{className:'yd-zero'},'暂无匹配的差旅单据'));
}
function recent(model,openApps){
  return el('span',{className:'yd-box yd-recent'},heading('最近单据',btn('yd-all',()=>openApps(),{},'查看全部',icon(I.right,14))),
    model.rows.length?el('span',{className:'yd-rows'},el('span',{className:'yd-cols'},['申请事项','提交日期','金额 / 天数','状态'].map(label=>el('span',{key:label},label))),
      model.rows.slice(0,4).map(a=>
      btn('yd-line',()=>openApps('全部',a),{key:a.application_no,title:a.title+' · '+a.application_no},
        el('span',null,icon(I[({TRIP:'plane',LEAVE:'cal',TRAVEL_EXPENSE:'receipt',SEAL:'seal',COUPON:'ticket',DISCOUNT:'tag'})[a.form_code]||'doc'],15),
          a.form_code==='TRIP'?shortCity(a)+'出差':a.form_code==='TRAVEL_EXPENSE'?shortCity(a)+'报销':formName(a)),
        el('small',null,dateKey(a).slice(5).replace('-','/')),el('b',null,a.form_code==='LEAVE'&&Number.isFinite(a.amount)?a.amount+' 天':cash(a.amount)),el('i',{className:'yf-st '+(STATUS[a.status]||'s4')},a.status)))):
      el('span',{className:'yd-zero'},'暂无单据'));
}
const titleBar=(name,note,action)=>el('div',{className:'yf-head'},el('div',null,el('h1',null,name),el('p',null,note)),action);
function sortedTasks(items,filter,day){
  return items.filter(t=>filter==='全部'||(filter==='已完成'?t.done:
    !t.done&&(filter==='待完成'||(filter==='今天'&&t.date<=day&&t.date)))).sort((a,b)=>
    Number(a.done)-Number(b.done)||(a.date||'9999').localeCompare(b.date||'9999')||b.created-a.created);
}
const formats={xlsx:'Excel',docx:'Word',pptx:'PPT',pdf:'PDF'};
function fileTile(f,openFile){
  return btn('v-file',()=>openFile(f),{key:f.id,title:f.name},el('b',{className:'v-type '+f.type},({xlsx:'X',docx:'W',pptx:'P',pdf:'PDF'})[f.type]),
    el('span',null,el('strong',null,f.name.replace(/^\d{8}_/,'').replace(/\.[^.]+$/,'')),
      el('small',null,formats[f.type]+' · '+new Date(f.updated).toLocaleDateString('zh-CN')+' · '+f.version)))
}

export {icon, I, SidebarName, projectDashboard, amounts, recent, fileTile, cash, formName}
export function makeTasks({readLocal,saveLocal,today}){
  class Personal extends React.Component{
    sync=()=>this.forceUpdate();
    componentDidMount(){
      window.addEventListener('yf-data',this.sync);
    }
    componentWillUnmount(){window.removeEventListener('yf-data',this.sync)}
  }
  class Tasks extends Personal{
    state={filter:'待完成',title:'',date:today(),editing:null};
    update=(id,change)=>{
      const tasks=readLocal('tasks',[]);
      saveLocal('tasks',change?tasks.map(t=>t.id===id?{...t,...change}:t):tasks.filter(t=>t.id!==id))
    };
    add=e=>{
      e.preventDefault();
      const {editing,title,date}=this.state,items=readLocal('tasks',[]);
      if(!title.trim())return;
      const fields={title:title.trim(),date};
      const next=editing?items.map(t=>t.id===editing?{...t,...fields}:t):
        [{...fields,id:crypto.randomUUID(),created:Date.now(),done:false},...items];
      if(saveLocal('tasks',next))this.setState({title:'',editing:null,date:today(),filter:editing?this.state.filter:'待完成'})
    };
    render(){
      const {filter,title,date,editing}=this.state,{mini,trip}=this.props,day=today();
      const tasks=readLocal('tasks',[]),matching=sortedTasks(tasks,filter,day);
      const form=el('form',{className:'v-add',onSubmit:this.add},
        el('input',{placeholder:mini?'添加今天的待办':'输入待办事项',value:title,'aria-label':'待办内容',required:true,maxLength:120,onChange:e=>this.setState({title:e.target.value})}),
        !mini&&el('input',{type:'date','aria-label':'截止日期',value:date,onChange:e=>this.setState({date:e.target.value})}),
        el('button',{type:'submit',className:'yf-btn pri','aria-label':editing?'保存待办':'添加待办',disabled:!title.trim()},mini?icon(I.plus,18):editing?'保存':'添加'),
        editing&&btn('yf-btn',()=>this.setState({editing:null,title:'',date:day}),{},'取消'));
      const list=(mini?matching.slice(0,3):matching).map(t=>el('div',{key:t.id,className:'v-task'+(t.done?' done':'')},
        el('label',null,el('input',{type:'checkbox',checked:t.done,onChange:()=>this.update(t.id,{done:!t.done})}),el('span',{title:t.title},t.title)),
        t.date&&el('small',{className:!t.done&&t.date<day?'late':''},t.date===day?'今天':(t.date<day&&!t.done?'逾期 · ':'')+t.date.slice(5)),
        !mini&&btn('v-link',()=>this.setState({editing:t.id,title:t.title,date:t.date}),{},'编辑'),
        !mini&&btn('v-link',()=>{if(window.confirm('删除这条个人待办？')){this.update(t.id,null);if(editing===t.id)this.setState({editing:null,title:'',date:day})}}, {},'删除')));
      if(mini)return el('span',{className:'yd-box v-mini'},heading('我的待办 · '+matching.length,btn('yd-all',this.props.all,{},'查看全部',icon(I.right,14))),form,
        list.length?list:el('div',{className:'v-empty'},'暂无待办，今天的安排可以写在这里'),
        trip&&matching.length<2&&btn('v-suggestion',()=>this.props.claim(trip),{},icon(I.receipt,16),'核对报销材料 · '+(shortCity(trip)||trip.application_no),icon(I.right,14)));
      return el('div',{className:'yf-page v-page'},titleBar('我的待办','今天包含已逾期的事项。刷新页面将恢复示例待办。'),
        form,el('div',{className:'yf-tabs'},['待完成','今天','已完成','全部'].map(f=>btn('yf-tab'+(filter===f?' on':''),()=>this.setState({filter:f}),{key:f},f+' '+sortedTasks(tasks,f,day).length))),
        el('div',{className:'v-card'},list.length?list:el('p',{className:'v-empty'},'当前没有符合条件的待办。')))
    }
  }
  return Tasks
}
