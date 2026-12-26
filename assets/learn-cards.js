/* v70: "Understand your mind" as short cards. Each page of an article gets
   one picture, a heading, one or two short sentences and one thing to take
   away. The full text (RESOURCE_PAGES in index.html) is still there under
   "Read more", with its sources, so nothing was removed.

   To change a card: edit CARDS below. h = heading, s = short text,
   k = the takeaway, pic = a name from PIC. Malay is hm, sm, km.
   The pictures are drawn here in code, so there is nothing to download. */
(function(){
/* ── drawing kit ─────────────────────────────────────────────────── */
let uid=0;
const C={ink:'#2E3A46',mint:'#7FD3BC',teal:'#2F9E86',deep:'#1F6F5F',cream:'#FFF6E3',sand:'#F4DDB6',peach:'#F7B690',coral:'#E8806F',lav:'#B7A3E0',sky:'#BFE0F2',blue:'#6C9BD2',gold:'#F4C25B',grey:'#C9D3DA',white:'#fff'};
const SKIN=['#F2C9A5','#D9A47A','#B97F57'];
const bg=(a,b)=>{const i='lg'+(++uid);return '<defs><linearGradient id="'+i+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="400" height="190" fill="url(#'+i+')"/>';};
const day=()=>bg('#DDF1F6','#FBF3DF'), night=()=>bg('#2B3F6B','#5B6FA8'), dusk=()=>bg('#F9D9C2','#F6EBD6'), calm=()=>bg('#DFF4EC','#F4FBF2'), lilac=()=>bg('#E9E1F7','#F8F2FB');
const g=(x,y,s,inner,extra)=>'<g transform="translate('+x+' '+y+') scale('+(s||1)+')'+(extra||'')+'">'+inner+'</g>';
const circ=(x,y,r,f,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>';
const rr=(x,y,w,h,r,f,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>';
const path=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
const line=(d,c,w,x)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"'+(x||'')+'/>';
const dash=' stroke-dasharray="2 8"';
const hills=(a,b)=>path('M0 158 Q90 118 190 150 T400 138 V190 H0z',a)+path('M0 174 Q120 148 230 170 T400 162 V190 H0z',b);
const floor=(f)=>path('M0 164 H400 V190 H0z',f);
const sun=(x,y,r)=>circ(x,y,r*1.9,'#FFE7A8',.45)+circ(x,y,r,C.gold);
const moon=(x,y,r,sky)=>circ(x,y,r*1.9,'#FFF1BF',.22)+circ(x,y,r,'#FFF1BF')+circ(x+r*.42,y-r*.3,r*.85,sky||'#3A4F82');
const stars=()=>'<g fill="#fff" opacity=".85">'+[[60,34,1.8],[120,22,1.3],[190,44,1.6],[240,18,1.2],[356,104,1.4],[30,80,1.2],[270,70,1.2]].map(s=>'<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+s[2]+'"/>').join('')+'</g>';
const cloud=(x,y,s,f)=>g(x,y,s,'<g fill="'+(f||C.white)+'"><circle r="17"/><circle cx="21" cy="-8" r="21"/><circle cx="45" cy="0" r="16"/><rect x="-6" y="0" width="58" height="17" rx="8.5"/></g>');
const rain=(x,y,s)=>g(x,y,s,line('M0 0l-4 11M16 2l-4 11M32 0l-4 11M46 2l-4 11','#7FA9CF',3.2));
const heart=(x,y,s,f)=>g(x,y,s,path('M0 8 C-3 -4 -20 -3 -18 10 C-17 20 -5 26 0 32 C5 26 17 20 18 10 C20 -3 3 -4 0 8z',f||C.coral));
const plant=(x,y,s,h)=>g(x,y,s,line('M0 0 V-'+(h||34),C.teal,4)+path('M0 -'+((h||34)-12)+' q-22 -2 -22 -20 q20 0 22 20z',C.mint)+path('M0 -'+((h||34)-4)+' q22 -4 21 -23 q-21 2 -21 23z',C.teal));
const pot=(x,y,s)=>g(x,y,s,path('M-18 0 H18 L13 26 H-13z',C.coral)+rr(-21,-5,42,9,4,'#D46A5A'));
const tree=(x,y,s,lean)=>g(x,y,s,'<g transform="rotate('+(lean||0)+')">'+path('M-5 0 Q-3 -30 -4 -52 H4 Q3 -30 6 0z','#8A6A55')+circ(0,-74,31,C.teal)+circ(-20,-60,20,'#4DB69C')+circ(21,-62,19,C.mint)+'</g>');
const phone=(x,y,s,scr)=>g(x,y,s,rr(-13,-24,26,48,6,'#24314F')+rr(-10,-19,20,35,3,scr||'#6C86C4'));
const clock=(x,y,s,hh,mm)=>g(x,y,s,circ(-20,-26,8,C.coral)+circ(20,-26,8,C.coral)+line('M-16 25l-7 9M16 25l7 9',C.ink,5)+circ(0,0,31,C.coral)+circ(0,0,24,C.cream)+'<g transform="rotate('+hh+')">'+line('M0 0V-11',C.ink,4)+'</g><g transform="rotate('+mm+')">'+line('M0 0V-17',C.ink,3)+'</g>'+circ(0,0,2.6,C.ink));
const cup=(x,y,s,f)=>g(x,y,s,rr(-15,-12,30,25,6,f||C.white)+line('M15 -7 q12 1 0 14',f||C.white,4)+line('M-6 -19q4 -5 0 -10M5 -19q4 -5 0 -10','#fff',2.6));
const book=(x,y,s,f)=>g(x,y,s,path('M0 6 Q-22 -8 -46 0 V34 Q-22 26 0 40z',C.white)+path('M0 6 Q22 -8 46 0 V34 Q22 26 0 40z','#F4F0E6')+line('M-38 8q14 -4 30 3M-38 17q14 -4 30 3M8 11q15 -7 30 -3M8 20q15 -7 30 -3','#C9BFA8',2.2)+path('M-50 3 V40 Q-24 30 0 45 Q24 30 50 40 V3 L46 0 V34 Q22 26 0 40 Q-22 26 -46 34 V0z',f||C.teal));
const rehal=(x,y,s)=>g(x,y,s,line('M-26 46L22 74M26 46L-22 74','#8A6A55',7)+book(0,8,1,C.deep));
const lantern=(x,y,s)=>g(x,y,s,circ(0,6,44,'#FFE7A8',.4)+line('M0 -34V-24',C.ink,2.5)+path('M-13 -14 Q0 -32 13 -14z','#B98A3C')+path('M-13 -14 H13 L17 22 H-17z','#FFE9A9')+line('M-13 -14L-17 22M0 -14V22M13 -14L17 22','#B98A3C',2.4)+rr(-19,21,38,8,3,'#B98A3C')+circ(0,8,6,'#F7A94B'));
const mosque=(x,y,s,f)=>g(x,y,s,'<g fill="'+(f||C.deep)+'"><rect x="-46" y="-34" width="92" height="34"/><path d="M-26 -34 Q-28 -62 0 -72 Q28 -62 26 -34z"/><rect x="-70" y="-78" width="12" height="78" rx="3"/><path d="M-73 -78 L-64 -94 L-55 -78z"/><rect x="58" y="-78" width="12" height="78" rx="3"/><path d="M55 -78 L64 -94 L73 -78z"/></g>'+path('M-9 0 V-16 Q0 -28 9 -16 V0z','#FFE9A9')+line('M0 -72V-82',f||C.deep,2.4)+circ(0,-85,3,C.gold));
const bubble=(x,y,s,f,tail)=>g(x,y,s,rr(-32,-22,64,40,16,f||C.white)+path(tail==='r'?'M10 14 l14 14 l-2 -18z':'M-10 14 l-14 14 l2 -18z',f||C.white));
const dots=(x,y,c)=>[0,1,2].map(i=>circ(x-12+i*12,y,3.6,c||C.ink)).join('');
const check=(x,y,s,c)=>g(x,y,s,circ(0,0,14,c||C.teal)+line('M-6 0l4.5 5L7 -5','#fff',3.6));
const cross=(x,y,s)=>g(x,y,s,circ(0,0,14,C.coral)+line('M-5 -5L5 5M5 -5L-5 5','#fff',3.6));
const arrow=(d,c,w)=>{const i='ar'+(++uid);return '<defs><marker id="'+i+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="'+(c||C.ink)+'"/></marker></defs>'+line(d,c||C.ink,w||4,' marker-end="url(#'+i+')"');};
/* a person, head and shoulders. o: skin 0-2, top, hair, hijab colour, mood: smile|calm|sad|worry|tear */
function P(x,y,s,o){
  o=o||{};const sk=SKIN[o.skin||0],m=o.mood||'smile',ink='#3B2A24';
  const face=(m==='calm'||m==='sleep')?line('M-9 -1q3 3 6 0M3 -1q3 3 6 0',ink,1.9):circ(-6,-1,1.9,ink)+circ(6,-1,1.9,ink);
  const mouth=m==='smile'||m==='calm'?line('M-5 7q5 5 10 0',ink,1.9):m==='sleep'?line('M-2 8h4',ink,1.9):line('M-5 9q5 -5 10 0',ink,1.9);
  const extra=(m==='worry'?line('M-10 -7l6 -2M10 -7l-6 -2',ink,1.7):'')+(m==='tear'?path('M8 4 q-3.4 6 0 7.6 q3.4 -1.6 0 -7.6z','#7FB6E0'):'');
  const body=path('M-31 62 Q-31 24 0 24 Q31 24 31 62z',o.top||C.teal);
  const head=o.hijab?circ(0,1,23,o.hijab)+path('M-23 3 Q-25 34 0 37 Q25 34 23 3z',o.hijab)+'<ellipse cx="0" cy="2" rx="14.5" ry="16.5" fill="'+sk+'"/>'
    :rr(-6,12,12,16,5,sk)+circ(0,0,18,sk)+path('M-19 -1 Q-20 -22 1 -21 Q21 -21 19 0 Q14 -11 3 -11 Q-10 -10 -19 -1z',o.hair||'#33231D');
  return g(x,y,s,body+head+face+mouth+extra);
}
const bed=(sleep)=>rr(40,118,250,44,12,'#E9EEF9')+rr(40,150,250,26,8,'#B9C6E6')+rr(52,104,62,28,12,'#fff')+path('M110 122 q60 -26 172 0 v26 h-172z',C.mint)+
  circ(96,112,17,SKIN[0])+path('M80 108 q14 -20 33 -4 q-6 -4 -16 -2 q-10 2 -17 6z','#33231D')+(sleep?line('M88 113q3 3 6 0M99 113q3 3 6 0',C.ink,1.7):circ(91,113,1.9,C.ink)+circ(102,113,1.9,C.ink));
const zzz=(x,y)=>'<g fill="#fff" font-family="Georgia,serif"><text x="'+x+'" y="'+y+'" font-size="26" opacity=".9">z</text><text x="'+(x+20)+'" y="'+(y-18)+'" font-size="20" opacity=".7">z</text><text x="'+(x+36)+'" y="'+(y-32)+'" font-size="15" opacity=".5">z</text></g>';
const face=(x,y,r,m,c)=>circ(x,y,r,c||C.grey)+circ(x-r*.33,y-r*.15,r*.11,C.ink)+circ(x+r*.33,y-r*.15,r*.11,C.ink)+line(m==='up'?'M'+(x-r*.36)+' '+(y+r*.25)+'q'+r*.36+' '+r*.36+' '+r*.72+' 0':'M'+(x-r*.36)+' '+(y+r*.45)+'q'+r*.36+' -'+r*.36+' '+r*.72+' 0',C.ink,r*.12);
const wind=(x,y,s,c)=>g(x,y,s,line('M0 0H46q13 0 13 -11t-12 -10M8 14H64q12 0 12 11t-11 10M-6 28H34',c||C.teal,4.5));
const sign=(x,y,s)=>g(x,y,s,rr(-3.5,-66,7,72,3,'#8A6A55')+path('M-4 -62 H40 L52 -51 L40 -40 H-4z',C.teal)+path('M4 -34 H-40 L-52 -23 L-40 -12 H4z',C.gold));
const steth=(x,y,s)=>g(x,y,s,line('M-18 -26V-6Q-18 14 0 14T18 -6V-26M0 14V26Q0 42 17 42T34 28',C.ink,5)+circ(34,22,8.5,C.coral)+circ(-18,-29,4.5,C.ink)+circ(18,-29,4.5,C.ink));
const tasbih=(x,y,s)=>{let o='';for(let i=0;i<18;i++){const a=i/18*6.283;o+=circ(Math.round(Math.cos(a)*34),Math.round(Math.sin(a)*25),5.4,i%6===0?C.gold:C.deep);}return g(x,y,s,o+line('M0 27V46',C.deep,3)+line('M-5 46l-2 11M0 46v12M5 46l2 11',C.gold,2.6));};
const pills=(x,y,s)=>g(x,y,s,rr(-17,-22,34,46,7,'#F7A94B')+rr(-20,-34,40,14,5,C.white)+rr(-17,-8,34,18,0,C.white)+line('M0 -4V6M-5 1H5',C.coral,3.4));
const S=(label,inner)=>'<svg viewBox="0 0 400 190" role="img" aria-label="'+label+'" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>';

/* ── the pictures ────────────────────────────────────────────────── */
const PIC={
 // sleep
 asleep:()=>S('Someone sleeping peacefully under the moon',night()+stars()+moon(326,50,22)+bed(true)+zzz(136,82)),
 waketime:()=>S('An alarm clock beside a rising sun, with seven days in a row',day()+sun(96,120,26)+hills('#CDE9DA','#9FD6BD')+clock(238,78,1.35,210,0)+[0,1,2,3,4,5,6].map(i=>check(140+i*33,156,.72)).join('')),
 winddown:()=>S('A phone charging across the room from a bed',night()+stars()+moon(214,40,17)+bed(true)+rr(318,122,52,42,6,'#8A6A55')+phone(344,96,.98,'#33446E')+line('M344 121Q384 128 386 160','#C9D3DA',2.6)+'<text x="344" y="101" font-size="11" text-anchor="middle" fill="#7FD3BC" font-family="sans-serif">zz</text>'),
 awake:()=>S('Someone reading quietly in dim light instead of lying awake',night()+stars()+floor('#3B4C7C')+circ(292,66,58,'#FFE7A8',.2)+line('M292 164V74','#C9BFA8',5)+path('M266 76 L276 46 H308 L318 76z',C.gold)+rr(120,104,118,60,20,'#6F83B8')+P(178,86,1,{top:C.lav,mood:'calm'})+book(178,128,.62,C.coral)),
 // breathing
 breath:()=>S('Someone breathing slowly, air moving gently',calm()+wind(262,64,1.1)+P(170,88,1.35,{mood:'calm',hijab:C.lav,top:C.teal})+line('M66 66q-22 16 0 32M52 56q-34 26 0 52',C.mint,4)),
 longout:()=>S('A short hill going up and a long, gentle slope going down',calm()+line('M40 150 Q80 150 104 78 Q116 44 138 58 Q230 118 360 150',C.teal,7)+arrow('M58 120Q70 104 78 84',C.coral,4)+arrow('M196 74Q264 104 318 118',C.blue,4)+circ(126,50,9,C.gold)),
 breathsteps:()=>S('Three circles: a small breath in, a short pause, a longer breath out',calm()+circ(84,92,34,C.mint)+arrow('M84 108V76','#fff',5)+circ(174,92,20,C.gold)+line('M168 84V100M180 84V100','#fff',5)+circ(290,92,58,C.blue,.85)+arrow('M290 64V122','#fff',6)+line('M124 92H146M202 92H222',C.ink,3,dash)),
 notch:()=>S('A dial turned down one step, from red towards green',calm()+line('M110 150A90 90 0 0 1 146 78',C.teal,17)+line('M154 73A90 90 0 0 1 246 73',C.gold,17)+line('M254 78A90 90 0 0 1 290 150',C.coral,17)+line('M200 150L176 88',C.ink,7)+circ(200,150,12,C.ink)+line('M200 150L240 96',C.grey,5,dash)),
 // resilience
 bend:()=>S('A tree bending in the wind but not breaking',day()+cloud(70,46,.9)+wind(46,84,.95,'#8FB7CC')+hills('#BFE3CF','#8CCDB1')+tree(238,160,1.2,17)),
 together:()=>S('Two friends side by side with a heart between them',dusk()+floor('#EBC9A4')+P(146,96,1.15,{hijab:C.coral,top:C.lav})+P(254,96,1.15,{skin:1,top:C.blue})+heart(200,44,1.05)),
 notme:()=>S('A person standing apart from a paper with a low mark',lilac()+g(112,94,1,'<g transform="rotate(-7)">'+rr(-40,-54,80,104,8,'#fff')+line('M-26 6H26M-26 20H26M-26 34H8','#D5CCE8',4)+'<text x="0" y="-14" text-anchor="middle" font-size="34" font-weight="700" fill="'+C.coral+'" font-family="Georgia,serif">D</text></g>')+line('M200 34V160',C.lav,3.5,' stroke-dasharray="3 10"')+P(290,92,1.2,{skin:1,mood:'smile',top:C.teal})),
 grow:()=>S('A plant growing bigger over time',calm()+floor('#D8EFDF')+[[78,.6,18],[168,.85,28],[284,1.25,44]].map(a=>pot(a[0],138,a[1])+plant(a[0],135,a[1],a[2])).join('')+arrow('M106 60Q180 24 236 40',C.gold,4)),
 // faith
 heartcloud:()=>S('A heart under a small rain cloud, with a mosque on the horizon',dusk()+hills('#EFD3B0','#E3BE94')+mosque(312,156,.8,'#A57A5B')+heart(136,82,1.7)+cloud(108,48,1,'#B9C6D6')+rain(112,76,.85)),
 oldhospital:()=>S('An old hospital courtyard with arches, a book and herbs',bg('#FBE9CB','#F4D9AE')+rr(58,54,284,112,4,'#E9C68F')+rr(48,42,304,16,4,'#C99B5C')+[98,166,234,302].map(x=>path('M'+(x-24)+' 166 V100 Q'+x+' 62 '+(x+24)+' 100 V166z','#FFF6E3')).join('')+book(166,130,.42,C.deep)+plant(234,162,.8,34)+lantern(98,124,.55)+steth(296,118,.6)),
 both:()=>S('Prayer beads and medicine side by side',calm()+floor('#D8EFDF')+tasbih(130,84,1.15)+'<text x="207" y="106" text-anchor="middle" font-size="44" fill="'+C.teal+'" font-family="Georgia,serif">+</text>'+pills(284,110,1.35)),
 signpost:()=>S('A signpost pointing to people who can help',day()+hills('#CDE9DA','#9FD6BD')+sign(120,160,1.25)+P(250,110,.95,{hijab:C.teal,top:C.white})+P(326,110,.95,{skin:1,top:C.blue})),
 // mindfulness in Islam
 dawnlamp:()=>S('A lantern on a window sill at dawn',bg('#F7C9A9','#FBEBD0')+rr(94,16,212,132,10,'#8FA9CF')+path('M94 110 Q200 66 306 110 V148 H94z','#F9D9A8')+sun(238,102,15)+line('M200 16V148M94 82H306','#F7E9D2',6)+rr(78,146,244,14,5,'#A57A5B')+lantern(150,116,.95)),
 matcloud:()=>S('A prayer mat, with a wandering thought drifting back to it',lilac()+floor('#E0D3F2')+path('M118 164 L148 92 H252 L282 164z',C.deep)+path('M136 156 L160 100 H240 L264 156z','#3F8F7C')+path('M172 148 V126 Q200 98 228 126 V148z',C.sand)+cloud(300,46,.8)+arrow('M296 74Q290 102 262 110',C.lav,4)),
 twomin:()=>S('Prayer beads beside a small sand timer',calm()+tasbih(136,84,1.25)+g(280,96,1.3,rr(-24,-46,48,8,3,'#A57A5B')+rr(-24,38,48,8,3,'#A57A5B')+path('M-18 -38 H18 Q18 -14 3 0 Q18 14 18 38 H-18 Q-18 14 -3 0 Q-18 -14 -18 -38z','#E4F3F8')+path('M-11 -22 H11 Q8 -10 0 -2 Q-8 -10 -11 -22z',C.gold)+path('M-15 36 Q0 14 15 36z',C.gold)+line('M0 -2V22',C.gold,2))),
 walk:()=>S('A path through trees for a slow walk',day()+sun(330,42,17)+hills('#BFE3CF','#8CCDB1')+path('M176 190 Q210 158 190 142 Q176 130 200 122 L210 122 Q198 132 216 144 Q240 162 236 190z','#F4E3C3')+tree(84,160,.85)+tree(310,156,.75)+P(204,92,.62,{top:C.coral,hair:'#33231D'})),
 // Quran
 recite:()=>S('An open Quran on a stand with soft sound waves',dusk()+rehal(200,72,1.15)+line('M282 70q14 22 0 44M302 58q24 34 0 68M118 70q-14 22 0 44M98 58q-24 34 0 68',C.teal,4.5)),
 lightrain:()=>S('Light resting on an open Quran while rain falls outside',bg('#A9BBD3','#DCE5EE')+cloud(72,38,1,'#8FA3BE')+rain(74,64,1)+cloud(290,34,.9,'#8FA3BE')+rain(292,58,.9)+path('M172 0 H228 L300 176 H100z','#FFF1BF')+rehal(200,82,1.05)),
 steadylamp:()=>S('A small lantern giving steady light at night',night()+stars()+moon(330,42,16)+floor('#35477A')+lantern(200,126,1.35)+book(294,138,.6,C.deep)),
 care:()=>S('A Quran and a stethoscope side by side',calm()+floor('#D8EFDF')+rehal(126,72,.95)+'<text x="214" y="112" text-anchor="middle" font-size="42" fill="'+C.teal+'" font-family="Georgia,serif">+</text>'+steth(286,92,1.35)),
 oneverse:()=>S('One line on a page, highlighted',dusk()+g(200,30,1.5,rr(-66,-8,132,98,8,'#fff')+rr(-54,26,108,18,9,'#FFE7A8')+line('M-48 8H48M-48 20H34','#DAD2C2',4)+line('M-44 35H44',C.deep,5)+line('M-48 56H48M-48 68H40M-48 80H20','#DAD2C2',4))),
 quiet:()=>S('A quiet corner at night with a lamp, a book and tea',night()+stars()+moon(84,44,18)+floor('#35477A')+rr(130,132,180,12,5,'#A57A5B')+rr(146,144,8,30,2,'#8A6A55')+rr(286,144,8,30,2,'#8A6A55')+lantern(168,104,.85)+book(226,102,.62,C.deep)+cup(284,119,.8,C.coral)),
 ask:()=>S('A person with a question, talking to a teacher',lilac()+floor('#E0D3F2')+P(118,98,1.1,{top:C.coral,mood:'worry'})+bubble(170,42,1,'#fff')+'<text x="170" y="50" text-anchor="middle" font-size="28" font-weight="700" fill="'+C.lav+'" font-family="Georgia,serif">?</text>'+P(292,98,1.1,{skin:1,top:C.white,hair:C.white})+book(292,136,.42,C.deep)),
 nightwalk:()=>S('Someone taking a walk under the moon',night()+stars()+moon(312,44,20)+path('M0 158 Q90 128 190 152 T400 142 V190 H0z','#40548A')+path('M0 176 Q120 152 230 172 T400 164 V190 H0z','#35477A')+tree(80,166,.75)+P(212,108,.85,{hijab:C.mint,top:C.lav,mood:'calm'})),
 // sabr
 boat:()=>S('A small boat holding steady on the waves',bg('#C8DDEE','#EAF3F6')+cloud(76,40,.9,'#fff')+cloud(300,34,.7,'#fff')+g(200,112,1.15,line('M0 14V-66','#8A6A55',5)+path('M5 -64 Q44 -30 46 2 H5z','#fff')+path('M-5 -50 Q-30 -24 -34 2 H-5z',C.peach)+path('M-50 12 H54 Q44 40 22 40 H-24 Q-42 38 -50 12z','#A5684C'))+line('M0 152q25 -15 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0',C.blue,8)+path('M0 158 H400 V190 H0z',C.blue)+line('M0 172q25 -9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0','#9CC0E4',4)),
 tears:()=>S('Someone crying while a friend listens',dusk()+floor('#EBC9A4')+P(146,96,1.15,{hijab:C.lav,top:C.teal,mood:'tear'})+P(256,96,1.15,{hijab:C.gold,top:C.coral,mood:'calm'})+line('M182 140Q202 150 222 140',C.coral,9)),
 control:()=>S('A small circle of things you can change inside a bigger circle',lilac()+circ(200,95,84,'#D9CDF0')+circ(200,95,44,C.teal)+g(200,84,.8,heart(0,0,1.1,'#fff'))+cloud(122,58,.5,'#fff')+g(270,64,.55,rr(-24,-30,48,60,6,'#fff')+line('M-14 -12H14M-14 2H14M-14 16H4','#C8BCE4',4))+g(264,136,.5,clock(0,0,.9,120,0))),
 share:()=>S('Two people carrying a heavy bag together',day()+hills('#CDE9DA','#9FD6BD')+P(118,90,1.05,{top:C.blue,skin:1})+P(284,90,1.05,{hijab:C.coral,top:C.lav})+line('M150 136L178 118M252 136L224 118','#8A6A55',6)+rr(166,114,70,50,14,'#E3A04F')+line('M184 114q17 -24 34 0','#A5684C',6)+rr(182,134,38,17,6,'#F7C98A')),
 // depression
 greycloud:()=>S('Someone with a grey cloud above their head',bg('#D5DEE8','#EFF2F4')+cloud(172,44,1.35,'#9FAFC0')+rain(178,74,1)+P(200,118,1.15,{mood:'sad',top:'#7E93A8'})),
 twoweeks:()=>S('A two-week calendar with many low days',lilac()+rr(84,20,232,152,14,'#fff')+rr(84,20,232,32,14,C.lav)+rr(84,38,232,14,0,C.lav)+[0,1].map(r=>[0,1,2,3,4,5,6].map(i=>face(110+i*30,84+r*50,11.5,(r===0&&i===2)?'up':'down',(r===0&&i===2)?C.gold:'#C3CEDA')).join('')).join('')),
 checkthought:()=>S('A tangled thought becoming a clearer one',calm()+bubble(108,74,1.5,'#fff')+line('M80 70q14 -22 24 0t22 0q8 -18 12 4q-20 20 -40 6q-16 10 -18 -10',C.coral,4)+arrow('M178 80H226',C.teal,5)+bubble(296,74,1.5,'#fff','r')+line('M268 64H324M268 78H308',C.teal,5)+check(334,38,.95)+P(200,146,.72,{mood:'calm',top:C.teal})),
 smallsteps:()=>S('Small steps leading up towards the sun',day()+sun(336,46,22)+[0,1,2,3,4].map(i=>rr(46+i*56,152-i*19,58,40+i*19,6,['#CDE9DA','#B5DFCB','#9FD6BD','#86CBAE','#6CC0A0'][i])).join('')+P(132,96,.6,{top:C.coral})+heart(300,48,.4)),
 // anxiety
 bell:()=>S('An alarm bell ringing louder than it needs to',dusk()+line('M112 66q-18 26 0 52M90 52q-32 40 0 80M288 66q18 26 0 52M310 52q32 40 0 80',C.coral,5.5)+g(200,96,1.5,path('M-30 26 Q-24 14 -24 -8 Q-24 -36 0 -38 Q24 -36 24 -8 Q24 14 30 26z',C.gold)+rr(-34,25,68,9,4.5,'#E0A030')+circ(0,40,7,'#E0A030')+circ(0,-41,5,'#E0A030'))),
 cycle:()=>S('A loop: something happens, a worried thought, a racing heart, staying away, and round again',lilac()+arrow('M232 36Q292 44 302 78',C.lav,5)+arrow('M298 124Q276 162 236 166',C.lav,5)+arrow('M164 166Q118 158 104 124',C.lav,5)+arrow('M102 78Q116 42 166 34',C.lav,5)+circ(200,34,23,'#fff')+line('M200 24V36M200 43V44',C.coral,5.5)+circ(304,100,23,'#fff')+dots(304,100,C.ink)+circ(200,162,23,'#fff')+heart(200,148,.72)+circ(96,100,23,'#fff')+rr(86,86,20,29,3,'#A57A5B')+circ(102,101,2,C.gold)),
 kit:()=>S('A small kit: breathing, relaxing a hand, noticing the senses',calm()+rr(106,92,188,76,14,C.coral)+rr(172,72,56,26,10,'#D46A5A')+rr(182,82,36,14,5,'#F6EBD6')+rr(106,122,188,9,0,'#D46A5A')+circ(150,54,25,'#fff')+g(130,48,.55,wind(0,0,1))+circ(200,38,25,'#fff')+heart(200,25,.8,C.lav)+circ(250,54,25,'#fff')+'<ellipse cx="250" cy="54" rx="15" ry="9.5" fill="'+C.sky+'"/>'+circ(250,54,5.4,C.ink)),
 talk:()=>S('Two people talking',dusk()+floor('#EBC9A4')+P(118,104,1.1,{mood:'worry',top:C.lav})+P(284,104,1.1,{hijab:C.teal,top:C.white})+bubble(176,42,.95,'#fff')+dots(176,40,C.coral)+bubble(232,66,.8,C.mint,'r')+heart(232,56,.45,'#fff')),
 crowd:()=>S('Someone standing at the edge of a busy place',day()+floor('#E9DDC4')+[[238,104,1],[282,96,1],[330,104,1],[260,122,.95],[308,122,.95]].map((a,i)=>P(a[0],a[1],.72*a[2],{skin:i%3,top:[C.blue,C.coral,C.gold,C.lav,C.mint][i],hijab:i%2?C.grey:null})).join('')+P(92,110,.95,{mood:'worry',top:C.teal})+line('M160 44V164',C.coral,3.5,' stroke-dasharray="3 10"')),
 links:()=>S('A book with a magnifying glass over it',calm()+book(186,64,1.5,C.teal)+g(276,96,1.2,line('M16 16L38 38','#A57A5B',9)+circ(0,0,23,'#fff',.75)+'<circle r="23" fill="none" stroke="'+C.ink+'" stroke-width="5"/>'))
};

/* ── the cards ───────────────────────────────────────────────────── */
const c=(pic,h,s,k,hm,sm,km)=>({pic,h,s,k,hm,sm,km});
const CARDS={
'Sleep Hygiene Guide':[
 c('asleep','Why sleep comes first','When sleep is short or broken, everything feels harder. Focus drops and small things feel big.','Sleep is not a reward. It is how your mind resets.',
   'Kenapa tidur perlu didahulukan','Bila tidur pendek atau terganggu, semua benda rasa lebih susah. Fokus menurun dan perkara kecil rasa besar.','Tidur bukan ganjaran. Itulah cara minda awak pulih.'),
 c('waketime','Wake up at the same time','Getting up at about the same time every day, weekends too, is the most useful change you can make.','Pick one wake-up time and try it for a week.',
   'Bangun pada waktu yang sama','Bangun pada waktu yang lebih kurang sama setiap hari, termasuk hujung minggu, ialah perubahan yang paling berguna.','Pilih satu waktu bangun dan cuba selama seminggu.'),
 c('winddown','The hour before bed','Dim the lights and put your phone somewhere you cannot reach from bed. Skip coffee in the afternoon.','Tonight, charge your phone across the room.',
   'Sejam sebelum tidur','Malapkan lampu dan letak telefon di tempat yang tak boleh dicapai dari katil. Elakkan kopi pada waktu petang.','Malam ni, cas telefon di seberang bilik.'),
 c('awake','If you cannot sleep','Still awake after about 20 minutes? Get up and do something quiet in dim light. Go back when you feel sleepy.','Bad sleep for weeks is worth telling a doctor about.',
   'Kalau tak boleh tidur','Masih berjaga selepas kira-kira 20 minit? Bangun dan buat sesuatu yang tenang dalam cahaya malap. Kembali ke katil bila rasa mengantuk.','Kalau tidur terganggu berminggu-minggu, beritahu doktor.')],
'Breathing Controls Emotions':[
 c('breath','Why breathing works','You cannot tell your heart to slow down. You can slow your breathing, and your body follows.','Your breath is always with you, even in class.',
   'Kenapa pernafasan membantu','Awak tak boleh suruh jantung perlahan. Tapi awak boleh perlahankan nafas, dan badan akan ikut.','Nafas sentiasa ada dengan awak, walaupun dalam kelas.'),
 c('longout','The part that matters','Breathing out for longer than you breathe in is what calms your body. Fast, shallow breaths do the opposite.','Make the out breath the long one.',
   'Bahagian yang penting','Hembus nafas lebih lama daripada tarik nafas, itulah yang menenangkan badan. Nafas laju dan cetek buat sebaliknya.','Jadikan hembusan nafas yang lebih panjang.'),
 c('breathsteps','How to do it','Breathe in through your nose for 4, pause, then breathe out slowly for 8. Do it four times.','If the pause feels bad, skip it.',
   'Cara buat','Tarik nafas melalui hidung selama 4, berhenti sekejap, kemudian hembus perlahan selama 8. Buat empat kali.','Kalau tak selesa berhenti sekejap tu, langkau saja.'),
 c('notch','What to expect','It takes the feeling down one step. It does not make the problem go away, and that is okay.','Practise when you are calm, so it is ready when you need it.',
   'Apa yang boleh dijangka','Ia turunkan perasaan tu satu tahap. Masalah tak terus hilang, dan itu tak apa.','Berlatih semasa tenang, supaya senang bila awak perlukannya.')],
'Building Resilience':[
 c('bend','What resilience is not','It is not never struggling, and it is not positive thinking. Strong people still find hard things hard.','Bending is not breaking.',
   'Apa yang bukan daya tahan','Ia bukan tak pernah susah, dan bukan sekadar berfikir positif. Orang yang kuat pun rasa perkara susah itu susah.','Melentur bukan bermakna patah.'),
 c('together','People do the heavy lifting','Support from others protects you most in a hard time. One person who takes you seriously is enough.','Message one person today, even just “hi”.',
   'Orang di sekeliling paling membantu','Sokongan orang lain paling melindungi kita semasa susah. Seorang yang ambil serius tentang awak pun dah cukup.','Mesej seorang hari ni, walaupun cuma “hai”.'),
 c('notme','A bad result is not you','A low mark tells you about one test. It does not tell you who you are.','Watch for the words always, never and nobody.',
   'Keputusan teruk bukan diri awak','Markah rendah cerita tentang satu ujian. Ia tak cerita siapa diri awak.','Perhatikan perkataan selalu, tak pernah dan tiada siapa.'),
 c('grow','Built, not born','It grows from small things done often: sleeping, moving, staying in touch and asking for help early.','Needing support is not failing.',
   'Dibina, bukan dilahirkan','Ia tumbuh daripada perkara kecil yang kerap dibuat: tidur, bergerak, berhubung dan minta bantuan awal.','Perlukan sokongan bukan bermakna gagal.')],
'Islam & Mental Health':[
 c('heartcloud','Illness is not a verdict on faith','Many Muslims worry that struggling means weak iman. How you feel is an experience, not proof about your faith.','You are allowed to not be okay.',
   'Sakit bukan hukuman ke atas iman','Ramai Muslim risau yang rasa susah bermakna lemah iman. Apa yang awak rasa ialah pengalaman, bukan bukti tentang iman awak.','Awak boleh rasa tak okey.'),
 c('oldhospital','A long tradition of care','Hospitals in Baghdad, Cairo and Damascus cared for people with mental illness more than a thousand years ago.','Seeking treatment is part of that history.',
   'Tradisi rawatan yang panjang','Hospital di Baghdad, Kaherah dan Damsyik merawat pesakit mental lebih seribu tahun dahulu.','Mendapatkan rawatan ialah sebahagian daripada sejarah itu.'),
 c('both','Faith and treatment together','You can pray and take medicine, just like for any other illness. Choosing one does not mean leaving the other.','Ask a qualified scholar and a clinician, not a comment section.',
   'Iman dan rawatan bersama','Awak boleh solat dan makan ubat, sama seperti untuk sakit yang lain. Pilih satu bukan bermakna tinggalkan yang lain.','Tanya ulama yang berkelayakan dan doktor, bukan ruangan komen.'),
 c('signpost','Where LENA stops','LENA is not a religious authority and will not say what God intends for you. It can listen and point you to people.','For religious questions, ask someone qualified.',
   'Had LENA','LENA bukan pihak berkuasa agama dan takkan kata apa yang Allah maksudkan untuk awak. LENA boleh mendengar dan tunjuk siapa yang boleh bantu.','Untuk soalan agama, tanya orang yang berkelayakan.')],
'Mindfulness in Islam':[
 c('dawnlamp','Paying attention on purpose','Mindfulness means noticing the present without judging it. Islam has close ideas, such as muraqabah and tafakkur.','You may already know this feeling.',
   'Memberi perhatian dengan sengaja','Kesedaran penuh bermaksud perasan saat ini tanpa menghakimi. Islam ada idea yang dekat, seperti muraqabah dan tafakkur.','Mungkin awak dah biasa dengan rasa ini.'),
 c('matcloud','Presence in prayer','Everyone’s mind wanders in salah. Notice it, do not scold yourself, and gently come back.','Coming back is the practice.',
   'Hadir dalam solat','Fikiran semua orang melayang semasa solat. Sedar, jangan marah diri, dan kembali perlahan-lahan.','Kembali itulah latihannya.'),
 c('twomin','A simple way to start','Sit still for two minutes with your breath or a short dhikr. Your mind will wander, and that is fine.','Two minutes most days beats twenty minutes once.',
   'Cara mudah untuk mula','Duduk diam dua minit bersama nafas atau zikir pendek. Fikiran akan melayang, dan itu tak apa.','Dua minit hampir setiap hari lebih baik daripada dua puluh minit sekali.'),
 c('walk','If sitting still feels hard','It can ease stress, but it does not treat an illness. For some people, moving or reciting aloud is easier.','Try a slow walk instead.',
   'Kalau susah untuk duduk diam','Ia boleh kurangkan tekanan, tapi bukan rawatan untuk penyakit. Bagi sesetengah orang, bergerak atau membaca dengan kuat lebih mudah.','Cuba berjalan perlahan.')],
'Quran & Healing':[
 c('recite','Why recitation settles people','Slow recitation makes your out breath longer, and that steadies the body. Familiar words feel safe.','Listening counts too, when you are too tired to read.',
   'Kenapa bacaan menenangkan','Bacaan yang perlahan memanjangkan hembusan nafas, dan itu menstabilkan badan. Perkataan yang biasa rasa selamat.','Mendengar pun dikira, bila awak terlalu penat untuk membaca.'),
 c('lightrain','Meaning as well as sound','The Quran speaks openly about hardship. Many people find comfort in knowing others stood here before.','Feeling far away does not mean you were left.',
   'Makna, bukan bunyi sahaja','Al-Quran bercakap terus terang tentang kesusahan. Ramai rasa lega bila tahu orang lain pernah melaluinya.','Rasa jauh bukan bermakna awak ditinggalkan.'),
 c('steadylamp','Keep it light','Recite because it steadies you. Do not make it a test of whether your faith can fix how you feel.','A few verses before sleep is enough.',
   'Jangan bebankan diri','Baca kerana ia menenangkan. Jangan jadikan ia ujian sama ada iman awak boleh baiki perasaan awak.','Beberapa ayat sebelum tidur pun cukup.'),
 c('care','Alongside care, not instead','If you are very unwell, you need medical care too. Recitation can sit beside it.','Both, together.',
   'Bersama rawatan, bukan ganti','Kalau awak sangat tak sihat, awak perlukan rawatan perubatan juga. Bacaan boleh seiring dengannya.','Kedua-duanya, bersama.')],
'Quranic Reflection':[
 c('oneverse','Sit with one verse','You do not need to read many pages. Stay with a few words for a while.','One verse is enough for today.',
   'Duduk dengan satu ayat','Tak perlu baca banyak muka surat. Tinggal sekejap dengan beberapa perkataan.','Satu ayat dah cukup untuk hari ini.'),
 c('quiet','A way to do it','Pick a short passage. Read it slowly, more than once, and notice which words catch you.','Any quiet ten minutes will do.',
   'Satu cara untuk buat','Pilih petikan pendek. Baca perlahan, lebih daripada sekali, dan perasan perkataan mana yang menyentuh awak.','Mana-mana sepuluh minit yang sunyi pun boleh.'),
 c('ask','Reflecting is not ruling','Sitting with a verse is yours to do. Deciding what it rules about your life is for people who have studied it.','If it ends in blaming yourself, stop and ask someone qualified.',
   'Merenung bukan menghukum','Merenung ayat boleh dibuat sendiri. Menentukan hukumnya untuk hidup awak ialah urusan orang yang telah mempelajarinya.','Kalau ia berakhir dengan menyalahkan diri, berhenti dan tanya orang yang berkelayakan.'),
 c('nightwalk','When it does not help','Some days your mind will not settle. That does not measure your faith.','Take a walk, or talk to someone.',
   'Bila ia tak membantu','Ada hari fikiran takkan tenang. Itu bukan ukuran iman awak.','Berjalan sekejap, atau bercakap dengan seseorang.')],
'Sabr & Resilience':[
 c('boat','Sabr is not just waiting','Scholars describe it as staying steady in the middle of difficulty and doing what you still can.','Steady, with your eyes open.',
   'Sabar bukan sekadar menunggu','Ulama menggambarkannya sebagai tetap teguh di tengah kesusahan dan buat apa yang masih mampu.','Teguh, dengan mata terbuka.'),
 c('tears','You can still cry','Showing grief or fear is not the opposite of sabr. In the Quran, prophets grieve openly and ask for help.','Pain kept silent does not get smaller.',
   'Awak masih boleh menangis','Menunjukkan sedih atau takut bukan lawan kepada sabar. Dalam al-Quran, para nabi bersedih secara terbuka dan meminta pertolongan.','Kesakitan yang disimpan tak jadi lebih kecil.'),
 c('control','What you can change','Some things you cannot control. Put your energy into the small circle that you can.','Name one thing inside your circle today.',
   'Apa yang boleh diubah','Ada perkara di luar kawalan awak. Beri tenaga pada bulatan kecil yang awak boleh ubah.','Namakan satu perkara dalam bulatan awak hari ini.'),
 c('share','When enduring is not enough','If it has been months, or you think about harming yourself, you need care, not more endurance.','Asking for help is not the opposite of sabr.',
   'Bila bertahan tak cukup','Kalau dah berbulan-bulan, atau awak terfikir nak cederakan diri, awak perlukan rawatan, bukan bertahan lagi.','Minta bantuan bukan lawan kepada sabar.')],
'Understanding Depression':[
 c('greycloud','What is depression?','A common health condition: low mood and loss of interest that stay. It affects the body too.','It is not weakness, laziness or lack of faith.',
   'Apa itu kemurungan?','Keadaan kesihatan yang biasa: mood rendah dan hilang minat yang berterusan. Ia juga memberi kesan pada badan.','Ia bukan lemah, malas atau kurang iman.'),
 c('twoweeks','Signs to notice','Feeling low or losing interest most of the day, nearly every day, for two weeks or more.','If this sounds like you, talk to someone you trust.',
   'Tanda untuk diperhatikan','Rasa sedih atau hilang minat hampir sepanjang hari, hampir setiap hari, selama dua minggu atau lebih.','Kalau ini macam awak, cakap dengan orang yang awak percaya.'),
 c('checkthought','How talking therapy helps','In CBT you notice an unhelpful thought, then check it against what really happened.','Medicine is not the only way to get better.',
   'Bagaimana terapi bercakap membantu','Dalam CBT, awak perasan fikiran yang tak membantu, kemudian semak dengan apa yang sebenarnya berlaku.','Ubat bukan satu-satunya cara untuk pulih.'),
 c('smallsteps','One small thing today','Do one thing you used to enjoy, take a short walk, or message one person.','Small steps count. Getting better is not a straight line.',
   'Satu perkara kecil hari ini','Buat satu perkara yang awak dulu suka, berjalan sekejap, atau mesej seseorang.','Langkah kecil dikira. Pulih bukan garis lurus.')],
'Managing Anxiety':[
 c('bell','Your body’s alarm','Anxiety is an alarm that keeps you safe. It becomes a problem when it rings too often or too loudly.','It is common, and it can be treated.',
   'Penggera badan awak','Kebimbangan ialah penggera yang menjaga awak. Ia jadi masalah bila berbunyi terlalu kerap atau terlalu kuat.','Ia biasa berlaku, dan boleh dirawat.'),
 c('cycle','The anxiety loop','Something happens, a worried thought comes, your body reacts, and you stay away. Staying away makes the fear grow.','Changing one part of the loop helps.',
   'Kitaran kebimbangan','Sesuatu berlaku, fikiran risau datang, badan bertindak balas, dan awak mengelak. Mengelak buat rasa takut makin besar.','Ubah satu bahagian kitaran pun dah membantu.'),
 c('kit','Things that help right now','Slow breathing, relaxing your muscles, and noticing what is around you.','Pick one and practise it this week.',
   'Yang membantu sekarang','Bernafas perlahan, longgarkan otot, dan perasan apa yang ada di sekeliling.','Pilih satu dan cuba minggu ini.'),
 c('talk','When to get help','If anxiety gets in the way of school, sleep or friends, talk to a counsellor or a doctor.','You do not need to be your own doctor.',
   'Bila perlu dapatkan bantuan','Kalau kebimbangan mengganggu sekolah, tidur atau kawan, jumpa kaunselor atau doktor.','Awak tak perlu jadi doktor untuk diri sendiri.')],
'Types of Anxiety':[
 c('','Worry is normal. When is it more?','Everyone worries. It may be more when the fear is much bigger than the situation, lasts a long time and gets in the way.','Only a doctor or psychologist can say if it is a disorder.',
   'Risau itu biasa. Bila ia lebih daripada itu?','Semua orang risau. Ia mungkin lebih bila rasa takut jauh lebih besar daripada keadaan, berlarutan dan mengganggu hidup.','Hanya doktor atau ahli psikologi boleh sahkan.'),
 c('','Worry about many things','The worry jumps from school to family to health and is hard to stop. You may feel tense, tired or irritable.','Doctors look at months, not one hard week.',
   'Risau tentang banyak perkara','Risau melompat dari sekolah ke keluarga ke kesihatan dan susah dihentikan. Awak mungkin rasa tegang, penat atau mudah marah.','Doktor melihat tempoh berbulan, bukan seminggu yang susah.'),
 c('','Panic: a sudden wave','A rush of fear with a racing heart, short breath or shaking. It is very frightening, but it passes.','Not sure it is panic, or first time? Get checked by a doctor.',
   'Panik: gelombang mengejut','Rasa takut yang datang tiba-tiba dengan jantung laju, sesak nafas atau menggeletar. Sangat menakutkan, tapi ia akan berlalu.','Tak pasti ia panik, atau kali pertama? Jumpa doktor.'),
 c('','Social anxiety','A strong fear of being judged that lasts before, during and after. It is more than being shy.','It can be treated, and CBT helps.',
   'Kebimbangan sosial','Rasa takut dinilai orang yang kuat, sebelum, semasa dan selepas. Ia lebih daripada sekadar malu.','Ia boleh dirawat, dan CBT membantu.'),
 c('','Phobias: fear of one thing','A fear much bigger than the real danger, like of dogs, heights or needles. Avoiding it makes it grow.','Treatment goes in small, gentle steps.',
   'Fobia: takut pada satu perkara','Rasa takut yang jauh lebih besar daripada bahaya sebenar, seperti takut anjing, tempat tinggi atau jarum. Mengelak buat ia makin besar.','Rawatan dibuat dengan langkah kecil dan perlahan.'),
 c('','Fear of being apart','A strong worry about being away from home or family that gets in the way of school or sleep.','It can happen to teenagers too.',
   'Takut berpisah','Rasa risau yang kuat bila jauh dari rumah atau keluarga sehingga mengganggu sekolah atau tidur.','Remaja pun boleh mengalaminya.'),
 c('','Exam anxiety','A little pressure helps you focus. Too much makes your mind go blank and your heart race.','Split revision into small topics with short targets.',
   'Kebimbangan peperiksaan','Sedikit tekanan membantu fokus. Terlalu banyak buat fikiran kosong dan jantung laju.','Pecahkan ulang kaji kepada topik kecil dengan sasaran pendek.'),
 c('crowd','Two more you might hear about','Agoraphobia is a fear of places that feel hard to leave. Selective mutism is when a child cannot speak in some places.','Both can be treated.',
   'Dua lagi yang mungkin awak dengar','Agorafobia ialah takut pada tempat yang rasa susah untuk keluar. Selective mutism ialah bila kanak-kanak tak boleh bercakap di tempat tertentu.','Kedua-duanya boleh dirawat.'),
 c('','What helps, and when to get help','Anxiety is very treatable. Sleep, movement and less caffeine help, and so does talking therapy.','If it is not getting better, tell a parent, teacher, counsellor or doctor.',
   'Apa yang membantu, dan bila perlu bantuan','Kebimbangan boleh dirawat dengan baik. Tidur, bergerak dan kurang kafein membantu, begitu juga terapi bercakap.','Kalau tak makin baik, beritahu ibu bapa, guru, kaunselor atau doktor.')]
};

const css=`
.lc-pic{border-radius:18px;overflow:hidden;margin:0 0 16px;box-shadow:0 6px 18px rgba(0,0,0,.08)}
.lc-pic svg{width:100%;height:auto;display:block;aspect-ratio:400/190;max-height:210px}
.lc-fig{margin:0 0 16px;padding:12px;border-radius:18px;background:var(--card);border:1px solid var(--border)}
.lc-h{font-family:var(--ff-d);font-size:22px;color:var(--text);margin:0 0 8px;line-height:1.3;font-weight:600;text-wrap:balance}
.lc-s{font-size:15px;color:var(--text2);line-height:1.65;margin:0 0 14px}
.lc-k{display:flex;gap:10px;background:rgba(43,184,154,.12);border-radius:14px;padding:12px 14px;font-size:14px;font-weight:600;color:var(--text);line-height:1.5;margin:0 0 12px}
.lc-k .ic{flex:none;width:19px;height:19px;color:var(--primary-t);margin-top:1px}
.lc-more{border-top:1px solid var(--border);padding-top:4px}
.lc-more summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:7px;padding:10px 0;font-size:13px;font-weight:700;color:var(--primary-t);min-height:24px}
.lc-more summary::-webkit-details-marker{display:none}
.lc-more summary .ic{width:14px;height:14px;transition:transform .2s;transform:rotate(90deg)}
.lc-more[open] summary .ic{transform:rotate(-90deg)}
.lc-more summary:focus-visible{outline:2px solid var(--primary);outline-offset:2px;border-radius:8px}
.lc-more p{font-size:13.5px;color:var(--text2);line-height:1.8;margin:2px 0 6px}
.lc-in{animation:lcIn .35s ease-out}
@keyframes lcIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.lc-in{animation:none}.lc-more summary .ic{transition:none}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const ico=n=>'<svg class="ic" aria-hidden="true" focusable="false"><use href="#ph-'+n+'"/></svg>';
// v75: words inside the article pictures, in Malay
const FIG_MS={"Everyday worry":"Risau biasa",
  "Worth getting checked":"Elok diperiksa",
  "How strong":"Sekuat mana",
  "Fits the moment":"Sesuai dengan keadaan",
  "Much bigger than the moment":"Jauh lebih besar",
  "How long":"Berapa lama",
  "Passes":"Berlalu",
  "Keeps going for months":"Berterusan berbulan-bulan",
  "Gets in the way?":"Mengganggu?",
  "Life goes on":"Hidup berjalan biasa",
  "School, family or friends suffer":"Sekolah, keluarga, kawan terjejas",
  "Exams":"Exam",
  "Family":"Keluarga",
  "Health":"Kesihatan",
  "Friends":"Kawan",
  "The future":"Masa depan",
  "What":"Apa jadi",
  "if…?":"kalau…?",
  "Most attacks: about 5 to 20 minutes":"Kebanyakan serangan: sekitar 5 hingga 20 minit",
  "Peak":"Puncak",
  "Sudden":"Naik",
  "rise":"mendadak",
  "It passes":"Ia berlalu",
  "Before":"Sebelum",
  "&quot;What if I say":"&quot;Kalau saya",
  "something":"cakap benda",
  "stupid?&quot;":"bodoh?&quot;",
  "During":"Semasa",
  "&quot;Everyone is":"&quot;Semua orang",
  "looking at":"tengok",
  "me.&quot;":"saya.&quot;",
  "After":"Selepas",
  "&quot;Why did I":"&quot;Kenapa saya",
  "say that?&quot;":"cakap begitu?&quot;",
  "The avoidance loop":"Kitaran mengelak",
  "Fear":"Takut",
  "Avoid it":"Mengelak",
  "Quick relief":"Lega segera",
  "Fear grows":"Makin takut",
  "What usually helps: small steps":"Yang selalunya membantu: langkah kecil",
  "Read about it":"Baca tentangnya",
  "See a photo":"Tengok gambar",
  "Watch a video":"Tonton video",
  "Be near it, calmly":"Dekat, dengan tenang",
  "A normal stage":"Peringkat biasa",
  "Young children cry":"Anak kecil menangis",
  "when a parent leaves":"bila ibu bapa pergi",
  "They settle soon":"Mereka cepat tenang",
  "after":"selepas itu",
  "It eases as":"Ia berkurang bila",
  "they grow":"mereka membesar",
  "Worth getting help":"Elok dapatkan bantuan",
  "Much stronger than":"Jauh lebih kuat",
  "others the same age":"daripada rakan sebaya",
  "Stops school, sleep-":"Halang sekolah, tidur",
  "overs or going out":"di luar atau keluar",
  "Lasts weeks and":"Berminggu-minggu dan",
  "keeps coming back":"terus berulang",
  "Thoughts":"Fikiran",
  "Going blank":"Fikiran kosong",
  "Hard to focus":"Susah fokus",
  "&quot;I will fail&quot;":"&quot;Saya akan gagal&quot;",
  "Feelings":"Perasaan",
  "Tense":"Tegang",
  "Panicky":"Panik",
  "Out of control":"Hilang kawalan",
  "Body":"Badan",
  "Racing heart":"Jantung laju",
  "Churning stomach":"Perut bergelora",
  "Wobbly legs":"Kaki lemah",
  "Self-help tools, like the ones in LENA":"Alat bantu diri, seperti dalam LENA",
  "Talk to someone you trust":"Cakap dengan orang yang dipercayai",
  "A school counsellor or a doctor":"Kaunselor sekolah atau doktor",
  "Specialist care, if it is needed":"Rawatan pakar, kalau perlu",
  "You can start at any step":"Boleh mula di mana-mana langkah",
  "Two columns compare everyday worry with anxiety worth getting checked. Everyday worry fits the moment, passes, and life goes on. Anxiety worth getting checked is much bigger than the moment, keeps going for months, and gets in the way of school, family or friends.":"Dua lajur membandingkan risau biasa dengan kebimbangan yang elok diperiksa. Risau biasa sesuai dengan keadaan, berlalu, dan hidup berjalan seperti biasa. Kebimbangan yang elok diperiksa jauh lebih besar daripada keadaan, berterusan berbulan-bulan, dan mengganggu sekolah, keluarga atau kawan.",
  "A worry web. In the middle is &quot;What if?&quot;. Arrows go out to exams, family, health, friends and the future, and a dotted line jumps from one topic to the next.":"Jaringan kerisauan. Di tengahnya &quot;Apa jadi kalau?&quot;. Anak panah menuju ke exam, keluarga, kesihatan, kawan dan masa depan, dan garisan bertitik melompat dari satu topik ke topik lain.",
  "A panic attack drawn as a wave over 30 minutes. It rises suddenly, peaks within minutes, then falls and passes. A shaded band marks that most attacks last about 5 to 20 minutes.":"Serangan panik dilukis sebagai ombak selama 30 minit. Ia naik mendadak, sampai ke puncak dalam beberapa minit, kemudian turun dan berlalu. Jalur berwarna menunjukkan kebanyakan serangan berlangsung sekitar 5 hingga 20 minit.",
  "Three panels show social anxiety before, during and after a situation. Before: what if I say something stupid. During: everyone is looking at me. After: why did I say that.":"Tiga panel menunjukkan kebimbangan sosial sebelum, semasa dan selepas sesuatu keadaan. Sebelum: kalau saya cakap benda bodoh. Semasa: semua orang tengok saya. Selepas: kenapa saya cakap begitu.",
  "Top: the avoidance loop. Fear leads to avoiding it, which gives quick relief, which makes the fear grow, which leads back to fear. Bottom: four rising steps, read about it, see a photo, watch a video, be near it calmly. Small steps help the brain learn it is safe.":"Atas: kitaran mengelak. Rasa takut membawa kepada mengelak, yang memberi kelegaan segera, yang menambah rasa takut, dan kembali kepada rasa takut. Bawah: empat langkah menaik, baca tentangnya, tengok gambar, tonton video, berada dekat dengannya dengan tenang. Langkah kecil membantu otak belajar bahawa ia selamat.",
  "Two panels. A normal stage: young children cry when a parent leaves, settle soon after, and it eases as they grow. Worth getting help: much stronger than others the same age, stops school, sleepovers or going out, and lasts weeks and keeps coming back.":"Dua panel. Peringkat biasa: anak kecil menangis bila ibu bapa pergi, cepat tenang selepas itu, dan ia berkurang bila mereka membesar. Elok dapatkan bantuan: jauh lebih kuat daripada rakan sebaya, menghalang sekolah, tidur di luar atau keluar, dan berlarutan berminggu-minggu serta terus berulang.",
  "Exam anxiety shows up in three places. Thoughts: going blank, hard to focus, I will fail. Feelings: tense, panicky, out of control. Body: racing heart, churning stomach, wobbly legs.":"Kebimbangan peperiksaan muncul di tiga tempat. Fikiran: fikiran kosong, susah fokus, saya akan gagal. Perasaan: tegang, panik, hilang kawalan. Badan: jantung laju, perut bergelora, kaki lemah.",
  "Four steps of help, from self-help tools like the ones in LENA, to talking to someone you trust, to a school counsellor or a doctor, to specialist care if it is needed. You can start at any step.":"Empat langkah bantuan, daripada alat bantu diri seperti dalam LENA, kepada bercakap dengan orang yang dipercayai, kaunselor sekolah atau doktor, dan rawatan pakar kalau perlu. Awak boleh mula di mana-mana langkah."};
const figMs=f=>f.replace(/(>|aria-label=")([^<>"]+)(?=[<"])/g,(m,a,t)=>FIG_MS[t.trim()]?a+FIG_MS[t.trim()]:m);
/* The card for page i of an article, or '' if that page has none (Sources). */
window.LenaCards={
  has:t=>!!CARDS[t],
  html:function(title,i,page){
    if(page&&page.h==='Sources'&&CARDS[title])return '<div class="lc-in"><div class="lc-pic">'+PIC.links()+'</div><h3 class="lc-h">'+page.h+'</h3><div class="lc-s" style="font-size:14px">'+page.p+'</div></div>';
    const k=CARDS[title]&&CARDS[title][i];if(!k||!page)return '';
    const ms=window.LENA_LANG==='ms';
    // v75: the full text in Malay, if assets/i18n-ms.js has it
    const pm=ms&&window.LENA_MS&&LENA_MS.dict[page.p.replace(/\s+/g,' ').trim()];
    const pic=k.pic&&PIC[k.pic]?'<div class="lc-pic">'+PIC[k.pic]()+'</div>':(page.fig?'<figure class="lc-fig">'+(ms?figMs(page.fig):page.fig)+'</figure>':'');
    return '<div class="lc-in" data-i18n-skip>'+pic+'<h3 class="lc-h">'+(ms?k.hm:k.h)+'</h3><p class="lc-s">'+(ms?k.sm:k.s)+'</p>'+
      '<div class="lc-k">'+ico('lightbulb')+'<span>'+(ms?k.km:k.k)+'</span></div>'+
      '<details class="lc-more"><summary>'+ico('caret-right')+(ms?(pm?'Baca lagi':'Baca lagi (dalam bahasa Inggeris)'):'Read more')+'</summary><p>'+(pm||page.p)+'</p>'+
      (page.src?'<div class="af-src-line">'+(ms?'Sumber: ':'Source: ')+page.src+'</div>':'')+'</details></div>';
  },
  pics:PIC, cards:CARDS
};
})();
