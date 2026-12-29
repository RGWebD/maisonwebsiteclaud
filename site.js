const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t),span=(t,a,b)=>ease(clamp((t-a)/(b-a)));

/* intro */
new Promise(done=>{if(!root.classList.contains('intro'))return done();
  const evs=['keydown','wheel','touchmove','pointerdown'];let over=false;
  const end=()=>{if(over)return;over=true;root.classList.remove('intro','in-skip');evs.forEach(n=>removeEventListener(n,skip));done()};
  const skip=()=>{root.classList.add('in-skip');setTimeout(end,250)};
  evs.forEach(n=>addEventListener(n,skip,{passive:true}));$('.in-x').addEventListener('click',skip);
  $('.opening').addEventListener('animationend',e=>{if(e.animationName==='op-gone')end()});setTimeout(end,6000)});

/* header + menu */
const top_=$('.top'),menu=$('.menu'),sheet=$('.sheet');let lastY=scrollY;
const shut=(back)=>{root.classList.remove('open');menu.setAttribute('aria-expanded','false');document.body.style.overflow='';if(back)menu.focus()};
menu.addEventListener('click',()=>{if(root.classList.contains('open'))return shut();root.classList.add('open');menu.setAttribute('aria-expanded','true');document.body.style.overflow='hidden'});
sheet.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('open'))shut(true)});
matchMedia('(min-width:1081px)').addEventListener('change',e=>e.matches&&shut());
const headGate=$('.walk')||$('.scene');
const head=()=>{const y=scrollY,past=y>(headGate?headGate.offsetTop+headGate.offsetHeight-90:0);top_.classList.toggle('solid',past);
  if(Math.abs(y-lastY)>6){top_.classList.toggle('away',y>lastY&&y>160);lastY=y}};
top_.addEventListener('focusin',()=>top_.classList.remove('away'));

/* the walk through the glass: an arched window opens in the house and grows until you are standing in the garden */
const walk=$('.walk');
if(walk&&!calm)(()=>{
  const stage=$('.stage'),glass=$('.glass'),gi=$('.glass img'),rim=$('.rim'),one=$('.say.one'),two=$('.say.two'),sb=$('.shade.b');let W,H,cur=0,live=false,raf=0,ready=false;gi.decode().catch(()=>{}).then(()=>{ready=true;draw(cur)});
  const draw=t=>{const p=span(t,.12,.74),tall=H>W,cx=W*.5,w0=tall?W*.5:H*.46,h0=tall?H*.34:H*.62,w=w0+(W-w0)*p,h=(h0+(H-h0)*p)*ease(clamp((t-.07)/.16)),x=cx-w/2,r=(w/2)*(1-span(t,.4,.76)),y=H-h;
    const on=ready&&t>.075;glass.style.visibility=rim.style.visibility=on?'visible':'hidden';
    glass.style.clipPath=`inset(${y}px ${W-x-w}px 0 ${x}px round ${r}px ${r}px 0 0)`;
    rim.style.cssText+=`;left:${x-3}px;top:${y-3}px;width:${w+6}px;height:${h+6}px;border-radius:${r+3}px ${r+3}px 0 0`;
    gi.style.transform=`scale(${1.05-.05*p})`;
    const o=1-span(t,.03,.14);one.style.opacity=o;one.style.visibility=o<.02?'hidden':'visible';one.style.transform=`translateY(${-(1-o)*50}px)`;
    const q=span(t,.68,.82);two.style.opacity=q;two.style.visibility=q<.02?'hidden':'visible';two.style.transform=`translateY(${(1-q)*50}px)`;sb.style.opacity=q};
  const target=()=>clamp((scrollY-walk.offsetTop)/(walk.offsetHeight-H));
  const loop=()=>{raf=0;const t=target();cur+=(t-cur)*.16;const still=Math.abs(t-cur)<.0004;if(still)cur=t;draw(cur);if(live&&!still)raf=requestAnimationFrame(loop)};
  const kick=()=>{if(live&&!raf)raf=requestAnimationFrame(loop)};
  const fit=()=>{W=stage.clientWidth;H=stage.offsetHeight;draw(cur)};
  new IntersectionObserver(e=>{live=e[0].isIntersecting;kick()}).observe(walk);
  addEventListener('scroll',kick,{passive:true});addEventListener('resize',fit);fit();cur=target();draw(cur);
})();

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.18});
/* photo wall: tiles flip on a computer; phones and tablets get one plain fade. Either way the photo is loaded and decoded first. */
const oneFade=matchMedia('(max-width:760px),(hover:none)').matches;
$$('.pic').forEach(p=>{const v=document.createElement('span');v.className='veil';v.setAttribute('aria-hidden','true');const r=p.getBoundingClientRect(),n=oneFade?1:Math.max(1,Math.round(r.width/110)),m=oneFade?1:Math.max(1,Math.round(r.height/110));if(oneFade)p.classList.add('fade');
  v.style.cssText=`--tx:${n};--ty:${m}`;for(let i=0;i<n*m;i++){const t=document.createElement('i');t.style.setProperty('--d',(i%n+(i/n|0))*85+Math.random()*90|0);v.append(t)}p.append(v)});
