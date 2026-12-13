import {server,initial,catalog,roles,rules,leaderboardKeys} from './defaults.mjs';
import {$,esc,icon,pixel,toast} from './ui.mjs';
const routes={home:'Home',join:'How to Join',vote:'Voting',tops:'Leaderboards',store:'Store',tutorials:'Tutorials',players:'Online Players',staff:'Team',features:'Server Features',rules:'Server Rules',news:'Announcements',gallery:'Community Gallery',faq:'FAQ',support:'Support'};
let live=initial,route='',page=1,edition='Java',query='',topKey='top-vote',controller,stream,disconnected=false;
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const link=(id,label=routes[id])=>'<a href="#'+id+'">'+label+'</a>';
const discord='<a class="btn discord" target="_blank" rel="noopener noreferrer" href="'+server.discord+'">'+icon('discord')+'Join Discord</a>';
const play='<a class="btn play" href="#join">'+icon('play')+'Play Now</a>';
const menu=(name,keys)=>'<details><summary>'+name+icon('down')+'</summary><div>'+keys.map(id=>link(id)).join('')+'</div></details>';
 $('nav').innerHTML=link('home')+link('join')+link('vote')+link('tops')+link('store')+link('tutorials')+menu('Server',['features','staff'])+link('rules','Rules')+menu('Community',['news','gallery','faq','support']);
