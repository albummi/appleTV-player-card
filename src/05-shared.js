  const CLOCK=(()=>{const cards=new Set();let timer=0;return {add(c){cards.add(c);if(!timer)timer=setInterval(()=>cards.forEach(c=>c._clock()),1000);},delete(c){cards.delete(c);if(!cards.size){clearInterval(timer);timer=0;}}};})();
  const COLOR_CACHE=new Map();
  function boundedSet(map,k,v){if(map.size>=64)map.delete(map.keys().next().value);map.set(k,v);}
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
