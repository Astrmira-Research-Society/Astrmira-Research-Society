const main = document.getElementById("content");
const head = document.getElementById("masthead");
const foot = document.getElementById("colophon");
let en = new URLSearchParams(location.search).get("lang")==="en";
let field = "all";
let query = "";
let letter = "";
let view = "home";
let detail;
const l = (cn, english) => en ? english : cn;
const pick = pair => pair[+en];
const {members,papers,fields} = society;
const nameOf = m => en && m.roman ? m.roman : m.name;
const nav = {
  home:["首页","Home"], research:["成员研究","Research"], members:["学社成员","Members"],
  about:["关于学社","About"], join:["加入学社","Join us"]
};
const svg = path => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const arrow=svg('<path d="M4 12H20M14 6l6 6-6 6"/>');
const ext=svg('<path d="M5 19 19 5M6 5h13v13"/>');
const back=svg('<path d="M20 12H4m6-6-6 6 6 6"/>');
const earth=svg('<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>');
const sun=svg('<circle cx="12" cy="12" r="4.55"/><path d="M12 1.7v2.5m0 15.6v2.5M1.7 12h2.5m15.6 0h2.5M4.72 4.72l1.77 1.77m11.02 11.02 1.77 1.77m0-14.56-1.77 1.77M6.49 17.51l-1.77 1.77"/>');
const moon=svg('<path d="M20.9 14.2A9.24 9.24 0 0 1 9.8 3.1a9.18 9.18 0 1 0 11.1 11.1Z"/>');
const search=svg('<circle cx="10" cy="10" r="6.75"/><path d="m15 15 6 6"/>');
const brand = `<a href="#home" class="brand" aria-label="Astrmira Research Society"><span>Astrmira</span></a>`;
const go = (href,txt) => `<a class="go" href="${href}">${txt}${arrow}</a>`;
const out = (href,txt) => `<a class="out" target="_blank" rel="noreferrer" href="${href}">${txt}${ext}</a>`;
const paperLink = p => "#research/"+p.id;
const titleOf = p => l(p.zh.join(""),p.title);
// Prefer boundaries between phrases when long reading titles wrap.
function readingTitle(p) {
  if(en) return p.title;
  return p.zh.map(text=>`<span class="phrase">${text}</span>`).join("");
}
const summary = (k) => `<h2>${pick(nav[k])}</h2>`;
const displayDate = date => en ? new Date(date+"T12:00:00").toLocaleDateString("en-GB",{month:"short",day:"numeric",year:"numeric"}) : date.replaceAll("-",".");
function shell() {
  const menu = Object.keys(nav).filter(k=>k!=="join").map(k=>
    `<a href="#${k}" ${view===k?'aria-current="page"':""}>${pick(nav[k])}</a>`).join("");
  const join=`<a class="join-link" href="#join">${pick(nav.join)}${ext}</a>`;
  head.innerHTML=`<div class="wrap head-inner">
    ${brand}
    <nav id="navigation" aria-label="${l("主导航","Main navigation")}">${menu}${join}</nav>
    <div class="actions">
      <button type="button" id="theme">${moon}${sun}</button>
      <button type="button" id="language" aria-label="${l("Switch to English","Switch to Chinese")}">${earth}${l("EN","ZH")}</button>
    ${join}<button id="menu" type="button" aria-expanded="false" aria-controls="navigation" aria-label="${l("菜单","Menu")}"><span></span><span></span></button></div>
  </div>`;
  foot.innerHTML=`<div class="wrap foot-inner">
    <a href="#home" class="foot-brand"><span>Astrmira Research Society</span></a>
    <div class="foot-links"><a href="#about">${pick(nav.about)}</a><a href="#members">${pick(nav.members)}</a>${join}</div>
    <a class="up" href="#content" aria-label="${l('回到顶部','Back to top')}">${back}</a>
  </div>`;
  appearance(head.querySelector("#theme"));
  const toggle=head.querySelector("#menu");
  toggle.onclick=()=>{
    const opened=head.classList.toggle("opened");
    toggle.setAttribute("aria-expanded",String(opened));
  };
  head.querySelector("#language").onclick=()=>{
    en=!en;
    const url=new URL(location.href);
    if(en)url.searchParams.set("lang","en");
    else url.searchParams.delete("lang");
    if(url.protocol!=="file:") history.replaceState(null,"",url);
    render();
    head.querySelector("#language").focus({preventScroll:true});
  };
}