$('.actions').innerHTML='<button class="square mobile" aria-label="Menu" aria-expanded="false" data-action="menu">'+icon('menu')+'</button>';
$('#footlinks').innerHTML=['vote','tops','store','tutorials','rules','faq','support','staff','news','gallery'].map(k=>link(k)).join('');
$('.heroActions').innerHTML=play+discord;
const copy=(value,label)=>'<button class="copy" data-copy="'+value+'" aria-label="Copy '+label+'" title="Copy '+label+'">'+value+icon('copy')+'</button>';
$('.address').innerHTML=copy(server.host,'server IP')+'<span>Java + Bedrock</span><span class="heroPresence" id="homePresence" aria-live="polite"><i class="dot"></i><span id="homePresenceLabel">Checking server</span></span>';
$('.homejoin').innerHTML='<div><h2>How to join</h2><p>Choose your edition for the address and connection steps.</p></div><div>'+['Java','Bedrock'].map(k=>'<a class="btn subtle" href="#join" data-platform="'+k+'">'+icon(k==='Java'?'java':'bed')+k+' Edition</a>').join('')+'</div>';
const voteSites=[
 ['TopG','TopG','https://topg.org/minecraft-servers/server-689880'],
 ['Minecraft-MP','Minecraft-MP','https://minecraft-mp.com/server/368212/vote/'],
 ['MinecraftServers.org','MinecraftServers.org','https://minecraftservers.org/server/697445'],
 ['Planet Minecraft','Planet Minecraft','https://www.planetminecraft.com/server/mashmallow-7123234/'],
 ['Minecraft.Buzz','Minecraft.Buzz','https://minecraft.buzz/vote/mashmallow'],
 ['MCVote','MCVote','https://www.mcvote.eu/en']
];
const voteCards=()=>'<div class="voteGrid">'+voteSites.map(([name,label,url],i)=>'<a class="card voteCard" target="_blank" rel="noopener noreferrer" href="'+url+'"><span class="voteRank">0'+(i+1)+'</span><span class="voteCopy"><strong>'+esc(name)+'</strong><small>'+esc(label)+' · vote once daily</small></span><span class="voteArrow" aria-hidden="true">↗</span></a>').join('')+'</div>';
$('.sky').innerHTML=Array.from({length:42},(_,i)=>'<i class="'+(i%4?'spark':'petal')+'" style="left:'+((i*29+12)%99)+'%;top:'+((i*67+8)%91)+'%;--i:'+i+'"></i>').join('')+'<i class="butterfly"></i><i class="butterfly second"></i><i class="orbit"></i>';
const title=s=>'<h2>'+esc(s)+'</h2>';
const details=rows=>rows.map(([k,v])=>'<details class="card"><summary>'+esc(k)+icon('down')+'</summary><p>'+esc(v)+'</p></details>').join('');
const empty=(msg,cta=discord)=>'<div class="card empty">'+icon('star')+'<p>'+msg+'</p>'+cta+'</div>';
const features=ids=>ids.map(i=>{let [t,p,k]=catalog[i];return '<article class="card feature">'+pixel(k)+'<h3>'+esc(t)+'</h3><p>'+esc(p)+'</p></article>'}).join('');
const topLabels={
 'top-vote':['Top Vote','Players with the most community votes','votes'],
 'top-balance':['Top Balance','Players with the highest economy balance','coins'],
 'top-kill':['Top Kills','Players with the most eliminations','kills'],
 'top-death':['Top Deaths','Players with the most deaths','deaths'],
 'top-claim':['Top Claims','Players with the most claimed land','claims']
};
const topNumber=(value,key)=>key==='top-balance'?Number(value).toLocaleString(undefined,{maximumFractionDigits:2}):Number(value).toLocaleString();
const topRows=key=>{
 const rows=Array.isArray(live.leaderboards?.[key])?live.leaderboards[key]:[];
 if(!rows.length)return '<div class="leaderEmpty"><span class="emptyTrophy">✧</span><strong>'+(live.leaderboardsSynced?'No scores recorded yet':'Leaderboard data is not connected')+'</strong><p>'+(live.leaderboardsSynced?'Play, vote and build to appear here.':'Install the configured server stat expansions, then reconnect the bridge.')+'</p></div>';
 return '<ol class="leaderRows">'+rows.map((p,i)=>'<li class="leaderRow"><span class="leaderPlace">'+String(i+1).padStart(2,'0')+'</span><span class="leaderName">'+esc(p.name)+'</span><strong>'+esc(topNumber(p.value,key))+'</strong></li>').join('')+'</ol>';
};
const topBoard=key=>{const label=topLabels[key]||topLabels['top-vote'];return '<article class="card leaderboard leaderboardBoard"><div class="leaderTitle"><span class="leaderIcon">✦</span><div><h2>'+label[0]+'</h2><p>'+label[1]+'</p></div><span class="seasonTag">TOP 10</span></div><div class="leaderboardBody">'+topRows(key)+'</div></article>'};
const topsPage=()=>'<div class="topsIntro"><span class="eyebrow">THE COMMUNITY HALL OF FAME</span><p>Live top 10 rankings from MASHMALLOW SMP server data.</p></div><section class="topsShell"><div class="leaderboardGrid">'+leaderboardKeys.map(topBoard).join('')+'</div><p class="leaderFoot">Vote, balance, kills, deaths and claims refresh from the server bridge every few minutes.</p></section>';
const labelFor=(key,index)=>({ 'top-vote':'Vote','top-balance':'Balance','top-kill':'Kills','top-death':'Deaths','top-claim':'Claims'}[key]||String(index+1));
function updateTop(key){const label=topLabels[key]||topLabels['top-vote'];document.querySelectorAll('.topTab').forEach(x=>x.classList.toggle('active',x.dataset.top===key));if($('#leaderHeading'))$('#leaderHeading').textContent=label[0];if($('#leaderSubtitle'))$('#leaderSubtitle').textContent=label[1];if($('#leaderboardBody'))$('#leaderboardBody').innerHTML=topRows(key)}
function join(){
 let bed=edition==='Bedrock';return '<div class="card instructions"><div class="tabs">'+['Java','Bedrock'].map(v=>'<button aria-pressed="'+(edition===v)+'" data-platform="'+v+'">'+icon(v==='Java'?'java':'bed')+v+' Edition</button>').join('')+'</div><ol><li>Open Minecraft '+edition+' Edition.</li><li>'+(bed?'Select Play, then Servers and Add Server.':'Select Multiplayer, then Add Server.')+'</li><li>Name the server <b>MASHMALLOW SMP</b> and enter these details.</li></ol><div class="values"><div>Server address'+copy(server.host,'server IP')+'</div>'+(bed?'<div>Port'+copy(server.port,'Bedrock port')+'</div>':'')+'</div>'+(bed?'<div class="bedrockNameHint"><span class="bedrockBadge">BEDROCK VOTE NAME</span><strong>Use the dot before your username</strong><code>.mashmallow</code><small>Enter your Bedrock name in this format when voting. Java players use their usual username.</small></div>':'')+'<div class="joinFacts"><span><b>Version</b>Minecraft 26.3+</span><span><b>Access</b>Java, Bedrock and offline-mode players</span></div><p>'+(bed?'Save and join the server. Some consoles restrict external servers.':'Select Done, choose MASHMALLOW SMP and click Join Server.')+'</p>'+discord+'</div>'
}
function rulesPage(){return '<div class="rules">'+[1,0].map(i=>'<section><h2>'+icon(i?'bed':'discord')+(i?'In-game rules':'Discord conduct')+'</h2>'+details(rules[i].map(([k],j)=>[String(j+1).padStart(2,'0')+'   '+k,live.config.descriptions[i][j]]))+'</section>').join('')+'</div><article class="card penalties"><h2>How penalties work</h2><ol>'+['Warning','1-hour mute or jail','24-hour mute or ban','7-day ban','Permanent ban'].map(s=>'<li>'+s+'</li>').join('')+'</ol><strong>Hacking or cheating results in an instant permanent ban.</strong><p>Staff may act immediately on serious violations. To appeal, open a support ticket on Discord.</p>'+discord+'</article>'}
function profiles(list,team=false){
 if(!team)return '<div class="grid people">'+list.map(p=>{const rank=roles.indexOf(p.role),role=p.rank, image=p.skin?'<span class="skin"><img loading="lazy" alt="" src="https://textures.minecraft.net/texture/'+p.skin+'"></span>':'';return '<article class="card person r'+rank+'"><div class="face">'+image+'</div><div><h3>'+esc(p.name)+'</h3>'+(role?'<b class="role">'+esc(role)+'</b>':'')+'<p>Online'+esc(p.platform?' · '+p.platform:'')+'</p></div></article>'}).join('')+'</div>';
 return '<div class="teamRosterGrid">'+list.map(p=>{const rank=Math.max(0,roles.indexOf(p.role)),here=p.here,state=here===true?'online':here===false?'offline':'unknown',label=here===true?'Online':here===false?'Offline':'Status unavailable',avatar=p.skin?'<img loading="lazy" alt="" src="https://textures.minecraft.net/texture/'+esc(p.skin)+'">':'<img loading="lazy" alt="" src="branding/mark.svg">';return '<article class="teamProfile r'+rank+'"><span class="teamAvatar">'+avatar+'</span><div class="teamProfileInfo"><h2>'+esc(p.name)+'</h2><span class="teamRole">'+icon(['crown','code','shield','mod','star','heart','play'][rank]||'star')+esc(p.role)+'</span><div class="teamProfileState"><i class="teamPresenceDot '+state+'"></i><span>'+label+'</span></div></div></article>'}).join('')+'</div>';
}
function teamPage(){
 const synced=live.staffSynced,hasRoster=live.staff.length>0;
 const status=synced?'Roster synced':hasRoster?'Last saved roster':'Roster sync unavailable';
 const body=synced?'':hasRoster?'Names are from the last successful sync.':'Team names will show here after the server bridge syncs.';
 const roster=hasRoster?profiles(live.staff,true):'<section class="teamEmpty"><span class="teamEmptyMark">'+icon('star')+'</span><div><h2>Team roster unavailable</h2><p>Names and roles will appear again when the server bridge reconnects.</p></div>'+discord+'</section>';
 return '<div class="teamBoard"><div class="teamStatusRow"><p>Meet the people who help keep our community friendly.</p><div class="teamSync '+(synced?'isSynced':'')+'"><i></i><span>'+status+(body?'<small>'+body+'</small>':'')+'</span></div></div>'+roster+'</div>'
}
function players(){
 if(!live.publicList)return empty(live.status==='online'?'The player list is private.':'Live player names are unavailable.',link('home'));
 const all=live.players.filter(p=>p.name.toLowerCase().includes(query.toLowerCase())),max=Math.max(1,Math.ceil(all.length/24));
 page=Math.min(page,max);
 return (all.length?profiles(all.slice((page-1)*24,page*24)):empty('No players match this list.',link('home')))+(max>1?'<div class="row pager"><button data-action="prev" '+(page===1?'disabled':'')+'>Previous</button>'+page+' / '+max+'<button data-action="next" '+(page===max?'disabled':'')+'>Next</button></div>':'')
}
function content(){
 const c=live.config;
 if(route==='tops')return topsPage(topKey);
 switch(route){
 case 'features':return '<div class="grid features">'+features(c.features)+'</div>';
 case 'join':return join();
 case 'vote':return '<div class="voteHero"><div><span class="eyebrow">SUPPORT THE COMMUNITY</span><h2>Vote. Earn. Repeat.</h2><p>Choose a site, enter your Minecraft username, and receive a Vote Crate Key in-game. Six sites, one sweet reward.</p></div><span class="voteSpark" aria-hidden="true">✦</span></div><div class="voteLayout"><div>'+voteCards()+'<p class="voteHint">Use your exact in-game name. <b>Bedrock vote name:</b> put a dot before your username, for example <code>.mashmallow</code>.</p></div></div>';
 case 'tops':return '<div class="topsIntro"><span class="eyebrow">THE COMMUNITY HALL OF FAME</span><p>Celebrate the players making their mark on MASHMALLOW SMP.</p></div><section class="topsShell"><div class="topTabs">'+[['top-vote','Vote'],['top-balance','Balance'],['top-kill','Kills'],['top-death','Deaths'],['top-claim','Claims']].map(([k,n],i)=>'<button class="topTab '+(!i?'active':'')+'" data-top="'+k+'">'+n+'</button>').join('')+'</div><div class="card leaderboard"><div class="leaderTitle"><span class="leaderIcon">✦</span><div><h2 id="leaderHeading">Top Vote</h2><p id="leaderSubtitle">Players with the most community votes</p></div><span class="seasonTag">ALL TIME</span></div><div class="leaderEmpty"><span class="emptyTrophy">✧</span><strong>Rankings are warming up</strong><p>Player scores will appear here once server stats are connected.</p></div></div><p class="leaderFoot">Rankings refresh as the server records new stats.</p></section>';
 case 'store':return '<section class="card storeSoon"><span class="storeOrb">✦</span><span class="eyebrow">A LITTLE EXTRA MAGIC</span><h2>Server Store</h2><p>Our store is being prepared. Check back soon for the opening.</p><span class="comingSoon">COMING SOON</span>'+discord+'</section>';
 case 'tutorials':return '<div class="wikiIntro"><p>Helpful player guides from the MASHMALLOW team. Watch a video, view screenshots or follow step by step.</p></div>'+((c.tutorials||[]).length?'<div class="wikiGrid">'+c.tutorials.map(([t,b,m,type])=>'<article class="card wikiCard">'+(m?(type==='video'?'<video controls preload="metadata" src="'+esc(m)+'"></video>':'<img loading="lazy" src="'+esc(m)+'" alt="">'):'')+'<h2>'+esc(t)+'</h2><p>'+esc(b)+'</p></article>').join('')+'</div>':'<div class="tutorialEmpty"><span class="tutorialGlyph">✧</span><h2>New tutorials are on the way</h2><p>Guides will appear here soon.</p></div>');
 case 'rules':return rulesPage();
 case 'staff':return teamPage();
 case 'players':return '<label class="search">Search online players<input type="search" id="search" placeholder="Minecraft username" value="'+esc(query)+'"></label><div id="results">'+players()+'</div>';
 case 'news':return (c.notice?'<article class="card"><h2>Server notice</h2><p>'+esc(c.notice)+'</p></article>':'')+(c.announcements.length?c.announcements.map(([k,v])=>'<article class="card article">'+title(k)+'<p>'+esc(v)+'</p></article>').join(''):empty('No other website announcements yet. Check Discord for community updates.'));
 case 'gallery':return c.gallery.length?'<div class="grid gallery">'+c.gallery.map(([url,k],i)=>'<button class="card" data-photo="'+i+'"><img loading="lazy" src="'+esc(url)+'" alt="">'+esc(k)+'</button>').join('')+'</div>':empty('Have a build to show? Share a screenshot with the team on Discord for the community gallery.');
 case 'faq':return '<div class="narrow">'+details([['Can Java and Bedrock players play together?','Yes. Both editions share the same survival world. Use port 18864 on Bedrock.'],['Which version should I use?','Use the version shown in the server listing or ask staff on Discord for the current supported version.'],['Why can’t I add a server?','Some Bedrock devices restrict external servers. Check whether Add Server appears on your Servers tab.'],['Where can I fight other players?','Only in designated PvP arenas. Random killing is prohibited.'],['How do I appeal a ban?','Open a private Discord support ticket with your username, the time of the incident and any relevant evidence.']])+'<div class="row">'+link('home')+link('support')+'</div></div>';
 case 'support':return '<div class="card instructions"><h2>Open a support ticket</h2><p>Join our Discord and open a private support ticket. Include your Minecraft username, edition and a short description of what happened.</p><p>For connection issues, include the exact error message. For an appeal or report, include the time and relevant screenshots. Never share your password.</p><div class="row">'+discord+link('faq')+'</div></div>'
 }
}
function closeMenu(){document.querySelectorAll('nav details').forEach(x=>x.open=false);$('nav').classList.remove('open');$('.mobile').setAttribute('aria-expanded','false')}
function render(){
 $('#home').hidden=route!=='home';$('#page').hidden=route==='home';
 if(route!=='home')$('#page').innerHTML='<h1>'+routes[route]+'</h1><div id="inner">'+content()+'</div>';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('selected',a.hash==='#'+route));
 document.title=routes[route]+' · MASHMALLOW SMP';
}
function navigate(){
 let next=location.hash.slice(1);if(next==='content')return;
 const newRoute=Object.hasOwn(routes,next)?next:'home';if(newRoute==='home')$('#home').hidden=false;
 if(newRoute==='home'&&route!=='home')startScene();
 if(newRoute!=='home'&&route==='home')stopScene();
 route=newRoute;closeMenu();render();window.scrollTo({top:0,behavior:'instant'});$('#content').focus({preventScroll:true})
}
function apply(data){
 const prev=JSON.stringify(live.config),changed=prev!==JSON.stringify(data.config),pref=live.config.quality!==data.config.quality||live.config.fps!==data.config.fps;
 live=data;
 const presence=$('#homePresence'),dot=presence?.querySelector?.('.dot'),label=$('#homePresenceLabel');
 if(label&&dot){const count=Number.isInteger(data.online)?data.online:null;label.textContent=data.status==='online'&&count!==null?'Online '+String.fromCharCode(183)+' '+count+' '+(count===1?'player':'players'):data.status==='offline'?'Offline':data.status==='maintenance'?'Maintenance':'Status unavailable';dot.className='dot '+(data.status==='online'?'online':data.status==='offline'?'offline':data.status==='maintenance'||data.status==='stale'?'maintenance':'')}
 if(changed||!$('#highlights').children.length){
  $('#welcome').textContent=data.config.welcome;$('#highlights').innerHTML=features(data.config.features.slice(0,4));
  if(pref&&route==='home')startScene()
 }
 if(!route||route==='home')return;
 if(route==='players'&&$('#results'))$('#results').innerHTML=players();
  else if(changed||route==='staff'||route==='tops')$('#inner').innerHTML=content()
}
function connect(){
 stream?.close();if(document.hidden||document.body.hasAttribute('data-static'))return;
 if(!window.EventSource){fetch('api/status').then(r=>r.json()).then(apply).catch(()=>toast('Status unavailable'));return}
 stream=new EventSource('api/events');
 stream.onmessage=e=>{disconnected=false;apply(JSON.parse(e.data))};
 stream.onerror=()=>{disconnected=true;apply({...live,java:null,bedrock:null,uptime:null,online:null,players:[],publicList:false,staff:live.staff.map(p=>({...p,here:null})),staffSynced:false})}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stream?.close();else connect()});
