import React from 'react'

const designs={
  plane:['#2459cd','#579dff','#e3efff','填行程，估算差旅预算。'],
  receipt:['#00825f','#39d6a2','#def8ee','关联出差单，整理票据。'],
  cal:['#b95a00','#ffb236','#fff0d6','选择假期类型和起止日期。'],
  seal:['#c40051','#ff7099','#ffe6ee','核对合同，准备用印材料。'],
  book:['#6941ce','#ad8aff','#eee8ff','查找适用制度，核对条款和出处。'],
  doc:['#006f93','#28c7db','#dff5fa','按季度和部门整理预算与实际支出。'],
  spark:['#cc391f','#ff8c54','#ffe9de','梳理季度费用重点，准备一页汇报。']
}

function Drawing({kind}){
  const [ink,light]=designs[kind]
  const id='skill-'+kind
  const paint='url(#'+id+')',pale='url(#'+id+'-pale)'
  let art
  switch(kind){
    case 'plane':art=<>
      <path d="M17 83c9-25 48-14 37-1-8 11-23-4-8-17 7-6 16-9 27-11" fill="none" stroke={ink} strokeWidth="1.6" strokeDasharray="3 5"/>
      <g transform="rotate(7 106 53)">
        <path fill={paint} d="M49 47 149 11Q157 8 155 17L125 91Q123 97 118 93L89 73 77 87 73 59Z"/>
        <path fill="#fff" d="m49 47 100-36L84 61Z"/>
        <path fill={light} d="m76 59 73-48-58 54-14 22Z"/>
        <path fill={ink} d="m88 66 10 8-21 13Z"/>
        <path fill={paint} d="M88 66 154 12 125 91Q123 97 118 93Z"/>
        <path fill="white" opacity=".35" d="m88 66 65-53-59 57Z"/>
      </g>
      <path fill="white" d="M149 81q-3-8 7-9c2-14 21-14 23 0q11-1 10 9Z"/>
    </>;break
    case 'receipt':art=<>
      <g transform="rotate(12 103 52)"><rect x="77" y="19" width="58" height="70" rx="7" fill={light}/><rect x="86" y="27" width="41" height="5" rx="2" fill="#fff" opacity=".66"/></g>
      <g transform="rotate(-10 88 55)">
        <path fill={paint} d="M60 94V21a7 7 0 0 1 7-7h45a7 7 0 0 1 7 7v73l-10-6-10 6-10-6-10 6-10-6Z"/>
        <path stroke="white" strokeWidth="3" fill="none" d="M82 26l8 10 8-10M82 36h16m-16 6h16m-8-6v12M72 59h34m-34 10h21"/>
        <path d="M69 79h40" stroke="#fff" strokeWidth="2" strokeDasharray="2 4"/>
      </g>
      <circle cx="130" cy="76" r="20" fill="#fff"/><circle cx="130" cy="76" r="16" fill={pale}/>
      <path d="m122 76 6 6 11-13" stroke={ink} strokeWidth="4" fill="none"/>
    </>;break
    case 'cal':art=<>
      <g transform="rotate(-6 99 57)">
        <rect x="58" y="27" width="82" height="65" rx="10" fill={ink}/>
        <rect x="56" y="22" width="82" height="66" rx="10" fill="#fff"/>
        <path fill={paint} d="M56 43V32q0-10 10-10h62q10 0 10 10v11Z"/>
        <path stroke={ink} strokeWidth="6" d="M75 16v13m44-13v13"/>
        {[0,1,2,3,4,5,6,7].map(n=><rect key={n} x={66+n%4*18} y={50+Math.floor(n/4)*18} width="11" height="11" rx="3" fill={n===1?light:'#ffe5ba'}/>)}
      </g>
      <g transform="translate(136 73)"><circle r="16" fill="#ffbd26" stroke="white" strokeWidth="3"/>
      {Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+45*i+')'} d="M0-20v-4" stroke="#f7900a" strokeWidth="3"/>)}</g>
    </>;break
    case 'seal':art=<>
      <g transform="rotate(-12 85 58)">
        <rect x="54" y="21" width="63" height="73" rx="6" fill={pale}/>
        <rect x="53" y="18" width="62" height="73" rx="6" fill="#fff"/>
        <path d="M64 32h22M64 44h39M64 52h27" stroke={light} strokeWidth="3"/>
        <path d="M63 78c8-13 23-20 11-5s15-3 16 0" stroke={ink} strokeWidth="1.8" fill="none"/>
      </g>
      <g transform="rotate(9 126 63)">
        <path fill={paint} d="M116 56c5-16-7-18-7-28 0-21 34-21 34 0 0 10-12 12-7 28Z"/>
        <path fill="none" stroke="white" opacity=".58" strokeWidth="3" d="M116 29q0-9 8-10"/>
        <path fill={paint} d="M94 76v-6q0-10 11-12l11-5h20l11 5q11 2 11 12v6Z"/>
        <rect x="94" y="77" width="64" height="6" rx="2" fill={ink}/>
        <path d="M104 89h44" stroke={light} strokeWidth="3"/>
      </g>
    </>;break
    case 'book':art=<>
      <path d="M47 33Q73 21 98 36q26-15 51-3v59q-25-8-51 2-28-10-51-2Z" fill={paint}/>
      <path d="M53 23q25-7 45 7 22-14 45-7v59q-21-8-45 5-23-13-45-5Z" fill="#fff"/>
      <path d="M98 30q22-14 45-7v59q-21-8-45 5Z" fill={pale}/>
      <path d="M64 38q11-2 23 3m-23 7q12-2 23 3m-23 7q9-1 16 1" fill="none" stroke={light} strokeWidth="3"/>
      <path d="M111 24v26l7-6 7 4V21Z" fill={paint}/>
      <g transform="translate(134 63)"><path d="m14 14 18 18" stroke={ink} strokeWidth="9"/><circle r="21" fill="#ede9ff" fillOpacity=".88" stroke={paint} strokeWidth="6"/><path d="M-12-4q2-7 9-8" fill="none" stroke="white" strokeWidth="4"/></g>
    </>;break
    case 'doc':art=<>
      <g transform="rotate(-6 95 56)">
        <rect x="52" y="19" width="88" height="72" rx="9" fill={pale}/><rect x="52" y="16" width="88" height="72" rx="9" fill="white"/>
        <path fill="none" stroke={ink} strokeWidth="3" d="m65 49 16-13 14 5 22-15m-9-1 10 1-1 9"/>
        {[17,27,21,37].map((h,i)=><rect key={i} x={65+i*16} y={77-h} width="10" height={h} rx="2.5" fill={paint}/>)}
      </g>
      <circle cx="137" cy="73" r="24" fill={paint} stroke="white" strokeWidth="2"/>
      <path fill={light} stroke="white" strokeWidth="2" d="M137 73V49a24 24 0 0 1 24 24Z"/>
      <circle cx="137" cy="73" r="10" fill="white"/>
    </>;break
    case 'spark':art=<>
      <path d="M101 71v20M82 97l19-10 19 10" stroke={ink} strokeWidth="5" fill="none"/>
      <rect x="59" y="24" width="86" height="56" rx="5" fill="#fff"/>
      <rect x="53" y="16" width="98" height="10" rx="5" fill={paint}/>
      <path d="M61 79h82" stroke={ink} strokeWidth="5"/>
      <path d="M83 33a18 18 0 1 0 18 18H83Z" fill={paint}/>
      <path d="M87 30v17h17a17 17 0 0 0-17-17" fill="#ffac5d"/>
      <path stroke={light} strokeWidth="4" d="M113 43h20m-20 10h20m-20 10h11"/>
      <path fill={paint} stroke="white" strokeWidth="2" d="M145 46q2 19 20 21-18 2-20 21-3-19-21-21 18-2 21-21Z"/>
    </>;break
  }
  return <svg className="skill-drawing" viewBox="0 0 200 112" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1"><stop stopColor={light}/><stop offset="1" stopColor={ink}/></linearGradient>
      <linearGradient id={id+'-pale'} x2=".9" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor={light} stopOpacity=".5"/></linearGradient>
    </defs>
    <g fill={light}><circle cx="100" cy="56" r="50" opacity=".13"/><circle cx="37" cy="49" r="3" opacity=".5"/><circle cx="167" cy="85" r="2.5" opacity=".7"/>
    <path d="M162 19q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8Z"/></g>
    <path d="M46 20v10m-5-5h10" stroke={light} strokeWidth="2.6"/>
    <g className="skill-object">{art}</g>
  </svg>
}

export default function SkillGallery({flows,start,resume,hasDraft}){
  return <div className="skill-gallery">{Object.entries(flows).map(([kind,[title]])=>{
    const [ink,,wash,summary]=designs[kind]
    const draft=hasDraft(kind)
    return <button type="button" key={kind} className="skill-entry" style={{'--ink':ink,'--wash':wash}} aria-label={title} aria-describedby={'info-'+kind} onClick={()=>draft&&resume?resume(kind):start(kind)}>
      <span className="skill-art"><Drawing kind={kind}/></span>
      <span className="skill-info" id={'info-'+kind}>
        <span className="skill-heading">{title}{draft&&<small>继续草稿</small>}
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>
        </span>
        <span className="skill-summary">{summary}</span>
      </span>
    </button>
  })}</div>
}
