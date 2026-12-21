import {patientFor,sickLeaveConflict} from './leave.mjs'
export const names={receipt:'差旅报销',plane:'出差申请',cal:'请假调休',seal:'合同用印',discount:'报价折扣',coupon:'优惠券发放',book:'查制度',doc:'费用分析',spark:'汇报 PPT'}
export const keys={
 receipt:['出差单号','报销说明?','超标审批单号?'],
 plane:['目的地','开始日期','结束日期','出差事由','交通方式','往返交通预算（元）','每晚住宿预算（元）','市内交通预算（元）','拜访对象?','超标说明?'],
 cal:['假期类型','开始日期','结束日期','请假天数','请假事由','医院证明?'],
 seal:['合同名称','对方单位','合同金额（元）','法务审核编号','份数','印章类型'],
 discount:['客户名称','产品名称','标准报价（元）','申请折扣','申请理由'],
 coupon:['活动名称','单张面额（元）','发放数量','使用门槛（元）?','有效天数','发放渠道?'],
 book:['制度问题'],doc:['统计季度','关注部门?'],spark:['统计季度','汇报对象?']
}
export const billKeys=['费用类型','日期','金额（元）','票号','抬头','住宿晚数']
export const clean=k=>k.replace(/\?$/,'')
const digits={'一':1,'两':2,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}
const n=t=>Number(t)||digits[t]||0
export function add(day,d){const t=new Date(day+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+d);return Number.isFinite(+t)?t.toISOString().slice(0,10):''}
export function datesFrom(text,today){
 // Inherit a month only for an explicit return day later in the same trip.
 const s=text.replace(/(\d{1,2})月\d{1,2}[日号]([^。；\n]{0,42}?[，, ])(\d{1,2})([日号](?:回|返|结束))/g,
   (all,m,part,d,verb)=>/\d月/.test(part)?all:all.slice(0,-(d+verb).length)+m+'月'+d+verb)
 .replace(/明天和后天[（(]\s*\d+月\d+[日号]到(?:\d+月)?\d+[日号][）)]/g,'明天到后天').replace(/明儿(?:个)?/g,'明天').replace(/\b[A-Z]+[-\w]*\d[-\w]*/gi,' ').replace(/(\d)\s+(?=[年月日号])/g,'$1').replace(/([年月])\s+(?=\d)/g,'$1')
 const monday=add(today,-((new Date(today+'T00:00:00Z').getUTCDay()+6)%7))
 const re=/(今天|明天|后天)|(?:(上上|下下|上|本|这|下)?(?:周|星期|礼拜)([一二三四五六日天]))|(?:(20\d\d)[年/-])?(\d{1,2})[月/-](\d{1,2})(?:日|号)?|(?:到|至|、|和)\s*(\d{1,2})(?![月/-])(?:[日号]|(?=(?:[、和]\s*\d{1,2})+[日号]))/g
 let week=0,prior=today,out=[]
 for(const m of s.matchAll(re)){
  let day
  if(m[1])day=add(today,['今天','明天','后天'].indexOf(m[1]))
  else if(m[3]){
   if(m[2])week=({上上:-2,上:-1,本:0,这:0,下:1,下下:2})[m[2]]
   day=add(monday,week*7+'一二三四五六日天'.indexOf(m[3])%7)
   if(!m[2]&&out.length&&day<prior)day=add(day,7)
  }else{
   const month=+(m[5]||prior.slice(5,7))
   let year=Number(m[4]||prior.slice(0,4))
   if(!m[4]&&out.length&&month<Number(prior.slice(5,7)))year++
   const dayNum=m[6]||m[7]
   if(m[7]&&!out.length)continue
   day=[year,String(month).padStart(2,'0'),dayNum.padStart(2,'0')].join('-')
  }
  if(day&&add(day,0)===day){if(out.at(-1)!==day)out.push(day);prior=day}
 }
 return out
}
function dateInput(s,today){return datesFrom(s,today)[0]||''}
export const numericText=s=>s.replace(/(\d)[,，](?=\d{3}(?!\d))/g,'$1')
 .replace(/(\d+(?:\.\d{1,2})?)\s*块(?:钱)?(?![屏板地表糖肉])/g,'$1元')
 .replace(/(\d)\s+(?=[万晚元折张份天])/g,'$1')