function quality(){
 let q=live.config.quality;
 const saved=localStorage?.getItem('quality');if(saved&&['Automatic','Ultra','Balanced','Performance','Low Data'].includes(saved))q=saved;
 if(motion.matches)return 'Low Data';
 if(q!=='Automatic')return q;
 if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType))return 'Low Data';
 if(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=3||(globalThis.innerWidth??1000)<670)return 'Performance';
 return navigator.deviceMemory>=8&&navigator.hardwareConcurrency>=8?'Ultra':'Balanced'
}
const stage=$('#stage'),loader=$('.loader');
const pause=()=>document.body.classList.toggle('paused',document.hidden);
document.addEventListener('visibilitychange',pause);
if('IntersectionObserver' in window){const paused=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('rest',!e.isIntersecting)});for(const el of [stage,$('.highlights')])paused.observe(el)}
function stopScene(){controller?.abort();stage.classList.remove('live');loader.hidden=true}
async function startScene(){
 stopScene();let ac=controller=new AbortController(),mode=quality();$('#graphicsAlert').hidden=true;
 $('.plate').src=mode==='Low Data'?'art/lite.webp':'art/still.webp';document.body.classList.toggle('minimal',mode==='Low Data');
 if(mode==='Low Data')return;
 loader.hidden=false;$('progress').value=0;
 const fail=()=>{if(ac.signal.aborted)return;stopScene();$('.plate').src='art/still.webp';$('#graphicsAlert').hidden=false;$('#graphicsAlert').innerHTML='<button class="quiet" data-action="retry3d">3D unavailable · Retry</button>'};
 const timeout=setTimeout(fail,12000);ac.signal.addEventListener('abort',()=>clearTimeout(timeout));
 try{const m=await import('./scene.mjs');if(!ac.signal.aborted)await m.mount(stage,mode,Math.min(live.config.fps,mode==='Performance'?25:60),ac.signal,fail)}catch{fail()}finally{clearTimeout(timeout);if(controller===ac)loader.hidden=true}
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('button,a,summary');if(!e.target.closest('nav,.mobile'))closeMenu();if(!b)return;
 const d=b.dataset;
  if(d.top){topKey=d.top;updateTop(topKey)}
 if(b.matches('nav summary'))document.querySelectorAll('nav details').forEach(x=>{if(x!==b.parentElement)x.open=false});
 if(b.matches('a'))closeMenu();
 if(d.platform){edition=d.platform;if(route==='join'){$('#inner').innerHTML=join();$('#inner [aria-pressed=true]').focus()}}
 if(d.copy){try{await navigator.clipboard.writeText(d.copy);toast('Copied '+d.copy);window.dispatchEvent(new Event('mallowparty'))}catch{window.prompt('Copy this value',d.copy)}}
 if(d.photo){const [url,caption]=live.config.gallery[+d.photo];$('#photo').innerHTML='<button class="square close" data-action="close" aria-label="Close">'+icon('x')+'</button><img src="'+esc(url)+'" alt="'+esc(caption)+'"><p>'+esc(caption)+'</p>';$('#photo').showModal()}
 switch(d.action){
  case 'menu':b.setAttribute('aria-expanded',$('nav').classList.toggle('open'));break;
  case 'close':b.closest('dialog').close();break;
  case 'retry3d':startScene();break;
  case 'prev':case 'next':page+=d.action==='prev'?-1:1;$('#results').innerHTML=players();break;
 }
});
document.addEventListener('error',e=>{if(e.target.closest?.('.skin'))e.target.parentElement.remove()},true);
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;page=1;$('#results').innerHTML=players()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('pointermove',e=>{let c=e.target.closest('.feature,.person');if(!c||motion.matches)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--x',x*100+'%');c.style.setProperty('--y',y*100+'%');c.style.setProperty('--r',(x-.5)*5+'deg')});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn');if(!b||motion.matches)return;const p=document.createElement('i');p.className='ripple';b.append(p);setTimeout(()=>p.remove(),600)});
motion.addEventListener('change',()=>{if(route==='home')startScene()});
window.addEventListener('hashchange',navigate);apply(live);navigate();connect();