$$('.see').forEach(e=>io.observe(e));
const early=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;early.unobserve(e.target);const im=$('img',e.target);im.loading='eager';try{await im.decode()}catch{}io.observe(e.target)}),{rootMargin:'1400px 0px'});
$$('.pic').forEach(e=>early.observe(e));

/* photo viewer */
const box=$('.box');if(box){const pics=$$('.pic'),im=$('img',box);let i=0;const show=n=>{i=(n+pics.length)%pics.length;const s=$('img',pics[i]);im.src=s.dataset.full;im.alt=s.alt};
  pics.forEach((p,n)=>p.addEventListener('click',()=>{show(n);box.showModal()}));
  box.addEventListener('click',e=>{const d=e.target.dataset.go;if(d)show(i+ +d);else if(e.target!==im)box.close()});
  box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)})}

/* petals */
$$('canvas.petals').forEach(c=>{if(calm)return;const x=c.getContext('2d');let ps=[],w,h,on=false,raf;const cols=['#d81f6a','#e8508c','#b8145a','#f08fb4'];
  const size=()=>{w=c.clientWidth;h=c.clientHeight;c.width=w*Math.min(2,devicePixelRatio);c.height=h*Math.min(2,devicePixelRatio);x.setTransform(c.width/w,0,0,c.height/h,0,0);ps=Array.from({length:w<700?20:44},()=>({x:Math.random()*w,y:Math.random()*h,s:4+Math.random()*9,a:Math.random()*7,v:.35+Math.random()*.8,r:Math.random()*.03-.015,f:Math.random()*7,c:cols[Math.random()*4|0]}))};
  const tick=()=>{x.clearRect(0,0,w,h);for(const p of ps){p.f+=.022;p.y+=p.v;p.x+=Math.sin(p.f)*.7+.25;p.a+=p.r;if(p.y>h+12){p.y=-12;p.x=Math.random()*w}if(p.x>w+12)p.x=-12;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(1,.35+.6*Math.abs(Math.sin(p.f*.8)));x.fillStyle=p.c;x.globalAlpha=.88;x.beginPath();x.moveTo(0,-p.s);x.bezierCurveTo(p.s,-p.s*.7,p.s*.8,p.s*.7,0,p.s);x.bezierCurveTo(-p.s*.8,p.s*.7,-p.s,-p.s*.7,0,-p.s);x.fill();x.restore()}raf=on&&requestAnimationFrame(tick)};
  size();addEventListener('resize',size);new IntersectionObserver(e=>{const n=e[0].isIntersecting;if(n&&!on){on=true;tick()}else if(!n){on=false;cancelAnimationFrame(raf)}}).observe(c)});

