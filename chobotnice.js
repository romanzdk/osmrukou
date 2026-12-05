(function(){
  if(!document.body.classList.contains('wire')) return;
  const NS='http://www.w3.org/2000/svg';
  document.querySelectorAll('.octo-svg').forEach(svg=>{const out=svg.querySelector('.tents');out.innerHTML='';
  const mk=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
  svg.querySelectorAll('.tent').forEach((p,k)=>{
    const len=p.getTotalLength(), L=[], R=[], g=mk('g',{class:'wt'});
    const V=true,W=t=>7*Math.pow(1-t,1.25)+0.6;
    for(let s=0;s<=len;s+=2){const t=s/len,a=p.getPointAtLength(s),b=p.getPointAtLength(Math.min(s+0.5,len)),dx=b.x-a.x||0.0001,dy=b.y-a.y,m=Math.hypot(dx,dy),nx=-dy/m,ny=dx/m,w=W(t);
      L.push([a.x+nx*w,a.y+ny*w]);R.push([a.x-nx*w,a.y-ny*w]);
      if(V){if(s>5 && Math.round(s)%6===0 && t<0.9) g.appendChild(mk('circle',{cx:a.x-nx*w*0.3,cy:a.y-ny*w*0.3,r:Math.max(w*0.34,0.5),class:'sk'}));} else if(s>8 && Math.round(s)%8===0 && t<0.92) g.appendChild(mk('line',{x1:a.x+nx*w*0.85,y1:a.y+ny*w*0.85,x2:a.x-nx*w*0.85,y2:a.y-ny*w*0.85,class:'tick'}));}
    const d='M'+L.map(q=>q.join(',')).join('L')+'L'+R.reverse().map(q=>q.join(',')).join('L')+'Z';
    g.insertBefore(mk('path',{d,class:'ribbon'}),g.firstChild);
    const e=p.getPointAtLength(len);g.appendChild(mk('circle',{cx:e.x,cy:e.y,r:2.6,class:'tip'}));
    const pk=mk('circle',{r:2.4,class:'packet'});pk.style.offsetPath=`path('${p.getAttribute('d')}')`;pk.style.animationDelay=(-k*0.37)+'s';if(k>=4)pk.style.animationDirection='reverse';g.appendChild(pk);
    out.appendChild(g);
  });});
})();
