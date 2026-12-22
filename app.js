const KEY='qizuo.records.v1'
const label=n=>'ABCD'[Math.floor((n-1)/8)]+String((n-1)%8+1).padStart(2,'0')
const windowSeat=n=>n<=8
const power=n=>[1,2,7,0].includes(n%8)
function read(){
  const data=JSON.parse(localStorage.getItem(KEY)||'[]')
  if(!Array.isArray(data)||!data.every(r=>r && /^\d{4}-\d\d-\d\d$/.test(r.day)
    && Number.isInteger(r.time)&&slots[r.time] && Number.isInteger(r.room)&&rooms[r.room]
    && Number.isInteger(r.n)&&r.n>=1&&r.n<=32)) throw Error('记录格式异常')
  return data
}
new Vue({
  el:'#app',
  data:{day:dayKey(1),time:2,room:0,n:0,list:[],mine:false,
    light:false,plug:false,msg:'',now:new Date(),pending:null},
  computed:{
    seats(){
      return Array.from({length:32},(_,i)=>{
        const n=i+1
        const busy=occupied(this.day,this.time,this.room,n) ||
          this.list.some(r=>r.day===this.day&&r.time===this.time&&r.room===this.room&&r.n===n)
        const match=(!this.light||windowSeat(n))&&(!this.plug||power(n))
        return {n,busy,match,free:!busy&&match&&!started(this.day,this.time,this.now)}
      })
    },
    available(){return this.seats.filter(s=>s.free).length}
  },
  mounted(){
    this.sync()
    window.addEventListener('storage',()=>{this.sync();this.n=0})
    setInterval(()=>{this.now=new Date()},15000)
  },
  methods:{
    sync(){
      try{this.list=read()}catch{this.msg='本地记录无法读取，请检查浏览器存储。'}
    },
    change(key,value){
      this.pending=null;this[key]=value
      this.n=0
      this.msg=''
      if(key==='day'&&started(value,this.time)){
        const i=slots.findIndex((_,t)=>!started(value,t))
        if(i>=0)this.time=i
      }
    },
    save(next){
      try{
        localStorage.setItem(KEY,JSON.stringify(next))
        this.list=next
        return true
      }catch{this.msg='保存失败，请检查可用空间和存储权限。';return false}
    },
    book(){
      const {day,time,room,n}=this
      this.now=new Date()
      try{this.list=read()}catch{this.msg='无法读取原记录，已停止写入。';return}
      if(!n||!this.seats[n-1].free){this.msg='座位不可用，请重新选择。';return}
      if(conflict(this.list,day,time)){
        this.msg='该时段已有预约，请先取消或换个时段。'
        return
      }
      if(this.save([{day,time,room,n},...this.list])){
        this.n=0
        this.mine=true
        this.msg='预约成功，已保存到本机。'
      }
    },
    cancel(r){
      this.pending=null
      if(started(r.day,r.time)){this.msg='时段已开始，无法取消。';return}
      try{
        const next=read().filter(x=>!(x.day===r.day&&x.room===r.room&&x.time===r.time&&x.n===r.n))
        if(this.save(next))this.msg='预约已取消，座位已释放。'
      }catch{this.msg='读取失败，未取消。'}
    }
  },
  render(h){
    const box=(tag,cls,children)=>h(tag,{class:cls},children)
    const div=(cls,...c)=>box('div',cls,c)
    const btn=(txt,click,cls='',disabled=false,title='')=>
      h('button',{class:cls,attrs:{disabled,title},on:{click}},[txt])
    const nav=div('nav',div('logo',box('b','mark','栖'),'栖座'),
      btn('预约座位',()=>this.change('mine',false),!this.mine?'tab on':'tab'),
      btn('我的预约',()=>this.change('mine',true),this.mine?'tab on':'tab'),
      div('user','个人自习空间'))
    const hero=div('hero',div('eyebrow','QIZUO   /   STUDY SPACE'),
      box('h1','',this.mine?'我的预约':'找个好位置，静心自习。'),
      div('intro',this.mine?'预约记录只保存在当前浏览器中。':'选择未来七天内的自习时段，提前安排学习计划。'))
    const notice=h('div',{class:'msg',attrs:{role:'status'}},this.msg)
    const panel=div('panel filters',
      div('row',box('strong','','区域'),...rooms.map((name,i)=>
        btn(name,()=>this.change('room',i),this.room===i?'active':''))),
      div('row',box('strong','','日期'),...Array.from({length:7},(_,i)=>{
        const d=dayKey(i,this.now)
        return btn((['今天','明天'][i]||'周'+'日一二三四五六'[new Date(d+'T12:00').getDay()])+' '+d.slice(5).replace('-','/'),
          ()=>this.change('day',d),this.day===d?'active':'')
      })),
      div('row',box('strong','','时段'),...slots.map((s,i)=>
        btn(s,()=>this.change('time',i),this.time===i?'active':'',started(this.day,i,this.now)))))
    const map=div('panel map',
      div('line',box('h2','','座位图'),div('count',this.available+' 个可选'),
        btn('靠窗',()=>this.change('light',!this.light),this.light?'active':'chip'),
        btn('带电源',()=>this.change('plug',!this.plug),this.plug?'active':'chip')),
      div('window','采 光 窗'),
      div('grid',...this.seats.map(s=>btn(label(s.n),()=>{this.n=s.n;this.msg=''},
        s.busy?'busy':!s.free?'dim':this.n===s.n?'chosen':'seat',!s.free,
        [windowSeat(s.n)?'靠窗':'内侧',power(s.n)?'带电源':'无电源'].join(' · ')))),
      div('legend','□ 可选　 🟩 已选　 ◼ 已占用　 · 条件不符或已开场'))
    const detail=div('panel detail',box('h2','','预约详情'),div('number',this.n?label(this.n):'待选座'),
      div('info',this.n?(windowSeat(this.n)?'靠窗':'内侧')+(power(this.n)?' · 带电源':' · 无电源'):'请在座位图中选择'),
      ...[['区域',rooms[this.room]],['日期',this.day],['时段',slots[this.time]]].map(([k,v])=>div('line pair',k,box('b','',v))),
      btn('确认预约',this.book,'primary',!this.n||!this.seats[this.n-1].free),
      div('note','同一时段限约一个座位'))
    const records=this.list.map(r=>div('panel record',
      div('number',label(r.n)),div('desc',box('h2','',rooms[r.room]),r.day+'　'+slots[r.time]),
      started(r.day,r.time,this.now)?'已开始或结束':this.pending===r?
        div('',btn('保留',()=>this.pending=null),btn('确认取消',()=>this.cancel(r),'danger')):
        btn('取消预约',()=>this.pending=r,'chip')))
    return div('app',nav,box('main','',[hero,notice,...(this.mine?
      (records.length?records:[div('panel empty','暂无预约　',btn('去选座',()=>this.change('mine',false),'active'))]):
      [panel,div('layout',map,detail)]),div('foot','栖座　/　校园自习室预约演示　·　模拟占用数据，仅本机保存')]))
  }
})