function paperRow(p) {
  return `<li><a class="paper-row" href="${paperLink(p)}">
    <span class="mini" style="view-transition-name:paper-${p.id}">${plate(p.plate)}</span>
    <div class="row-copy">
      <div class="notation"><span>${pick(fields[p.field])}</span><em></em>${l("预印本","Preprint")}</div>
      <h3>${readingTitle(p)}</h3>
      <div class="byline">${p.authors.join(", ")}</div>
    </div>
    <time datetime="${p.date}">${displayDate(p.date)}</time>${arrow}
  </a></li>`;
}

function home() {
  const selected=["25203424","25162256","25203293"].map(id=>papers.find(p=>p.id===id));
  return `<section class="front">
    <div class="mira" aria-hidden="true"></div>
    <div class="wrap hero">
      <div class="intro">
        <h1>${l('星芒学社','Astrmira<br>Research Society')}</h1>
        ${en?'':'<p class="subtitle" lang="en">Astrmira Research Society</p>'}
        <p class="welcome">${l('一个向所有学科开放的非营利学术社群。<br>独立研究者与高校、科研机构的同行<br>在这里交流想法、互读草稿、合作研究。','A nonprofit community open to every discipline. Independent researchers and colleagues at universities and research institutes exchange ideas, read each other’s drafts and work together.')}</p>
        ${go("#about",l("认识学社","About the society"))}
      </div>
    </div>
  </section>
  <section class="wrap split highlights">
    <div class="side"><h2>${l("研究选读","Selected research")}</h2>
      ${en?'':'<p class="side-en" lang="en">Selected research</p>'}
      ${go("#research",l("全部成员研究","All research"))}
    </div>
    <ul class="paper-list">${selected.map(paperRow).join("")}</ul>
  </section>
  <section class="wrap split company">
    <div class="side">${summary("members")}${en?'':'<p class="side-en" lang="en">Our members</p>'}</div>
    <div class="invitation">
      <p>${l("星芒学社欢迎各学科的<span class='phrase'>研究者加入。</span>我们希望独立研究者与<span class='phrase'>任职于</span>高校、科研机构的学者<span class='phrase'>能够</span>在此结识同行，相互切磋。","Astrmira welcomes researchers from all disciplines. We hope independent researchers and scholars at universities and research institutes will get to know one another and exchange ideas here.")}</p>
      <div class="ways">${go("#members",l('成员名录','Member directory'))}${go("#join",pick(nav.join))}</div>
    </div>
  </section>`;
}

