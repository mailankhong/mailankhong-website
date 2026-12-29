// Run from the site root. Publish articles with the site's usual og:type,
// article:published_time, H1 and canonical URL. An article:section sets the topic.
import {readFileSync as read,writeFileSync as write,readdirSync,existsSync} from 'node:fs';
const base='https://www.mailankhong.com';
const home=read('index.html','utf8');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().replace(/&(?:amp|lt|gt|quot|apos|#39|#x27|nbsp|rsquo|lsquo|rdquo|ldquo);/g,x=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'",'&#x27;':"'",'&nbsp;':' ','&rsquo;':'’','&lsquo;':'‘','&rdquo;':'”','&ldquo;':'“'}[x]));
const attrs=t=>Object.fromEntries([...t.matchAll(/([\w-]+)\s*=\s*(["'])(.*?)\2/gs)].map(m=>[m[1],m[3]]));
const topics={
 'AI & search':['ai-content-systems','ai-search-test-log','get-cited-by-chatgpt','ai-detectors','what-is-ai-slop'],
 'LinkedIn':['linkedin-for-teams','hiring-for-linkedin-content','write-a-linkedin-post','linkedin-impressions','linkedin-post-image-size','linkedin-post-formats','linkedin-profile-optimization','linkedin-thought-leader-ads'],
 'Content strategy':['b2b-content-pipeline','content-distribution-strategy','content-pillars','content-matrix','content-is-king','interest-media'],
 'Writing':['b2b-copywriting','newsjacking','content-repurposing']
};
const posts=[];
for(const file of readdirSync('.').filter(p=>/^[a-z0-9-]+\.html$/.test(p)&&p!=='blog.html')){
 const html=read(file,'utf8'),slug=file.slice(0,-5);
 const meta={};
 for(const tag of html.match(/<meta\b[^>]*>/gi)||[]){
  const a=attrs(tag);meta[a.property||a.name]=a.content;
 }
 if(meta['og:type']!=='article'||/noindex/i.test(meta.robots||''))continue;
 const date=meta['article:published_time']?.slice(0,10),title=plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'');
 const canonical=(html.match(/<link\b[^>]*>/gi)||[]).map(attrs).find(l=>l.rel==='canonical')?.href;
 if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(date)||canonical!==base+'/'+slug)throw Error('Missing or inconsistent article metadata in '+file);
 const topic=meta['article:section']||Object.keys(topics).find(k=>topics[k].includes(slug))||(/linkedin/i.test(slug)?'LinkedIn':/\b(ai|chatgpt|aeo)\b/i.test(slug)?'AI & search':'Content strategy');
 const cover='assets/articles/'+slug+'/cover.jpg';
 posts.push({slug,title,topic,date,canonical,desc:plain(meta.description||''),cover:existsSync(cover)?cover:null});
}
posts.sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title));
if(!posts.length)throw Error('No articles detected');
const header=home.match(/<header[\s\S]*?<\/header>/)[0].replaceAll('href="#','href="/#').replace('href="/blog"','href="/blog" aria-current="page"');
const footer=home.match(/<footer>[\s\S]*?<\/footer>/)[0];
const head=home.slice(home.indexOf('<link rel="icon"'),home.indexOf('<link rel="stylesheet" href="assets/css/stories.css">'));
const collection={"@context":"https://schema.org","@type":"CollectionPage",url:base+'/blog',name:'Blog by Mai-Lan Khong',inLanguage:'en',author:{'@type':'Person',name:'Mai-Lan Khong','@id':base+'/#person',url:base+'/about-me'},mainEntity:{'@type':'ItemList',numberOfItems:posts.length,itemListOrder:'https://schema.org/ItemListOrderDescending',itemListElement:posts.map((a,i)=>({'@type':'ListItem',position:i+1,name:a.title,url:a.canonical}))}};
const title='Blog | B2B content, LinkedIn and AI search | Mai-Lan Khong';
const summary='Articles by Mai-Lan Khong on content engineering, writing for B2B buyers, building a team on LinkedIn and getting cited in AI search.';
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const cards=posts.map((a,i)=>{
 const description=a.slug==='content-repurposing'?'One customer call can give you a post, a diagram and a guide. How do you decide which ideas deserve another format?':a.desc;
 const money=a.cover?'<div class="cover"><img src="'+a.cover+'" alt="" width="1536" height="800" '+(i?'loading="lazy" decoding="async"':'fetchpriority="high"')+'></div>':'';
 return '<article data-topic="'+esc(a.topic)+'"><a href="/'+a.slug+'">'+money+
 '<div class="copy"><div class="dateline"><span>'+esc(a.topic)+'</span><time datetime="'+a.date+'">'+dateFormat.format(new Date(a.date))+'</time></div>'+
 '<h2>'+esc(a.title)+'</h2><p>'+esc(description)+'</p><span class="read">Read article <span aria-hidden="true">→</span></span></div></a></article>';
}).join('\n');
const filters=['All',...new Set([...Object.keys(topics),...posts.map(a=>a.topic)])].filter(k=>k==='All'||posts.some(a=>a.topic===k)).map(k=>'<button type="button" aria-pressed="'+(k==='All')+'">'+esc(k)+'</button>').join('');
const og=base+'/'+(posts.find(a=>a.cover)?.cover||'brand_assets/mailan%20-%20about%20me.webp');
const page=`<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="canonical" href="${base}/blog">
<meta name="description" content="${summary}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${summary}">
<meta property="og:url" content="${base}/blog">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(collection).replaceAll('<','\\u003c')}</script>
${head}
<link rel="stylesheet" href="assets/css/blog.css">
<script src="assets/js/editorial.js" defer></script>
<script src="assets/js/blog.js" defer></script>
</head>
<body data-layout="blog" class="frontal-dark">
${header}
<main class="journal">
<div class="journal-heading"><h1>Blog</h1><label hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input aria-label="Search articles" placeholder="Search articles" type="search" autocomplete="off"></label></div>
<div class="filters"><div role="group" aria-label="Filter by topic" hidden>${filters}</div><span role="status">${posts.length} articles</span></div>
<div class="entries">${cards}</div>
<div class="empty" hidden><h2>No articles found.</h2><button type="button">Clear search and filters</button></div>
</main>
${footer}
</body></html>\n`;
write('blog.html',page);
write('index.html',home.replace(/Browse all \d+ articles/,'Browse all '+posts.length+' articles'));
let sitemap=read('sitemap.xml','utf8');
for(const {canonical,date} of [...posts,{canonical:base+'/blog',date:posts[0].date>'2026-12-29'?posts[0].date:'2026-12-29'}]){
 if(!sitemap.includes('<loc>'+canonical+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url>\n    <loc>'+canonical+'</loc>\n    <lastmod>'+date+'</lastmod>\n  </url>\n</urlset>');
}
sitemap=sitemap.replace(/(<loc>https:\/\/www.mailankhong.com\/blog<\/loc>\s*<lastmod>)([\d-]+)/,(_,prefix,last)=>prefix+(posts[0].date>last?posts[0].date:last));
write('sitemap.xml',sitemap);
console.log('Indexed '+posts.length+' articles');
