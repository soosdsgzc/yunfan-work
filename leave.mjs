// Separate the person requesting time off from the person who needs care.
// Use a bounded subject + predicate match; “我儿子” is not a first-person subject.
const family='小朋友|小宝贝|孙子|孙女|儿子|女儿|孩子|小孩子|小孩儿?|娃娃?|宝宝|宝贝|闺女|儿女|子女|小宝|大宝|二宝|老公|老婆|丈夫|妻子|爱人|对象|配偶|父母|父亲|母亲|老爸|老妈|爸爸?|妈妈?|家人|家属|亲人|老人|爷爷|奶奶|外公|外婆|岳父|岳母|公公|婆婆|哥哥|弟弟|姐姐|妹妹|亲属'
const shortRelative=new RegExp('^(?:是)?(?:我家|我的|我)?(?:'+family+')(?:生病|病了|生病了)?[。！!]*$')
const patient='(?:'+family+'|他|她|病人)'
const symptoms='发着烧|发高烧|病倒|病重|生了场病|挂号|看医生|去医院|生病|病了|患病|身体不适|不舒服|发烧|发热|高烧|感冒|咳嗽|住院|生了病|看病|就医|就诊|手术|受伤|骨折|挂水|输液|复诊|急诊|出院|确诊|发炎|肺炎|流感|腹泻|呕吐|肚子疼'
const modifiers='(?:也|本人|自己|这几天|今天|明天|昨天|昨晚|突然|一直|又|还|都|正在|现在|刚|最近|有点|需要|要|得|了|去|在|做|重|发了|得了|因为|因|也被传染了){0,6}'
const related=new RegExp('('+family+')')
const relativeIll=new RegExp('('+family+')'+modifiers+'(?:'+symptoms+')')
const selfIll=new RegExp('(?:我|本人|自己|员工本人)'+modifiers+'(?:'+symptoms+')|(?:生病|患病|发烧|住院)的是我(?:自己|本人|[，。！？,]|$)')
const care=new RegExp('(?:陪同?|照顾|照看|看护|护理|送|带|带着|陪护|照料)(?:我家|我的|我|家里|生病的)?'+patient+'|陪床|陪诊|陪护|照顾家里人')
const sickLeave=/病假|病休/
const alternative=/事假|年休?假|调休/
const leaveTopic=/事假|病假|病休|请.{0,6}假|休假|什么假|哪种假|哪类假|什么假期|护理假|陪护假|照护假|育儿假/
const inquiry=/能否|能不能|能.{0,8}请|能.{0,6}申请|可以|可否|行不行|如何|怎么|允许|算不算|符合|吗|么|嘛|[?？]/

export function patientFor(input){
 const text=String(input||'').replace(/\s/g,'')
 const relative=relativeIll.exec(text)?.[1]||related.exec(text)?.[1]
 const self=selfIll.test(text)&&!/不是我(?:自己|本人)?(?:生病|病了|发烧|住院)/.test(text)
 const caring=care.test(text)
 if(self||/我和.{1,5}都(?:病了|生病|发烧)/.test(text))return {kind:'self',relative}
 if(relativeIll.test(text)||caring||(relative&&/不是我(?:本人)?(?:生病|病了|发烧|住院)[，,]?是/.test(text))||/生病的是(?:我家|我的|我)?(?:孩子|家人|儿子|女儿)|家里有人生病/.test(text))return {kind:'care',relative}
 if(relative||/家里有人|家里有病人|家里有事|家中有人|家里生病|有人病了|不是我生病/.test(text))return {kind:'unclear',relative}
 return {kind:'unknown'}
}

export function sickLeaveConflict(fields){
 if(fields.假期类型!=='病假')return ''
 const who=patientFor(fields.请假事由)
 if(who.kind==='care')return '事由为照护他人，请核对假期类型。如本人也生病，请说明本人请假原因。'
 if(who.kind==='unclear')return '请说明生病的是本人还是家人。'
 return ''
}