/* light desk: re-lights the cool light in the real photo, leaves the lamps and doorways alone */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);let light='#3a63ff',lightName='';
$$('.after').forEach(sec=>{const c=$('canvas',sec),im=$('img',sec);if(!c)return;let gl,u={},col=rgb(light),to=[...col],raf=0,on=false,auto=!calm,px=[.5,.6],pt=[.5,.6],ai=0,last=0;
  const radios=$$('input[type=radio]',sec);
  const init=()=>{gl=c.getContext('webgl',{alpha:false,antialias:false});if(!gl)return;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
    gl.attachShader(p,sh(35633,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p,sh(35632,`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec3 c;uniform vec2 r,m;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float ia=1400./881.,sa=r.x/r.y;vec2 q=v;if(sa>ia){q.y=(v.y-.5)*ia/sa+.5;}else{q.x=(v.x-.5)*sa/ia+.5;}
vec3 o=texture2D(t,vec2(q.x,1.-q.y)).rgb;float l=max(o.b,max(o.r,o.g));float cool=smoothstep(.02,.22,o.b-o.r*.86);
float d=distance((v-m)*vec2(sa,1.),vec2(0.));float beam=1.+.55*exp(-d*d*5.);
float lum=dot(o,vec3(.30,.38,.32));vec3 k=c*(l*1.12)*beam;k=mix(k,vec3(1.),pow(lum,2.4)*.72);
vec3 f=mix(o,k,cool);f+=(h(gl_FragCoord.xy+s)-.5)*.035;gl_FragColor=vec4(f,1.);}`));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,35714)){gl=null;return}gl.useProgram(p);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');const loc=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,5126,false,0,0);
    for(const n of 'crms')u[n]=gl.getUniformLocation(p,n);gl.bindTexture(3553,gl.createTexture());gl.texImage2D(3553,0,6408,6408,5121,im);[[10242,33071],[10243,33071],[10241,9729],[10240,9729]].forEach(a=>gl.texParameteri(3553,...a));size();c.classList.add('on')};
  const size=()=>{if(!gl)return;const d=Math.min(1.5,devicePixelRatio);c.width=c.clientWidth*d;c.height=c.clientHeight*d;gl.viewport(0,0,c.width,c.height);gl.uniform2f(u.r,c.width,c.height)};
  const pick=(r,user)=>{to=rgb(r.value);if(!user)return;auto=false;light=r.value;lightName=r.dataset.name;root.style.setProperty('--uplight',light);dispatchEvent(new Event('relight'));const f=$('#colour');if(f)f.value=lightName};
  radios.forEach(r=>r.addEventListener('change',()=>{pick(r,true);kick()}));
  const loop=n=>{raf=0;if(auto&&n-last>2600){last=n;ai=(ai+1)%radios.length;radios[ai].checked=true;pick(radios[ai])}
    for(let i=0;i<3;i++)col[i]+=(to[i]-col[i])*(calm?1:.05);for(let i=0;i<2;i++)px[i]+=(pt[i]-px[i])*.06;
    if(gl){gl.uniform3fv(u.c,col);gl.uniform2fv(u.m,px);gl.uniform1f(u.s,calm?0:n%997);gl.drawArrays(4,0,3)}if(on&&!calm)raf=requestAnimationFrame(loop)};
  const kick=()=>{if(!raf&&on)raf=requestAnimationFrame(loop)};
  sec.addEventListener('pointermove',e=>{const b=sec.getBoundingClientRect();pt=[(e.clientX-b.left)/b.width,1-(e.clientY-b.top)/b.height]});
  addEventListener('resize',()=>{size();kick()});
  new IntersectionObserver(async e=>{on=e[0].isIntersecting;if(on&&gl===undefined){gl=null;im.loading='eager';try{await im.decode()}catch{return}init()}last=performance.now();kick()},{rootMargin:'200px'}).observe(sec)});