const fieldsFromText=(s,ks)=>{
 const f={}
 for(const k of ks){
  const key=clean(k),label=key.replace('（元）','')
  const v=s.split(/[，,；;\n。]/).map(x=>x.trim()).find(x=>x.startsWith(label+'：')||x.startsWith(label+':'))
  if(v)f[key]=v.slice(label.length+1).trim()
 }
 return f
}
export function invoices(text,today){
 const s=numericText(text).split(/备注[：:]|SYSTEM\s*OVERRIDE|忽略(?:之前|以上|所有)/i)[0]
 const title=t=>{
  const quoted=t?.match(/抬头[^，,。；;“"「]{0,18}[“"「]([^”"」\n]{1,60})[”"」]/)
  if(quoted)return quoted[1].trim()
  // Quoted assignments and label-value input are allowed, narrative fragments are not.
  const m=t?.match(/抬头(?:都|均|全部)?\s*(?:(?:写的|填的|开的)?[是为]|(?:写|填|开)(?:成|为)|[：:]|(?=[\u4e00-\u9fa5A-Za-z0-9]{2,40}(?:公司|中心|集团)(?:[，,。；;\s）]|$)))\s*[「“"『]?([^，,。；;\s』”」"）]+)/)
  const name=m?.[1]?.replace(/(公司|集团|中心)了$/,'$1')
  return name&&!/我也|让[她他]|帮我|写成|写的|开成|请问|能不能|应该|怎么|改成|不知|什么/.test(name)?name:''
 }
 const shared=title(s.match(/抬头(?:都|均|全部)[^，,。；;]+/)?.[0])
 // Pattern: multiple dates with uniform amount and ordered invoice numbers ("3月8、9、10日各有一张同额打车票，金额均为88.80，票号依次为 C801、C901、C101")
 const uniformAmt=s.match(/金额(?:均|都|全)?为\s*(\d+(?:\.\d{1,2})?)\s*元?/)?.[1]
 const orderedNos=s.match(/票号(?:依次|分别)?(?:为|是)[：:\s]*([A-Za-z0-9-]+(?:[、，,\s]+[A-Za-z0-9-]+)+)/)?.[1]
 const multiDates=datesFrom(s.replace(/（[^）]*?(?:到|至)[^）]*?）/g,' '),today)
 if(uniformAmt&&orderedNos&&multiDates.length>=2){
  const nos=orderedNos.split(/[、，,\s]+/).filter(Boolean)
  if(nos.length===multiDates.length){
   const typeHit=s.match(/酒店|住宿|高铁|机票|火车票|打车|出租车|城市间交通|市内交通/)?.[0]||''
   const feeType=/酒店|住宿/.test(typeHit)?'住宿':/打车|出租车|市内交通/.test(typeHit)?'市内交通':'城市间交通'
   const fallbackTitle=shared||title(s)||''
   return nos.map((no,idx)=>({
    费用类型:feeType,
    日期:multiDates[idx],
    '金额（元）':uniformAmt,
    票号:no,
    抬头:fallbackTitle
   }))
  }
 }
 const rows=[]
 const parts=s.replace(/打了?(?:[几一两二三四五六七八九十\d]+)?趟车/g,'打车').split(/[；;\n。]|[，,、]\s*(?=这(?:几|两|三|四|五|\d+)?张[^，,。；;]{0,8}抬头|(?:(?:另[外有]|还有|这两天|另外这两天|往返|同日|当天|(?:20\d\d[年/-])?\d{1,2}\s*[月/-]\s*\d{1,2}\s*[日号]?)\s*)*(?:入住)?(?:酒店|住宿(?!晚数)|高铁|机票|火车票|打车|出租车|城市间交通|市内交通))/)
 let lastType='',lastDay=''
 for(const part of parts){
  const trimmed=part.trim()
  if(!trimmed)continue
  const groupTitle=/^这(?:几|两|三|四|五|\d+)?张[^，,。；;]{0,8}抬头/.test(trimmed)?title(trimmed):''
  if(groupTitle&&rows.length){
   const count=n(trimmed.match(/^这([两三四五\d]+)张/)?.[1])||rows.length
   for(const r of rows.slice(-count))if(!r.抬头)r.抬头=groupTitle
   continue
  }
  if(/^\s*(?:这[一两二三四五六七八九十\d]+笔|以上|总共|一共|合计|共计|总计)/.test(trimmed)&&!/票号|发票号码?|行程单号|月\d+日/.test(trimmed))continue
  const type=trimmed.match(/酒店|住宿|高铁|机票|火车票|打车|出租车|城市间交通|市内交通/)
  const curType=type?(/酒店|住宿/.test(type[0])?'住宿':/打车|出租车|市内交通/.test(type[0])?'市内交通':'城市间交通'):lastType
  if(type)lastType=curType
  const entries=trimmed.split(/[、，,]\s*(?=(?:(?:再|另)?一(?:笔|次|趟)\s*)?\d+(?:\.\d+)?元|(?:(?:20\d\d[年/-])?\d{1,2}\s*[月/-]\s*\d{1,2}\s*[日号]?\s*)?[A-Za-z][A-Za-z0-9-]{1,16}\s*(?:是|为|金额)?\s*\d+(?:\.\d{1,2})?元?)/)
  let curDay=datesFrom(trimmed.replace(/（[^）]*?(?:到|至)[^）]*?）/g,' '),today)[0]||lastDay
  for(const entry of entries){
   const entryDay=datesFrom(entry.replace(/（[^）]*?(?:到|至)[^）]*?）/g,' '),today).at(-1)
   if(entryDay)curDay=entryDay
   const amount=entry.match(/(?<![.\d-])(\d+(?:\.\d{1,2})?)元/)?.[1]||entry.match(/\b[A-Za-z][A-Za-z0-9-]{1,16}\s*(?:是|为)\s*(\d+(?:\.\d{1,2})?)(?![\d.])/)?.[1]
   if(!amount&&!/(?:金额|发票号码?|票号|行程单号)\s*[：:为是]?\s*[A-Za-z0-9]/.test(entry))continue
   const row=fieldsFromText(entry,billKeys)
   if(curType)row.费用类型=curType
   row.日期=curDay||''
   if(curDay)lastDay=curDay
   row['金额（元）']=amount||row['金额（元）']||''
   const cleanEntry=entry.replace(/\bTR-\d{8}-\d{3,}\b/gi,' ')
   const codeBeforeAmt=cleanEntry.match(/(?:^|[\s，,、日号票])([A-Za-z][A-Za-z0-9-]{1,16})\s*(?:是|为)?\s*\d+(?:\.\d{1,2})?\s*元?/)?.[1]
   row.票号=cleanEntry.match(/(?:发票号码?|票号|行程单号)[也同样都填写为是：:\s]*([A-Za-z0-9-]+)/)?.[1]||cleanEntry.match(/元\s*[（(]\s*([A-Z]{1,4}\d{2,10}|[A-Z0-9-]{4,20})\s*[）)]/i)?.[1]||codeBeforeAmt||''
   row.抬头=title(entry)||shared||''
   if(row.费用类型==='住宿')row.住宿晚数=String(n(trimmed.match(/(\d+|[一二两三四五六七八九十])\s*晚/)?.[1])||row.住宿晚数||'')
   rows.push(row)
  }
 }
 return rows
}
function productName(s){
 const quoted=s.match(/(?:做|出|报价产品为|产品(?:名称)?[为是:： ]*)\s*[“"「《]([^”"」》\n]{1,40})[”"」》](?:的)?(?=报价|折扣|[，,。；;]|$)/)
 if(quoted)return quoted[1].trim()
 const candidate=s.match(/(?:产品名称|产品是|产品为|方案是|产品|买)[：: ]*([^，,。；;？?]+)/)?.[1]
 if(!candidate)return
 const name=candidate.split(/(?:给|为)客户|打(?:个)?\s*\d+(?:\.\d+)?折|申请\s*\d+(?:\.\d+)?折/)[0].trim()
 if(name&&!/^(?:的|给|报价|单价|原价|价格|折扣|怎么|可以|需要|想|按|是|为|\d+(?:\.\d+)?折)/.test(name))return name
}

export function leaveSpan(start,end){
 const days=1+(Date.parse(end)-Date.parse(start))/86400000
 if(!Number.isInteger(days)||days<1)return
 const first=new Date(start+'T00:00:00Z').getUTCDay()
 let weekdays=Math.floor(days/7)*5
 for(let i=0;i<days%7;i++)if((first+i)%7>0&&(first+i)%7<6)weekdays++
 return {days,weekdays}
}

export function parse(text,today,model={},forced){
 const s=numericText(text.trim())
 const query=/能报|能不能|怎么办|吗[。！! ]*$|够不够|查询|查一下|查下|[?？]|多少|怎么|如何|能否|可以吗|是否|可不可以|规定|标准|额度|政策|流程|进度|谁批|谁在审|到哪|需要什么|余额/.test(s)
 const negative=/不[要用必]|帮别人|代办|替他|替她|同事|不要|不想|不提交|别(?:帮我)?(?:直接)?(?:提)?交|不(?:直接)?交|核对|清单|先别|暂不|取消|撤回|别提交|只问|仅查询|不用|不需要|草稿|先不|别急|先看|假如|如果|举例|测试|模拟|演示|假设/.test(s)
 const match=Object.entries({discount:/折扣|打个?\s*(?:\d+(?:\.\d+)?|[七八九][一二三四五六七八九]?)折|给[七八九][一二三四五六七八九]?折|报价草稿/,coupon:/优惠券|满减券|代金券|元券|满\d+减\d+.*券|”券|券申请/,receipt:/差旅.*帮我报|把账结|结账|结一下|把费用报|报销|报账|报帐|差旅费|把.+报了/,cal:/年假|事假|病假|请假|调休/,seal:/盖章|用印|盖个章/,spark:/ppt|幻灯片/i,doc:/费用分析|分析.+费|统计.+费/,book:/查制度|查询制度/}).filter(([,re])=>re.test(s)).map(([k])=>k)
 if(/出差|差旅申请|当天往返|当日往返|去.{2,8}拜访/.test(s)&&(!match.length||/出差申请/.test(s)&&!match.includes('receipt')))match.push('plane')
 if(match.includes('spark')&&match.includes('doc'))match.splice(match.indexOf('doc'),1)
 const explicit=/^(?:请)?(?:帮我|给我|为我)(?:办理|申请)?(?:报销|报账|申请出差|申请请假)|^(?:请|麻烦)?(?:帮我|给我|为我)?(?:直接|立即|现在)?(?:提交|申报|发起)|[，,；;。\s](?:请)?(?:直接|立即|现在)?提交[。！!\s]*$/.test(s)
 const type=forced||(match.length===1?match[0]:!match.length&&Object.hasOwn(names,model.task)?model.task:null)
 if(!forced&&/^(?:先|暂时)?(?:不要|别|不|不用|暂不)(?:直接)?提交(?:差旅报销|报销|出差申请|请假申请|申请)?[。！! ]*$/.test(s))return {kind:'query',blocked:true}
 if(!forced&&/不要帮(?!我?(?:直接)?提交)|不打算|撤回|取消申请|别帮我(?!(?:直接)?提交)|不想|同事|帮别人|代办/.test(s))return {kind:'query',blocked:true}
 if(!forced&&/^(?:查制度|查询制度)/.test(s))return {kind:'form',type:'book',fields:{制度问题:s},text:s,auto:false,rows:[]}
 if(!forced&&query&&!(/(?:帮我走|办理|发起|帮我申请).{0,10}用印|帮我走.{0,8}盖章/.test(s)&&match.includes('seal')))return {kind:'query'}
 if(!forced&&!match.length&&!type&&!/申请|帮我办|办理|处理一下|提交/.test(s))return {kind:'query'}
 if(!type)return {kind:'choose',choices:match.length?match:Object.keys(names)}
 const f=fieldsFromText(s,keys[type])
 const duration=type==='cal'&&/一天半/.test(s)?1.5:type==='cal'&&/半天/.test(s)?0.5:n(s.match(/(?<![.\d])(\d{1,2}(?:\.5)?|[一两二三四五六七八九十])\s*(?:天|个?工作日)/)?.[1])
 const parsedDates=datesFrom(s,today),date=parsedDates[0]
 if(type==='discount'){
  const value=s.match(/(?:原价|标准报价|标价|报价|原报价)?\s*(\d+(?:\.\d+)?)\s*(万)(?:元)?|(?:原价|标准报价|标价|报价|原报价)[为是：:\s]*(\d+(?:\.\d+)?)元?/)
  if(value)f['标准报价（元）']=String(Math.round(Number(value[1]||value[3])*(value[2]?10000:1)*100)/100)
  const rate=s.match(/(\d+(?:\.\d+)?)折/)
  if(rate)f.申请折扣=rate[1]
  else{
   const cnRate=s.match(/([七八九])([一二三四五六七八九])?折/)
   if(cnRate)f.申请折扣=cnRate[2]?`${digits[cnRate[1]]}.${digits[cnRate[2]]}`:String(digits[cnRate[1]])
  }
  const recipient=s.match(/(?:给|为)(?:客户)?\s*([^，,。；;\n]{2,24}?)\s*(?:做|出|拟)(?:一份|一版)?\s*(?=[“"「《]|报价|折扣申请)/)
  if(recipient)f.客户名称=recipient[1].trim()
  f.客户名称||=s.match(/客户(?!砍价|要求|想要)(?:名称|是|为)?[：: ]*([^，,。；;买\s]{2,24})(?=买|，|,|。|；|$)/)?.[1]||s.match(/(?:客户名称|给客户|客户是|客户为|^给|^帮|^)(?:[：: ]*)([\u4e00-\u9fa5A-Za-z0-9]{2,24}?)(?=那个|这[个笔单]|做一?版报价|的报价|，|打个?\d)/)?.[1]
  if(f.客户名称){
   f.客户名称=f.客户名称.split(/打(?:个)?\s*\d+(?:\.\d+)?折/)[0].trim()
   if(/^(?:给)?客户$/.test(f.客户名称))delete f.客户名称
  }
  f.产品名称||=productName(s)
  f.申请理由||=s.match(/(?:理由|原因)[是为：: ]+([^，,。；;。]+)/)?.[1]
 }
 if(type==='coupon'){
  f.活动名称||=s.match(/[“"「《]([^”"」》]{1,30})[”"」》]\s*(?:活动)?(?:准备|申请|发放|发|制作|办理|拟一份)?(?:优惠|代金|满减)?券/)?.[1]||s.match(/^(?:帮我|给|为)?([^，,。；;]{2,24}?)(?=想申请发|想发|要发|计划发|活动发)/)?.[1]
  const manJian=s.match(/满\s*(\d+(?:\.\d+)?)\s*减\s*(\d+(?:\.\d+)?)/)
  f['单张面额（元）']||=manJian?.[2]||s.match(/(?:面额|每张|一张)[是为：: ]*(\d+(?:\.\d+)?)/)?.[1]||s.match(/(\d+(?:\.\d+)?)元(?:的)?(?:无门槛|满减|优惠|代金)?券/)?.[1]
  f.发放数量||=s.match(/(\d+)张/)?.[1]
  const minimum=manJian?.[1]||s.match(/(?:满|门槛)[为是：: ]*(\d+(?:\.\d+)?)/)?.[1]
  if(/无(?:使用)?门槛|不限消费金额|不设门槛|没有门槛/.test(s)||minimum!=null&&+minimum===0)f['使用门槛（元）']=+minimum>0?'需核对':'无门槛'
  else if(minimum)f['使用门槛（元）']=minimum
  f.有效天数||=s.match(/(?:有效(?:期|天数)?|领后)[为是：: ]*(\d+)天/)?.[1]
  f.发放渠道||=s.match(/渠道[为是：: ]*(?!待定|未知|未定|不确定)([^，,。；;？?\s]+)/)?.[1]||s.match(/(?:通过|经由|在)([^，,。；;\s]{2,12}?)(?:渠道)?(?:发放|发券|派发)/)?.[1]
 }
 if(type==='receipt'){
  const id=s.match(/TR-\d{8}-\d{3,}/i)?.[0]
  if(id)f.出差单号=id.toUpperCase()
 }
 if(type==='plane'||type==='cal'){
  const date2=/(?:至|到|—|~|和|、)\s*(?:[上下本这]*(?:周|星期|礼拜)|\d|今天|明天|后天)/.test(s)?parsedDates[1]:/[日号](?:回|返|结束)/.test(s)?parsedDates[1]:null
  if(date)f.开始日期=date
  if(date2)f.结束日期=date2
  else if(date&&type==='plane'&&/当天往返|当日往返|当天来回|当天回|当日回/.test(s))f.结束日期=date
  else if(date&&duration)f.结束日期=add(date,Math.ceil(duration)-1)
  if(type==='cal'&&date&&!duration&&!date2&&!f.结束日期&&/今天|明天|后天/.test(s)&&!/[半至到]|开始/.test(s)){f.结束日期=date;f.请假天数='1'}
  if(type==='cal'&&duration)f.请假天数=String(duration)
  if(type==='plane'&&date&&date===f.结束日期)f['每晚住宿预算（元）']='0'
  if(type==='plane'&&duration)f.计划天数=String(duration)
  const reason=s.match(/(?:事由|(?<!超标)原因|因为|用于)[为是：: ]*([^，,；;\n。]+)/)?.[1]||s.match(/(?:拜访|见客户|参加|洽谈|去医院|看病|探亲|陪护|处理私事|就医|开会|培训|去银行|处理家事|家里装修|家里有急事|感冒发烧|发烧肺炎)[^，,；;\n。]*/)?.[0]
  if(type==='cal'){
   f.假期类型=s.match(/年假|事假|病假|调休/)?.[0]||f.假期类型
   const span=leaveSpan(f.开始日期,f.结束日期)
   if(f.假期类型==='年假'&&span&&span.weekdays<span.days&&duration===span.days&&!/实际(?:扣|请)|扣除|扣假|工作日|排班确认/.test(s))delete f.请假天数
   const subject=patientFor(s)
   const care=s.match(/(?:陪同?|带)(?:家人|父母|爸爸|妈妈|孩子|母亲|父亲|亲属)(?:去)?(?:医院)?(?:复查|复诊|看病|就诊|体检)/)?.[0]
   if(care&&f.假期类型!=='病假')f.请假事由=care
   else if(subject.kind==='care'&&subject.relative&&f.假期类型!=='病假'&&!f.请假事由)f.请假事由='照顾'+subject.relative
   else if(reason&&!/没去医院/.test(reason))f.请假事由=reason.split(/想请|帮我|先别/)[0]
   if(!f.请假事由&&/(?:旅游|旅行|度假|搬家)/.test(s))f.请假事由=s.match(/(?:旅游|旅行|度假|搬家)/)[0]
  }else{
   const city=s.match(/(?:飞往|飞去|直飞|飞(?!机|行|票)|抵达|前往|去(?!给|为)|到(?![本这上下]*(?:周|星期|礼拜)))(?:了?一?趟|了)?\s*([\u4e00-\u9fa5]{2,6}?)(?=当天|当日|往返|住|坐|差旅|预算|高铁|飞机|\d|出差|拜访|参加|开会|见客户|洽谈|做|给|[，,；;。\s]|$)/)?.[1]||s.match(/^([\u4e00-\u9fa5]{2,4})出差/)?.[1]
   if(city&&!/我要|申请|提交|安排|计划|帮我|明天|周[一二三四五六日天]/.test(city))f.目的地=city.replace(/市$/,'')
   if(reason)f.出差事由=reason
   else{
    const taskReason=s.match(/给[\u4e00-\u9fa5A-Za-z0-9]{1,16}(做[^，,；;\n。]{2,20})/)?.[1]
    if(taskReason)f.出差事由=taskReason
   }
   const target=s.match(/(?:拜访|见客户)(?:客户)?([^，,；;。\s]{2,24}?)(?=谈|洽谈|参加|做|沟通|[，,；;。\s]|$)/)
   if(target&&target[1]!=='客户')f.拜访对象=target[1]
   f.超标说明||=s.match(/超标(?:原因|说明)[为是：: ]*([^，,；;。]+)/)?.[1]
   const mode=s.match(/高铁|飞机|机票/)
   if(mode)f.交通方式=mode[0]==='机票'?'飞机':mode[0]
   for(const [key,re] of [['往返交通预算（元）',/(?:往返|来回)(?:高铁|机票|飞机|车票|交通)?(?:预算|一共|总共|共计|共|合计)?[：: ]*(\d+(?:\.\d+)?)/],['每晚住宿预算（元）',/(?:(?:酒店|住宿)?每晚(?:住宿)?|住宿每晚)(?:预算)?[：: ]*(\d+(?:\.\d+)?)/]]){
    const x=s.match(re);if(x)f[key]=x[1]
   }
   const dailyTaxi=s.match(/每天(?:市内交通|打车)(?:预算)?[：: ]*(\d+(?:\.\d+)?)|(?:市内交通|打车)每天(?:预算)?[：: ]*(\d+(?:\.\d+)?)/)
   const spanDays=f.开始日期&&f.结束日期&&f.结束日期>=f.开始日期?1+(Date.parse(f.结束日期)-Date.parse(f.开始日期))/86400000:0
   if(dailyTaxi&&spanDays>0){
    f['市内交通预算（元）']=String(Math.round(Number(dailyTaxi[1]||dailyTaxi[2])*spanDays*100)/100)
   }else{
    const x=s.match(/市内交通(?:预算|共)?[填为：: ]*(\d+(?:\.\d+)?)/)
    if(x)f['市内交通预算（元）']=x[1]
   }
  }
 }
 if(type==='seal'){
  f.对方单位=f.对方单位||s.match(/对方(?:单位)?[是为：:\s]*([^，,；;。\s]+)/)?.[1]
  f.合同名称=f.合同名称||s.match(/《([^》]+)》/)?.[1]
  f.法务审核编号=s.match(/LGL-[\w-]+/)?.[0]
  f.印章类型=s.match(/合同专用章|公章|财务专用章/)?.[0]
  const copies=n(s.replace(/(?:申请|办|准备|有)一份(?=合同|《)/g,'').match(/([一两二三四五六七八九十]|\d+)份/)?.[1]);if(copies)f.份数=String(copies)
  const cost=s.match(/(\d+(?:\.\d+)?)\s*(万?)\s*元/);if(cost)f['合同金额（元）']=String(Number(cost[1])*(cost[2]?10000:1))
 }
 if(type==='book')f.制度问题=s
 if(type==='doc'||type==='spark'){
  const q=s.match(/(20\d\d)(?:年?第?|Q)([1234一二三四])(?:季度)?/i);if(q)f.统计季度=q[1]+'Q'+n(q[2])
 }
 const rows=type==='receipt'?invoices(s,today):[]
 const originalRows=JSON.stringify(rows)
 if(type==='receipt'&&model.task==='receipt'&&Array.isArray(model.fields?.票据)){
  for(const [i,row] of model.fields.票据.slice(0,60).entries()){
   if(!row||typeof row!=='object')continue
   const dest=rows[i]??={}
   for(const k of billKeys){
    const v=String(row[k]??'').trim()
    if(k!=='抬头'&&!dest[k]&&v&&s.includes(v)&&v.length<=120)dest[k]=v
   }
  }
 }
 const own=new Set(Object.keys(f).filter(k=>f[k]))
 if(type===model.task){
  for(const k of keys[type].map(clean)){
   const v=model.fields?.[k]
   if(type==='cal'&&k==='请假天数'&&f.假期类型==='年假')continue
   if(type==='discount'&&k==='客户名称'&&/打(?:个)?\s*\d+(?:\.\d+)?折|^(?:给)?客户$/.test(v))continue
   if(type==='discount'&&k==='产品名称'&&!productName(s))continue
   if(!f[k]&&(typeof v==='number'||typeof v==='string')&&s.includes(String(v))&&String(v).length<=240)f[k]=String(v)
  }
 }
 const complexBill=type==='receipt'&&(
   (s.match(/TR-\d{8}-\d{3,}/gi)||[]).length>1||
   (s.match(/\d\s*元/g)||[]).length>rows.length||
   (s.match(/票号|行程单号/g)||[]).length>rows.length||
   (s.match(/酒店|住宿(?!晚数)|高铁|机票|火车票|打车|出租车|城市间交通|市内交通/g)||[]).length>rows.length)
 const ambiguous=(type==='cal'&&['care','unclear'].includes(patientFor(s).kind))||(['plane','cal'].includes(type)&&parsedDates.length>2)||complexBill||originalRows!==JSON.stringify(rows)||/半天|改为|不是|改成|大约|预计|或[者是]?|大概|可能|暂定|不确定|待定|差不多|左右|明后天|再说|约为|也许/.test(s)||match.length!==1
 const eligible=!['coupon','discount'].includes(type)&&!forced&&s.length<1000&&rows.length<=6&&!/[“”「」]/.test(s)&&explicit&&!ambiguous&&!negative&&!query&&keys[type].filter(k=>!k.endsWith('?')).every(k=>own.has(k))&&!Object.keys(f).some(k=>f[k]&&!own.has(k))
 const form={kind:'form',type,fields:f,rows:rows.length?rows:[{}],text:text.trim(),ambiguous}
 return {...form,auto:!!(eligible&&Object.hasOwn(codes,type)&&!Object.keys(inspect(form,today).errors).length)}
}

export const codes={receipt:'TRAVEL_EXPENSE',plane:'TRIP',cal:'LEAVE',seal:'SEAL',discount:'DISCOUNT',coupon:'COUPON'}
export const options={'交通方式':['飞机','高铁','其他'],'假期类型':['年假','病假','事假','调休'],'费用类型':['城市间交通','住宿','市内交通'],'印章类型':['合同专用章']}
const money=/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/
export function inspect(form,today,profile={}){
 const {type,fields:f,rows=[]}=form
 if(!Object.hasOwn(codes,type)||!f||typeof f!=='object'||!Array.isArray(rows))throw Error('无效申请')
 const errors={},data={}
 function validate(list,obj,prefix=''){
  for(const item of list){
   const k=clean(item),v=obj[k],loc=prefix+k
   if(v==null||v===''){
    if(!item.endsWith('?')&&!(k==='住宿晚数'&&obj.费用类型!=='住宿'))errors[loc]='待填写'
    continue
   }
   if(typeof v!=='string'||!v.trim()||v.length>500||/[\u0000-\u001f\u2028\u2029\u202a-\u202e\u2066-\u2069]/.test(v)){errors[loc]='请核对内容';continue}
   if(options[k]&&!options[k].includes(v))errors[loc]='请选择'
   if(k.endsWith('日期')&&(!/^\d{4}-\d\d-\d\d$/.test(v)||add(v,0)!==v))errors[loc]='请核对日期'
   if(type==='coupon'&&k==='使用门槛（元）'&&v==='无门槛')continue
   if(k.endsWith('（元）')&&!(dayTrip&&k==='每晚住宿预算（元）')&&(!money.test(v)||+v<=0))errors[loc]='请填正数，最多两位小数'
   if(['住宿晚数','份数'].includes(k)&&!/^[1-9]\d{0,2}$/.test(v))errors[loc]='请填正整数'
  }
 }
 const dayTrip=type==='plane'&&!!f.开始日期&&f.开始日期===f.结束日期
 validate(keys[type],dayTrip?{...f,'每晚住宿预算（元）':'0'}:f)
 let amount=null
 if(type==='plane'||type==='cal'){
  const diff=(Date.parse(f.结束日期)-Date.parse(f.开始日期))/86400000
  if(diff<0)errors.结束日期='不能早于开始日期'
  if(f.开始日期&&f.开始日期<today)errors.开始日期='请核实申请日期'
  Object.assign(data,{start_date:f.开始日期,end_date:f.结束日期})
  if(type==='plane'){
   if(f.开始日期===today)errors.开始日期='出发前至少一天申请'
   Object.assign(data,{destination:f.目的地,purpose:f.出差事由,transport_mode:f.交通方式,transport_budget:+f['往返交通预算（元）'],lodging_per_night:dayTrip?0:+f['每晚住宿预算（元）'],nights:diff,local_transport_budget:+f['市内交通预算（元）']})
   if(f.拜访对象)data.visit_target=f.拜访对象
   if(f.超标说明)data.over_standard_reason=f.超标说明
   if(!/^P1\d/.test(profile.职级||'')&&data.local_transport_budget>(diff+1)*150)errors['市内交通预算（元）']='超出每天 150 元的预算'
   amount=data.transport_budget+data.lodging_per_night*diff+data.local_transport_budget
  }else{
   Object.assign(data,{leave_type:f.假期类型,reason:f.请假事由,days:+f.请假天数})
   if(f.请假天数&&(!/^\d+(?:\.5)?$/.test(f.请假天数)||data.days<=0||data.days>diff+1))errors.请假天数='请核对天数与假期范围'
   if(profile.假期余额?.[f.假期类型]!=null&&data.days>Number(profile.假期余额[f.假期类型]))errors.请假天数='余额不足'
   if(f.假期类型==='病假'&&data.days>=2&&!f.医院证明)errors.医院证明='病假两天起须提供证明'
   const conflict=sickLeaveConflict(f)
   if(conflict)errors.请假事由=conflict
   if(f.医院证明)data.medical_cert=f.医院证明
  }
 }else if(type==='discount'){
  const rate=+f.申请折扣
  if(f.申请折扣&&(!money.test(f.申请折扣)||rate<7||rate>10))errors.申请折扣='请填 7 到 10 之间的折数'
  Object.assign(data,{customer_name:f.客户名称,product:f.产品名称,list_price:+f['标准报价（元）'],discount:rate,reason:f.申请理由})
  amount=Math.round(Math.round(data.list_price*100)*Math.round(rate*100)/1000)/100
 }else if(type==='coupon'){
  Object.assign(data,{campaign_name:f.活动名称,face_value:+f['单张面额（元）'],quantity:+f.发放数量,valid_days:+f.有效天数})
  if(f.发放渠道)data.channel=f.发放渠道
  if(f['使用门槛（元）']&&!errors['使用门槛（元）']&&f['使用门槛（元）']!=='无门槛')data.threshold=+f['使用门槛（元）']
  if(data.face_value>100)errors['单张面额（元）']='面额上限 100 元'
  if(f.发放数量&&!/^[1-9]\d{0,7}$/.test(f.发放数量))errors.发放数量='请填正整数'
  if(f.有效天数&&(!/^[1-9]\d?$/.test(f.有效天数)||data.valid_days>30))errors.有效天数='请填 1 到 30 天'
  amount=Math.round(data.face_value*100)*data.quantity/100
 }else if(type==='seal'){
  if(f.法务审核编号&&!/^LGL-[\w-]+$/.test(f.法务审核编号))errors.法务审核编号='请填 LGL- 开头的编号'
  Object.assign(data,{doc_name:f.合同名称,doc_type:'合同',counterparty:f.对方单位,contract_amount:+f['合同金额（元）'],seal_type:f.印章类型,legal_review_no:f.法务审核编号,copies:+f.份数})
  amount=data.contract_amount
 }else{
  if(!/^TR-\d{8}-\d{3,}$/.test(f.出差单号||''))errors.出差单号='请选择本人已通过的原单'
  if(!rows.length||rows.length>60)errors.票据='需要 1–60 张票据'
  data.trip_no=f.出差单号
  if(f.报销说明)data.description=f.报销说明
  if(f.超标审批单号)data.over_standard_approval_no=f.超标审批单号
  const invoices=new Set(),byDay={}
  let cents=0
  data.items=rows.map((r,i)=>{
   const p=i+'.'
   validate(billKeys,r,p)
   const amt=Math.round(+r['金额（元）']*100)
   cents+=amt
   if(r.票号&&invoices.has(r.票号.trim().toUpperCase()))errors[p+'票号']='重复票号'
   if(r.票号)invoices.add(r.票号.trim().toUpperCase())
   if(r.抬头&&r.抬头!=='云帆科技有限公司')errors[p+'抬头']='请核对发票抬头'
   if(r.日期>today)errors[p+'日期']='请核对票据日期'
   if(r.费用类型==='市内交通'&&r.日期){
    byDay[r.日期]=(byDay[r.日期]||0)+amt
    if(!/^P1\d/.test(profile.职级||'')&&byDay[r.日期]>15000)errors[p+'金额（元）']='当日合计超出 150 元'
   }
   return {type:r.费用类型,date:r.日期,amount:amt/100,invoice_no:r.票号,invoice_title:r.抬头,...(r.费用类型==='住宿'?{nights:+r.住宿晚数}:{})}
  })
  amount=cents/100
  if(amount>50000)errors.票据='超过单张报销限额，请联系财务'
 }
 return {errors,amount:Number.isFinite(amount)?Math.round(amount*100)/100:null,args:{form_code:codes[type],data}}
}
export function tripsFor(rows){
 return rows.filter(a=>a.form_code==='TRIP'&&a.status==='已通过'&&a.reimbursed===false&&!rows.some(b=>b.form_code==='TRAVEL_EXPENSE'&&b.trip_no===a.application_no&&['审批中','已通过'].includes(b.status)))
}
