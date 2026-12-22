(function(){
  if(!document.body.classList.contains('wire')) return;
  const NS='http://www.w3.org/2000/svg';
  const mk=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
  const W=t=>7*Math.pow(1-t,1.25)+0.6;
  const draw=svg=>{const out=svg.querySelector('.tents'),frag=document.createDocumentFragment();svg.dataset.drawn='1';
  svg.querySelectorAll('.tent').forEach((p,k)=>{
    const len=p.getTotalLength(), L=[], R=[], g=mk('g',{class:'wt'}), P=[];
    for(let s=0;s<=len;s+=2)P.push([s,p.getPointAtLength(s)]);
    const end=p.getPointAtLength(len);
    P.forEach(([s,a],i)=>{const b=i+1<P.length?P[i+1][1]:end,c=b.x===a.x&&b.y===a.y&&i>0?P[i-1][1]:null;
      let dx=c?a.x-c.x:b.x-a.x,dy=c?a.y-c.y:b.y-a.y;dx=dx||0.0001;
      const t=s/len,m=Math.hypot(dx,dy),nx=-dy/m,ny=dx/m,w=W(t);
      L.push([a.x+nx*w,a.y+ny*w]);R.push([a.x-nx*w,a.y-ny*w]);
      if(s>5 && Math.round(s)%6===0 && t<0.9) g.appendChild(mk('circle',{cx:a.x-nx*w*0.3,cy:a.y-ny*w*0.3,r:Math.max(w*0.34,0.5),class:'sk'}));});
    const d='M'+L.map(q=>q.join(',')).join('L')+'L'+R.reverse().map(q=>q.join(',')).join('L')+'Z';
    g.insertBefore(mk('path',{d,class:'ribbon'}),g.firstChild);
    g.appendChild(mk('circle',{cx:end.x,cy:end.y,r:2.6,class:'tip'}));
    const pk=mk('circle',{r:2.4,class:'packet'});pk.style.offsetPath=`path('${p.getAttribute('d')}')`;pk.style.animationDelay=(-k*0.37)+'s';if(k>=4)pk.style.animationDirection='reverse';g.appendChild(pk);
    frag.appendChild(g);
  });
  out.replaceChildren(frag);};
  // Only one of the two layouts is visible; match CSS breakpoint to avoid a synchronous layout read.
  const mq=matchMedia('(max-width: 640px)');
  const svgs=[...document.querySelectorAll('.octo-svg')];
  const drawVisible=()=>{const svg=document.querySelector(mq.matches?'.octo-v':'.octo-h');if(svg&&!svg.dataset.drawn)draw(svg);};
  drawVisible();
  if(svgs.some(svg=>!svg.dataset.drawn))mq.addEventListener('change',drawVisible);
  // Packets glow via drop-shadow, which keeps the mobile GPU busy even when the hero is scrolled away.
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)));svgs.forEach(svg=>io.observe(svg));}
})();