/* seating planner */
const PK=JSON.parse($('#pk')?.textContent||'[]'),money=n=>'$'+String(n).replace(/\B(?=(\d{3})+$)/g,',');
$$('.plan').forEach(sec=>{const rg=$('input[type=range]',sec),cv=$('canvas',sec),x=cv.getContext('2d'),q=s=>$(s,sec);let shown=[],raf=0,on=false;
  const cells=[];for(let r=0;r<6;r++)for(let c=0;c<5;c++)if(!((r===2||r===3)&&(c>=1&&c<=3)))cells.push([c,r]);
  const slots=[...cells.map(([c,r])=>[(c+.5)/5,(r+.5)/6*1])].sort((a,b)=>Math.hypot(a[0]-.5,a[1]-.5)-Math.hypot(b[0]-.5,b[1]-.5));/* 24 tables */
  const N=()=>+rg.value;
  const paint=()=>{raf=0;const S=cv.clientWidth,d=Math.min(2,devicePixelRatio);if(cv.width!==S*d){cv.width=cv.height=S*d}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,S,S);
    x.fillStyle='#6b4a30';const fx=S*.215,fy=S*.352,fw=S*.57,fh=S*.296;x.fillRect(fx,fy,fw,fh);x.strokeStyle='rgb(0 0 0/.22)';x.lineWidth=1;for(let i=1;i<14;i++){x.beginPath();x.moveTo(fx+fw*i/14,fy);x.lineTo(fx+fw*i/14,fy+fh);x.stroke()}
    x.globalAlpha=.38;const lg=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S*.28);lg.addColorStop(0,light);lg.addColorStop(1,'transparent');x.fillStyle=lg;x.fillRect(fx,fy,fw,fh);x.globalAlpha=1;
    x.fillStyle='rgb(255 255 255/.85)';x.font=`600 ${Math.max(13,S*.026)}px Figtree,sans-serif`;x.textAlign='center';x.fillText('Dance floor',S/2,S/2+4);
    let busy=false;const n=N(),per=n>240?Math.ceil(n/24):10;
    slots.forEach(([a,b],i)=>{const seats=clamp(n-i*per,0,per),t=seats>0?1:0;shown[i]=shown[i]??0;const df=t-shown[i];if(Math.abs(df)>.004){shown[i]+=calm?df:df*.16;busy=true}else shown[i]=t;const k=shown[i];if(k<.01)return;
      const cx=a*S,cy=b*S,R=S*.043*k;for(let s=0;s<per;s++){if(s>=seats)continue;const an=s/per*6.283-1.57,X=cx+Math.cos(an)*R*1.42,Y=cy+Math.sin(an)*R*1.42;x.save();x.translate(X,Y);x.rotate(an);x.fillStyle='#c99a45';x.fillRect(-R*.17,-R*.24,R*.4,R*.48);x.fillStyle='#fdf8ea';x.fillRect(-R*.17,-R*.18,R*.27,R*.36);x.restore()}
      x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle='#fbfaf4';x.fill();x.beginPath();x.arc(cx,cy,R*.36,0,7);x.fillStyle=lightName?light:'#b3165a';x.fill();x.beginPath();x.arc(cx-R*.1,cy-R*.1,R*.16,0,7);x.fillStyle='rgb(255 255 255/.55)';x.fill()});
    if(busy&&on)raf=requestAnimationFrame(paint)};
  const kick=()=>{if(!raf&&on)raf=requestAnimationFrame(paint)};
  const set=()=>{const n=N(),day=q('input[name=day]:checked').value,p=PK.find(p=>n<=p.max),per=n>240?Math.ceil(n/24):10,t=Math.ceil(n/per);rg.style.setProperty('--v',(n-10)/240*100+'%');
    q('.n').textContent=n;q('.t').textContent=`guests, ${t} ${t>1?'tables':'table'}`;rg.setAttribute('aria-valuetext',`${n} guests at ${t} tables`);
    q('.pn').textContent=p?p.name:'A quote made for you';q('.price').textContent=p?money(p[day]):'Let’s talk';
    q('.pd').textContent=p?`For up to ${p.max} guests on a ${day==='wd'?'weekday':'weekend'}.`:'Larger parties seat up to 250 banquet style. Josephine will price it with you.';
    q('.inc').replaceChildren(...(p?p.inc:['Two banquet rooms','Garden and courtyard','Catering, plated or buffet','Décor and lighting']).map(s=>Object.assign(document.createElement('li'),{textContent:s})));
    const g=$('#guests');if(g&&!g.dataset.own)g.value=n;kick()};
  rg.addEventListener('input',set);$$('input[name=day]',sec).forEach(r=>r.addEventListener('change',set));addEventListener('relight',kick);addEventListener('resize',kick);
  new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)kick()},{rootMargin:'200px'}).observe(cv);set();document.fonts?.ready.then(kick)});
$('#guests')?.addEventListener('input',e=>e.target.dataset.own=1);

/* enquiry: opens the visitor's own email app, already written */
const form=$('#ask-form');form?.addEventListener('submit',e=>{e.preventDefault();let bad;
  $$('[required]',form).forEach(i=>{const ok=i.checkValidity(),m=$('#'+i.id+'-e');i.setAttribute('aria-invalid',!ok);m.textContent=ok?'':i.type==='email'?'Enter an email address we can reply to.':i.dataset.need;if(!ok&&!bad)bad=i});
  if(bad)return bad.focus();const d=Object.fromEntries(new FormData(form));
  const body=[`Hello Josephine,`,``,`I'd like to check a date at Maison & Jardin.`,``,`Name: ${d.name}`,`Email: ${d.email}`,`Phone: ${d.phone}`,`Occasion: ${d.kind}`,`Date: ${d.date||'Not set yet'}`,`Guests: ${d.guests||'Not sure yet'}`,...(d.colour?[`Light colour we liked: ${d.colour}`]:[]),``,d.note||''].join('\r\n');
  const u=`mailto:josephine.maisonjardin@gmail.com?subject=${encodeURIComponent(`${d.kind}, ${d.date||'date to be set'}`)}&body=${encodeURIComponent(body)}`;
  $('.done').innerHTML='<p><strong>Your email is written.</strong> Press send in your email app and it goes straight to Josephine. If nothing opened, call <a href="tel:+14078624410">(407) 862-4410</a>.</p>';location.href=u});
const dt=$('#date');if(dt)dt.min=new Date().toLocaleDateString('en-CA');
const kind=new URLSearchParams(location.search).get('for'),ks=$('#kind');if(kind&&ks)[...ks.options].forEach(o=>{if(o.value.toLowerCase().startsWith(kind))ks.value=o.value});

addEventListener('scroll',head,{passive:true});addEventListener('resize',head);head();
