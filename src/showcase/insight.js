(() => {
 const root=document.getElementById('warm-cinema-full');
 const hint=document.createElement('aside');
 hint.id='interview-hint';hint.style.display='none';
 hint.innerHTML='<small></small><strong></strong><i></i>';root.append(hint);
 const [label,word,line]=hint.children;
 const cues=[
 [29.4,32.7556,'预算 200 元','美食盲盒'],
 [32.7556,34.7016,'菜品未知','未知感'],
 [34.7016,37.1016,'老板选菜','规则'],
 [37.1016,39.6222,'等菜揭晓','期待'],
 [39.6222,41.8222,'未知 · 规则 · 期待','选题框架'],
 [41.8222,45.93,'同一个框架','换成穿搭'],
 [45.93,48.30,'进服装店','预算 500 元'],
 [48.30,53.23,'自己不挑','老板来搭'],
 [53.23,57.6889,'穿完以后','观众打分']];
 const ease=x=>1-(1-Math.max(0,Math.min(1,x)))**3;
 let previous;
 function paint(t){
   const cue=cues.find(([a,b])=>t>=a&&t<b);
   if(!cue){hint.style.opacity='0';return}
   const [a,b,l,w]=cue;
   if(previous!==cue){previous=cue;label.textContent=l;word.textContent=w}
   const enter=ease((t-a)/.38);
   hint.style.opacity=String(enter*Math.min(1,Math.max(0,(b-t)/.28))**2);
   hint.style.transform='translateX('+(3*(1-enter))+'%)';
   line.style.transform='scaleX('+ease((t-a-.08)/.42)+')';
 }
 const v=document.querySelector('video');
 if(v){
   let raf;
   function tick(){paint(v.currentTime);if(!v.paused)raf=requestAnimationFrame(tick)}
   function update(){cancelAnimationFrame(raf);tick()}
   for(const event of ['play','seeked','pause','loadeddata'])v.addEventListener(event,update);
   update()
 }else document.addEventListener('cliptime',e=>paint(e.detail));
})();
