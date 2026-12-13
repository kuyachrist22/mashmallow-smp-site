export const $=s=>document.querySelector(s);
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes={
 copy:'M9 8h10a2 2 0 012 2v10a2 2 0 01-2 2H9a2 2 0 01-2-2V10a2 2 0 012-2z M16 5V3H3v13h1',
 play:'M6 4v16l14-8Z',menu:'M3 5h18M3 12h18M3 19h18',down:'m6 9 6 6 6-6',x:'M5 5l14 14M19 5 5 19',
 signal:'M3 19v-2m5 2v-7m5 7V8m5 11V4',users:'M2 20q0-6 7-6t7 6M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4q5 4 0 7m1 3q4 1 4 6',
 crown:'m2 6 5 5 5-8 5 8 5-5-3 12H5Zm4 15h12',code:'m7 6-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
 shield:'M12 2 3 6q0 12 9 16 9-4 9-16Z',mod:'M12 2 3 6q0 12 9 16 9-4 9-16ZM8 16l8-9m-8 5 4 4',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',heart:'M12 21 3 12C-1 4 7 1 12 7c5-6 13-3 9 5Z',
 java:'M3 7h14v6a7 7 0 01-14 0ZM17 8h2q6 3-2 7M2 22h18M7 4V2m5 2V2',bed:'M2 6 12 1l10 5v12l-10 5-10-5ZM2 6l10 6 10-6m-10 6v11',
 retry:'M3 10a9 9 0 11.5 6M3 3v7h7',image:'M3 3h18v18H3zm0 15 7-7 5 5 3-3 3 3M15 7h1v1h-1Z',
 discord:'M19.9 5.1A18 18 0 0015.5 3.7l-.6 1.2a17 17 0 00-5.8 0L8.5 3.7A18 18 0 004 5.1C1.4 9 .6 13 .9 16.9a18.6 18.6 0 005.6 2.9L7.7 18l-1.9-.9.5-.4a13.7 13.7 0 0011.4 0l.5.4-1.9.9 1.2 1.8a18.6 18.6 0 005.6-2.9c.3-4.5-.9-8.4-3.2-11.8ZM8.3 14.8a2 2.4 0 110-4.8 2 2.4 0 010 4.8zm7.4 0a2 2.4 0 110-4.8 2 2.4 0 010 4.8Z'
};
export const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','discord'].includes(k)?'currentColor':'none')+'" fill-rule="evenodd" stroke="currentColor" stroke-width="'+(k==='discord'?0:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[k]+'"/></svg>';
const art={
 grass:['.....GGGGG......','...GGGLLLGGG....','.GGLLLgggLLGGG..','GGgggLLgggGGggGG','gGGgggggGGgGgggg','gggGGGGGgggggGGg','DggggggggggGgDDd','DdggDggggDDDgDdd','dBDgDdDggdBddddb','DDDDdDddgbbdbddb','DBddBDDDdbdddbbb','dDDBDdDdbbdbddbb','..dDDDddbbddbb..','....dDDdbdbb....','......ddbb......'],
 portal:['....kkkkkkkk....','...kKKKKKKKkk...','...kKppPPPPkk...','...kKPpSSPPkk...','...kKPSPPpPkk...','...kKPPpPSPkk...','...kKpPPpSPkk...','...kKPSSppPkk...','...kKPpPPPPkk...','...kKppPSSPkk...','...kKPPpPPPkk...','...kKpPPPppkk...','..kkKKKKKKKkkk..','.kkkcccccccckkk.','...kkkkkkkkkk...'],
 shield:['.......Y........','.....YYWYY......','...YYWWWWYYY....','.YYWWWYYYYyyYY..','.YWYCCCCcccyyY..','.YWCWCCCcccyyY..','.YWCWWCCcccyyY..','.YWCWCCCcccyyY..','..YCCCCccccyy...','..YCCCCccccyy...','...YCCCcccyy....','....YCCccyy.....','.....YCcyy......','......YYy.......','.......y........'],
 sword:['............WWW.','...........WCCc.','..........WCCcc.','.........WCCcc..','........WCCcc...','.......WCCcc....','..YY..WCCcc.....','..YWYWCCcc......','...YYYccc.......','....YpYY........','...dDYWYY.......','..dD..YYY.......','.dD.............','YY..............','Yy..............'],
 coin:['....YYYY....','..YYWWYYYy..','.YWYyYyyYyy.','.YYyYWYyYyy.','.YYyYWYyYyy.','.YYyYWYyYyy.','.YYYyYyYYyy.','..YYYYYYyy..','....yyyy....'],
 star:['.....Y.....','....YWY....','....YWY....','YYYYWWWYYYY','.YYWYYYYYy.','..YYYYYYy..','..YYYYYYy..','.YYYyyyYYy.','.Yyy...yyY.'],
 chest:['.dddddddddd.','dYYYYYYYYYYd','dYDDDDDDDDYd','ddddWWWWdddd','YYYYWkkWYYYY','dDDDYYYYDDDd','dYDDDDDDDDYd','dddddddddddd'],
 book:['....PPPPPP..','...PSSSSSPP.','..PSYSSYSPP.','.PSYWWYSSPP.','PSYSSYSSPP..','PSSSSSSPP...','PPPPPPPP....','WWWWWWWP....','PPPPPPPP....']};
const colors={Y:'#ffc548',y:'#de772d',W:'#fff8d8',C:'#86edff',c:'#2895c7',K:'#54408d',k:'#2e2546',P:'#a65ddd',p:'#712aca',S:'#f6a4ff',G:'#aff267',g:'#66b347',L:'#dbff87',D:'#bc7147',d:'#884835',B:'#e39d66',b:'#542e36'};
export function pixel(k){const rows=art[k];return '<svg aria-hidden="true" class="pixel" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+rows.map((s,y)=>Array.from(s,(v,x)=>v==='.'?'':'<path fill="'+colors[v]+'" d="M'+x+' '+y+'h1v1h-1Z"/>').join('')).join('')+'</svg>'}
let timer;
export function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),3000)}