function pageTitle(key, intro){
  return `<div class="page-title split"><div><h1>${pick(nav[key])}</h1>${en?"":`<div class="side-en" lang="en">${nav[key][1]}</div>`}</div>
    <p>${intro}</p></div>`;
}
function research(){
  const filters=Object.entries({all:["全部","All"],...fields}).map(([id,label])=>
    `<button type="button" data-field="${id}" aria-pressed="${id===field}">${pick(label)}</button>`).join("");
  return `<div class="wrap inside">
    ${pageTitle("research",l("这里收录成员独立或与他人合作的研究。每篇导读从研究问题谈起，并附上原文与作者署名。","A selection of work by members and their collaborators. Each reading note begins with a question and links to the original work."))}
    <div class="tools">
      <div class="filters" role="group" aria-label="${l("按学科筛选","Filter by field")}">${filters}</div>
      <label class="lookup">${search}<input type="search" id="query" autocomplete="off" aria-label="${l("查找研究","Search research")}" placeholder="${l("搜索题名或作者","Title or author")}"></label>
    </div>
    <div class="split archive">
      <div class="side"><div class="year">2026</div><p class="count" aria-live="polite"></p></div>
      <div id="results"></div>
    </div>
  </div>`;
}
function setupSearch(){
  const input=document.getElementById("query");
  input.value=query;
  function update(){
    const text=query.trim().toLowerCase();
    const filtered=papers.filter(p=>(field==="all"||p.field===field)&&
      [p.zh.join(""),p.title,...p.authors,p.id].some(v=>v.toLowerCase().includes(text)));
    main.querySelector(".count").textContent=l(filtered.length+" 篇预印本",filtered.length+" preprint"+(filtered.length===1?"":"s"));
    main.querySelectorAll("[data-field]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.field===field)));
    const area=document.getElementById("results");
    area.innerHTML=filtered.length?`<ul class="paper-list">${filtered.map(paperRow).join("")}</ul>`:
      `<div class="empty">${l("没有找到匹配的研究。","No matching research.")}<button class="go">${l("清除筛选","Clear filters")} ${arrow}</button></div>`;
    if(!filtered.length)area.querySelector("button").onclick=()=>{
      field="all";query="";input.value="";update();input.focus();
    };
  }
  input.oninput=()=>{query=input.value;update()};
  main.querySelectorAll("[data-field]").forEach(el=>el.onclick=()=>{field=el.dataset.field;update()});
  update();
}
const returnTo=key=>`<a href="#${key}" class="return">${back}${pick(nav[key])}</a>`;
function paperDetail(p){
  const doi="10.5281/zenodo."+p.id;
  const authors=p.authors.map(a=>a==="Xu Cao"?'<a href="#members/cao">Xu Cao</a>':a);
  const next=papers[(papers.indexOf(p)+1)%papers.length];
  return `<article class="inside wrap detail">
    ${returnTo("research")}
    <div class="split detail-body">
      <aside><div style="view-transition-name:paper-${p.id}">${plate(p.plate)}</div>
        <div class="legend">${pick(fields[p.field])}</div>
        <div class="date">${l("预印本","Preprint")} <span>·</span> ${displayDate(p.date)}</div>
      </aside>
      <div class="prose">
        <h1>${readingTitle(p)}</h1>
        ${en?'':`<p lang="en" class="original">${p.title}</p>`}
        <p class="authors">${authors.join('<span>, </span>')}</p>
        <h2>${l("研究问题","Question")}</h2><p>${pick(p.summary)}</p>
        <h2>${l("研究方法与发现","Approach and findings")}</h2><p>${pick(p.method)}</p>
        <div class="source">${out("https://doi.org/"+doi,l("在 Zenodo 阅读原文","Read on Zenodo"))}<span>DOI &nbsp; ${doi}</span></div>
      </div>
    </div>
    <div class="split next"><p>${l("下一篇","Next paper")}</p>${go(paperLink(next),"<span>"+readingTitle(next)+"</span>")}</div>
  </article>`;
}

function memberList(){
  return `<div class="inside wrap">
    ${pageTitle("members",l("我们因各自的研究问题相识。透过成员的研究兴趣和作品，找到愿意一起讨论的同行。","We get to know each other through the questions we study. Explore members’ interests and work to find someone to talk to."))}
    <div class="split directory">
      <div class="side"><div class="directory-label">${l("成员名录","Directory")}</div><p class="proof">${l("标为「示例」的人物为虚构，仅用于预览排版。","Profiles marked “Sample” are fictional layout examples.")}</p></div>
      <ul>${members.map(m=>`<li><a href="#members/${m.id}" class="person-row">
        <div class="person-title"><span style="view-transition-name:person-${m.id}">${bookplate(m)}</span><h2>${nameOf(m)}</h2>${m.sample?`<small>${l("示例","Sample")}</small>`:""}</div>
        <p>${pick(m.interests)}</p>${arrow}
      </a></li>`).join("")}</ul>
    </div>
    <div class="next split"><p>${l("成为一员","Membership")}</p>${go("#join",pick(nav.join))}</div>
  </div>`;
}
function member(m){
  const links=m.sample?`<span class="proof">${l("设计示例 · 虚构人物","Design sample · fictional profile")}</span>`:
    out(society.orcid,"ORCID &nbsp; 0009-0003-3054-2054");
  return `<article class="inside wrap detail">
    ${returnTo("members")}
    <div class="split detail-body profile">
      <aside><div style="view-transition-name:person-${m.id}">${bookplate(m)}</div></aside>
      <div class="prose">
        <h1>${nameOf(m)}</h1>
        <div class="author-link">${links}</div>
        <h2>${l("研究兴趣","Research interests")}</h2>
        <p>${pick(m.interests)}</p>
        <p>${pick(m.bio)}</p>
      </div>
    </div>
    ${m.sample?"":`<section class="split profile-research">
      <div class="side"><h2>${l("研究选读","Selected research")}</h2>${out(society.orcid,l("完整 ORCID 记录","Full ORCID record"))}</div>
      <ul class="paper-list">${papers.filter(p=>p.authors.includes(m.name)).map(paperRow).join("")}</ul>
    </section>`}
  </article>`;
}

function about(){
  const paragraphs=[
    [["创立初衷","Our purpose"],[
      "学社尤其关注独立研究者的学术生活。我们希望，无论研究者是否隶属于大学或科研机构，都能有机会与志趣相投的同行切磋学问，开展研究。",
      "We take a particular interest in the scholarly lives of independent researchers. Everyone should have the opportunity to exchange ideas and pursue research with peers who share their interests, whether or not they are affiliated with a university or research institute."
    ]],
    [["学术活动","Our activities"],[
      "学社现阶段以成员之间的学术交流与互助为主。成员可围绕各自的研究兴趣开展讨论、交换文稿、分享研究经验，亦可就共同感兴趣的课题开展合作。",
      "At present, the society focuses on scholarly exchange and mutual support among members. Members discuss their research, exchange drafts and share what they have learned. They may also collaborate on questions of common interest."
    ]],
    [["长远愿景","Looking ahead"],[
      "我们期望星芒学社逐步发展成为一个具有独立研究能力和良好学术声誉的国际性学术组织，举办学术会议，出版学术刊物，并在条件成熟时为研究者提供资助。",
      "We hope Astrmira will grow into an international scholarly society respected for the quality of its work and able to conduct research of its own. We aspire to host academic conferences, publish scholarly journals and, when resources permit, offer research grants."
    ]]
  ];
  return `<div class="inside wrap about">
    ${pageTitle('about',l("星芒学社（<span lang='en' class='phrase'>Astrmira Research Society</span>）是一个由研究者自发组成的非营利学术团体，旨在促进不同学科、不同背景的研究者之间的学术交流与合作。","Astrmira Research Society is a nonprofit scholarly association founded by researchers to foster dialogue and collaboration among scholars from different disciplines and backgrounds."))}
    <div class="atlas" aria-hidden="true"></div>
    ${paragraphs.map(([title,body])=>`<section class="split chapter"><h2>${pick(title)}</h2><p>${pick(body)}</p></section>`).join('')}
    <div class="next split"><p>${l("相互认识","Get involved")}</p><div class="ways">${go("#members",pick(nav.members))}${go("#join",pick(nav.join))}</div></div>
  </div>`;
}

function join(){
  return `<div class="inside wrap join">
    ${pageTitle("join",l("从你正在思考的一个问题开始。无论有没有发表过论文，都欢迎向我们介绍自己。","Start with a question on your mind. You are welcome to introduce yourself at any stage, including before your first publication."))}
    <div class="split chapter">
      <h2>${l("写一封短笺","A short letter")}</h2>
      <div class="letter">
        <p>${l("怎么称呼你？你最近在研究什么，又想和怎样的同行交流？如果有想分享的作品，附上链接就好。","How would you like to be addressed? What are you exploring, and who would you like to meet? Include a link to your work if you wish.")}</p>
        <label for="letter">${l("自我介绍","Your introduction")}</label>
        <textarea id="letter" rows="6" placeholder="${l('你好，我最近在研究……','Hello, I’ve been exploring…')}"></textarea>
        <div class="letter-actions"><button id="copy" class="go">${l("复制短笺","Copy letter")} ${arrow}</button><span id="status" role="status"></span></div>
        <p class="proof">${l("设计预览 · 入社邮箱待定。此处只供起草和复制，文字不会发送，刷新后清除。","Design preview · Contact address pending. This draft stays in the current page and is cleared on reload. Nothing is sent.")}</p>
      </div>
    </div>
  </div>`;
}
function setupLetter(){
  const input=document.getElementById("letter");
  const status=document.getElementById("status");
  input.value=letter;
  input.oninput=()=>{letter=input.value;status.textContent=""};
  document.getElementById("copy").onclick=async()=>{
    if(!letter.trim()){input.focus();status.textContent=l("请先写下你的介绍。","Write a few lines first.");return}
    try{await navigator.clipboard.writeText(letter);status.textContent=l("已复制","Copied")}
    catch{input.focus();input.select();status.textContent=l("文字已选中，请手动复制。","Text selected. Please copy it.")}
  };
}
function render(){
  const [section,id]=location.hash.slice(1).split("/");
  view=Object.hasOwn(nav,section)?section:"home";
  detail=view==="research"?papers.find(p=>p.id===id):view==="members"?members.find(m=>m.id===id):undefined;
  const pages={home,research,members:memberList,about,join};
  const heading=detail?(view==="research"?titleOf(detail):nameOf(detail)):pick(nav[view]);
  document.documentElement.lang=en?"en":"zh-CN";
  document.querySelector(".skip").textContent=l("跳至正文","Skip to content");
  document.title=(view==="home"?"":heading+" · ")+l("星芒学社 · ","")+"Astrmira Research Society";
  document.body.dataset.page=view;
  head.classList.remove("opened");
  shell();
  main.innerHTML=detail?(view==="research"?paperDetail(detail):member(detail)):pages[view]();
  if(view==="research"&&!detail)setupSearch();
  if(view==="join")setupLetter();
}
document.addEventListener("click",e=>{
  const a=e.target.closest("a");
  if(!a)return;
  if(a.getAttribute("href")==="#content"){
    e.preventDefault();main.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }else if(a.getAttribute("href")===location.hash){
    head.classList.remove("opened");
    head.querySelector("#menu").setAttribute("aria-expanded","false");
    window.scrollTo(0,0);
  }
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&head.classList.contains("opened")){
    head.querySelector("#menu").click();
    head.querySelector("#menu").focus();
  }
});
window.addEventListener("hashchange",()=>{
  const navigate=()=>{
    render();
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  };
  if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    document.startViewTransition(navigate);
  }else navigate();
});
render();
