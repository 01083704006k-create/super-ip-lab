import {readFileSync as read,writeFileSync as write} from 'node:fs';
const dir='public/gold/';
const video=read(dir+'clean.mp4').toString('base64');
const html=`<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>SUPER IP LAB</title><style>
:root{--gold:#f6dca6;--line:var(--gold);--ivory:#fffaf0}*{box-sizing:border-box}body{margin:0;background:#111;color:white;font-family:sans-serif}
#viewport{position:relative;margin:auto;width:min(100vw,calc((100dvh - 55px)*.5625));aspect-ratio:9/16;overflow:hidden}
main{position:absolute;width:1080px;height:1920px;transform-origin:0 0;overflow:hidden}video,#look-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#look-layer{background:linear-gradient(#000d,transparent 52%,#000c)}
#micro,#main-title,#topic,#nameplate,.caption{position:absolute;margin:0}#micro{top:245px;left:70px;letter-spacing:5px}
#main-title,#topic,.caption{text-align:center;left:4%;right:4%}#main-title{top:300px}#topic{top:420px}
#nameplate{right:22%;top:58%;text-align:right;font-size:28px}.name{font-size:66px;color:var(--gold)}.brand-code{font-size:15px}
.caption{top:75%;font-size:48px}.accent{color:var(--gold)}#bar{text-align:center;padding:12px}input{width:45vw}
</style></head><body><div id="viewport"><main id="warm-cinema-full">MEDIA<div id="look-layer"></div><div id="micro">SUPER IP LAB</div><h1 id="main-title">如何找到好选题</h1><div id="topic">从观众的好奇心开始</div><aside id="nameplate"><div class="brand-code">CREATOR</div><div class="name">创作者</div><div class="role">视频创作</div><div class="proof">SUPER IP LAB</div></aside><div class="caption"><span class="caption-text">换个角度，<span class="accent">重新提问</span></span></div><div id="end-screen"></div></main></div>
<script>const port=document.querySelector('#viewport');new ResizeObserver(()=>{port.firstChild.style.transform='scale('+port.clientWidth/1080+')'}).observe(port)</script><!--CONTROLS--></body></html>`;
write(dir+'layers-full.html',html.replace('MEDIA','').replace('<!--CONTROLS-->','').replace('background:#111','background:transparent').replace('100dvh - 55px','100dvh'));
write(dir+'全程换色母版.html',html.replace('MEDIA','<video muted playsinline src="data:video/mp4;base64,'+video+'"></video>').replace('<!--CONTROLS-->','<div id="bar"><button>播放 / 暂停</button> <input aria-label="进度" type="range" min="0" max="69.16" step=".01" value="0"></div><script>const movie=document.querySelector("video"),seek=document.querySelector("input");document.querySelector("button").onclick=()=>movie.paused?movie.play():movie.pause();movie.ontimeupdate=()=>seek.value=movie.currentTime;seek.oninput=()=>movie.currentTime=+seek.value</script>'));
