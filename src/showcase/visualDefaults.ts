export const visualDefaults:Record<string,Record<string,unknown>>={
 'directory-grid-card':{heading:'蓝哥讲选题',headingAccent:'从观众出发',statusPill:'选题拆解',items:[['探店','今天吃什么'],['预算','只花 200 元'],['盲盒','让老板选菜'],['规则','自己不点菜'],['未知','端上来什么'],['期待','等答案揭晓'],['穿搭','换个场景试试'],['视角','观众想看什么']].map(([name,desc],i)=>({num:'0'+(i+1),name,desc}))},
 'screencast-focus-shell':{stepLabel:'探店选题',chapterTitle:'200 元能吃到什么？',progressText:'01 / 03',caption:'让老板来选菜，把答案留到最后。',hintText:'美食盲盒',topicDemo:true,focusXPercent:50,focusYPercent:50},
 'ending-cta-card':{badgeText:'蓝哥 · 选题笔记',headlineLine1:'换到观众这边',headlineAccent:'你想看到最后吗？',actionButtonText:'评论区聊聊',commentKeyword:'你的选题',deliveryNote:'你会怎么拍这家店？',docChecklist:['设置规则','留下未知','揭晓结果']},
 'kinetic-hook-hero':{eyebrow:'美食盲盒 / 探店',focus:'200 元',takeaway:'让老板点菜，会吃到什么？'},
 'layered-architecture-stack':{heading:'探店怎么拍出悬念？',layers:[{title:'预算',detail:'200 元'},{title:'规则',detail:'让老板选菜'},{title:'未知',detail:'会端来什么？'},{title:'期待',detail:'等揭晓'}]},
 'checklist-reveal-card':{heading:'这个选题有看头吗？',stamp:'有悬念',items:[{label:'先给预算',contrast:'随便点菜',cue:.68},{label:'让老板来选',contrast:'自己点菜',cue:1.42},{label:'最后揭晓',contrast:'先说答案',cue:2.16}]},
 'parallax-wall-hero':{title:'观众想看什么？',subtitle:'同一家店，换个问法。',metricLabel:'选题拆解',metricValue:3},
 'versus-split-battle':{heading:'同一家店，两种拍法',leftName:'日常探店',rightName:'美食盲盒',verdict:'让观众也想知道下一道菜。',scoreLabel:'示例评分',footerLabel:'示意评分 · 非实测数据',dimensions:[{label:'规则',left:64,right:94},{label:'未知感',left:82,right:88},{label:'期待感',left:76,right:88}]}
}
