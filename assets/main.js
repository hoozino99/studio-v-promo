'use strict';
var lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));},smoothWheel:true});
(function raf(t){lenis.raf(t);requestAnimationFrame(raf);})(0);
gsap.registerPlugin(ScrollTrigger);
lenis.on('scroll',ScrollTrigger.update);
gsap.ticker.add(function(t){lenis.raf(t*1000);});
gsap.ticker.lagSmoothing(0);
var rObs=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-visible');rObs.unobserve(e.target);}});},{threshold:.13});
document.querySelectorAll('.reveal:not(.is-visible)').forEach(function(e){rObs.observe(e);});
var navEl=document.getElementById('nav');
ScrollTrigger.create({trigger:'body',start:'80px top',onEnter:function(){navEl.classList.add('scrolled');},onLeaveBack:function(){navEl.classList.remove('scrolled');}});
document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href').slice(1);var t=document.getElementById(id);if(t){e.preventDefault();lenis.scrollTo(t,{offset:-72});}});});
var navMob=document.getElementById('navMob'),navHam=document.getElementById('navHam');
var mobOpen=false;
function toggleMob(){mobOpen=!mobOpen;navMob.classList.toggle('open',mobOpen);document.body.style.overflow=mobOpen?'hidden':'';var sp=navHam.querySelectorAll('span');if(mobOpen){sp[0].style.cssText='transform:rotate(45deg) translate(4px,4.5px)';sp[1].style.opacity='0';sp[2].style.cssText='transform:rotate(-45deg) translate(4px,-4.5px)';}else{[].forEach.call(sp,function(s){s.style.cssText='';});}}
navHam.addEventListener('click',toggleMob);
navMob.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(mobOpen)toggleMob();});});
(function(){
  if(window.matchMedia('(pointer:coarse)').matches)return;
  var ring=document.getElementById('cRing'),dot=document.getElementById('cDot');
  var mx=0,my=0,rx=0,ry=0;
  document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;});
  function lerp(a,b,t){return a+(b-a)*t;}
  (function anim(){rx=lerp(rx,mx,.25);ry=lerp(ry,my,.25);ring.style.left=rx+'px';ring.style.top=ry+'px';dot.style.left=mx+'px';dot.style.top=my+'px';requestAnimationFrame(anim);})();
  var mo=new MutationObserver(function(){document.querySelectorAll('.wcard').forEach(function(el){if(el._cb)return;el._cb=true;el.addEventListener('mouseenter',function(){ring.classList.remove('hover');ring.classList.add('view');});el.addEventListener('mouseleave',function(){ring.classList.remove('view');});});});
  var wGrid=document.getElementById('wGrid');if(wGrid)mo.observe(wGrid,{childList:true});
  document.querySelectorAll('a,button,.fbtn,.spcard,.cat').forEach(function(el){el.addEventListener('mouseenter',function(){if(!ring.classList.contains('view')&&!ring.classList.contains('play'))ring.classList.add('hover');});el.addEventListener('mouseleave',function(){ring.classList.remove('hover');});});
  var srl=document.querySelector('.showreel');if(srl){srl.addEventListener('mouseenter',function(){ring.classList.add('play');});srl.addEventListener('mouseleave',function(){ring.classList.remove('play');});}
})();
(function(){
  var canvas=document.getElementById('bg-canvas'),ctx=canvas.getContext('2d');
  var mob=window.matchMedia('(max-width:768px)').matches;
  var N=mob?45:140,DPR=Math.min(devicePixelRatio,2),MD=120;
  var W,H,pts=[],mouse={x:-999,y:-999};
  function resize(){W=canvas.width=window.innerWidth*DPR;H=canvas.height=window.innerHeight*DPR;canvas.style.width=window.innerWidth+'px';canvas.style.height=window.innerHeight+'px';}
  function P(){this.x=Math.random()*W;this.y=Math.random()*H;this.vx=(Math.random()-.5)*.45;this.vy=(Math.random()-.5)*.45;this.r=Math.random()*1.4+.5;this.a=Math.random()*.45+.08;}
  P.prototype.tick=function(){this.x+=this.vx;this.y+=this.vy;if(this.x<0)this.x=W;if(this.x>W)this.x=0;if(this.y<0)this.y=H;if(this.y>H)this.y=0;var dx=this.x-mouse.x*DPR,dy=this.y-mouse.y*DPR,d=Math.sqrt(dx*dx+dy*dy),rep=72*DPR;if(d<rep){var f=(rep-d)/rep;this.vx+=(dx/d)*f*.7;this.vy+=(dy/d)*f*.7;}this.vx*=.982;this.vy*=.982;};
  function draw(){ctx.clearRect(0,0,W,H);var maxD=MD*DPR;for(var i=0;i<pts.length;i++){for(var j=i+1;j<pts.length;j++){var dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d=Math.sqrt(dx*dx+dy*dy);if(d<maxD){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.strokeStyle='rgba(92,224,255,'+(1-d/maxD)*.11+')';ctx.lineWidth=.8;ctx.stroke();}}}pts.forEach(function(p){p.tick();ctx.beginPath();ctx.arc(p.x,p.y,p.r*DPR,0,Math.PI*2);ctx.fillStyle='rgba(92,224,255,'+p.a+')';ctx.fill();});}
  (function loop(){if(!document.hidden)draw();requestAnimationFrame(loop);})();
  resize();for(var i=0;i<N;i++)pts.push(new P());
  window.addEventListener('resize',resize);
  document.addEventListener('mousemove',function(e){mouse.x=e.clientX;mouse.y=e.clientY;});
})();
