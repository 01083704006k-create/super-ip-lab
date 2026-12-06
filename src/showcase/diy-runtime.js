(()=>{
 const root=document.getElementById('warm-cinema-full');
 const v=document.querySelector('video');
 const picture=v||window.frameElement?.parentElement.querySelector('canvas');
 const title=document.getElementById('main-title');
 const layer=document.createElement('div');
 layer.id='diy-layer';layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
 root.append(layer);
 const dust=document.createElement('canvas');dust.width=360;dust.height=640;dust.style.cssText='width:100%;height:100%';
 const sweep=document.createElement('div');sweep.style.cssText='position:absolute;inset:-10%;opacity:0';
 layer.append(dust,sweep);
 const ctx=dust.getContext('2d'),grain=document.createElement('canvas');grain.width=grain.height=96;
 const g=grain.getContext('2d'),im=g.createImageData(96,96);
 let seed=781201;for(let i=0;i<im.data.length;i+=4){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;im.data[i]=im.data[i+1]=im.data[i+2]=seed>0?255:0;im.data[i+3]=12}
 g.putImageData(im,0,0);const pattern=ctx.createPattern(grain,'repeat');
 let prefs={},effects=[],time=0,raf=0,active=false;
 function paint(t){
   time=t;
   if(window.lanScene){window.lanScene.time=t;document.dispatchEvent(new Event('lan-frame'))}
   if(prefs.heading==='霓虹呼吸')title.style.setProperty('--glow',(8+6*Math.sin(t*3))+'px');
   if(effects.length){
     ctx.clearRect(0,0,360,640);ctx.save();
     ctx.globalAlpha=(prefs.strength??55)/100;
     if(effects.includes('胶片颗粒')){
       ctx.save();ctx.translate(Math.floor(t*12)*17%96,Math.floor(t*12)*29%96);ctx.fillStyle=pattern;ctx.fillRect(-96,-96,460,740);ctx.restore();
     }
     for(let j=0;j<48;j++){
       const x=j%2?318+(j*17%41):1+j*19%44,y=(640+j*71-t*(9+j%7)+1280)%640;
       if(effects.includes('琥珀光尘')){
         ctx.shadowBlur=5;ctx.shadowColor='#ffba53';ctx.fillStyle='#ffdf9f';ctx.beginPath();ctx.arc(x,y,1.1+.49*Math.cos(j+t),0,Math.PI*2);ctx.fill();
       }
       if(effects.includes('电子脉冲')&&j<15){
         ctx.shadowBlur=4;ctx.shadowColor='#63dfff';ctx.fillStyle='#8ce6ff';ctx.fillRect(x,640-y,1,7+5*Math.sin(j+t*3));
       }
     }
     ctx.restore()
   }
   const item=(prefs.cuts||[]).find(x=>Math.abs(t-x.at)<.36);
   if(active||item){picture.style.transform='';picture.style.filter='';sweep.style.opacity='0'}
   active=!!item;
   if(item){
     const u=(t-item.at)/.36,w=(1-Math.abs(u))**2;
     if(item.name==='甩镜模糊'){
       picture.style.transform='translateX('+(u<0?-1:1)*15*w+'%) scale('+(1+.36*w)+')';
       picture.style.filter='blur('+picture.clientWidth*.015*w+'px)';
     }else if(item.name==='立体翻转'){
       picture.style.transform='perspective('+(picture.clientWidth*2)+'px) rotateY('+(u<0?1:-1)*83*w+'deg)';
     }else{
       sweep.style.opacity=String(Math.cos(u*Math.PI/2)*.75);
       sweep.style.background=item.name==='斜切光刃'?'linear-gradient(112deg,transparent 38%,#aeeaff80 49%,#fff 50%,transparent 51%)':'radial-gradient(ellipse,#ffdf9b,#fc895577 40%,transparent 70%)';
       sweep.style.transform='translateX('+u*90+'%)'
     }
   }
   if(prefs.heading==='流光标题')title.style.backgroundPosition=(100-100*Math.min(1,(t%4)/1.55))+'% 0';
 }
 function set(data){
   prefs=data;effects=prefs.particles||[];
   if(data.visuals?.length||window.lanScene){
     window.lanScene={time,visuals:data.visuals||[],skin:data.skin||'lange-gold'};
     if(!document.getElementById('visual-script')){
       const script=document.createElement('script');script.id='visual-script';
       if(window.__lanCode)script.textContent=window.__lanCode;
       else script.src='../lan-visual.js';
       document.body.append(script)
     }
   }
   dust.hidden=!effects.length;
   title.style.backgroundPosition='';
   root.dataset.heading=prefs.heading||'';
   paint(v?v.currentTime:time)
 }
 const style=document.createElement('style');
 style.textContent=`
 #warm-cinema-full:has(#lan-visual:not([hidden])) :is(#interview-hint,.pip-card,#structure){visibility:hidden!important}
 #warm-cinema-full[data-heading="霓虹呼吸"] #main-title{text-shadow:0 0 var(--glow) var(--gold),0 0 23px var(--gold),0 3px 5px black}
 #warm-cinema-full[data-heading="鎏金浮雕"] #main-title{background:linear-gradient(#fff 12%,var(--gold) 46%,#fff9e9 53%,var(--gold) 78%);background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 3px 0 #50391d) drop-shadow(0 4px 7px #0009)}
 #warm-cinema-full[data-heading="电影描边"] #main-title{color:white;-webkit-text-stroke:7px #171617;paint-order:stroke fill;text-shadow:0 5px 0 #151419}
 #warm-cinema-full[data-heading="双色渐变"] #main-title{background:linear-gradient(110deg,#fff 20%,var(--gold) 70%);background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 3px 6px #0009)}
 
 #warm-cinema-full[data-heading="经典宋体"] #main-title{font-family:BrandSerif,"Songti SC",serif;font-weight:560}
 #warm-cinema-full[data-heading="醒目黑体"] #main-title{font-family:"PingFang SC",sans-serif;font-weight:900;text-shadow:0 5px 0 #111,0 6px 20px #000}
 #warm-cinema-full[data-heading="流光标题"] #main-title{background-image:linear-gradient(110deg,white 34%,var(--gold) 46%,white 50%,var(--gold) 54%,white 66%);background-size:300% 100%;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 3px 8px #0009)}
 `;
 document.head.append(style);
 document.addEventListener('diy',e=>set(e.detail));
 document.addEventListener('cliptime',e=>paint(e.detail));
 function tick(){paint(v.currentTime);if(!v.paused)raf=requestAnimationFrame(tick)}
 if(v)for(const event of ['play','pause','seeked','loadeddata'])v.addEventListener(event,()=>{cancelAnimationFrame(raf);tick()});
 set(JSON.parse(document.getElementById('diy-data')?.textContent||'{}'))
})();
