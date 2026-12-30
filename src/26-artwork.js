  // Cache decoded Image objects, not object URLs or credentials. Browser HTTP caching remains authoritative.
  const ARTWORK_CACHE=new Map();
  function artworkEntry(url){
    let entry=ARTWORK_CACHE.get(url);const now=Date.now();
    if(entry&&now-entry.at<120000){ARTWORK_CACHE.delete(url);ARTWORK_CACHE.set(url,entry);return entry;}
    const image=new Image();image.decoding='async';entry={image,at:now,ready:false};
    image.onload=()=>{entry.ready=true;};image.onerror=()=>{if(ARTWORK_CACHE.get(url)===entry)ARTWORK_CACHE.delete(url);};
    image.src=url;ARTWORK_CACHE.delete(url);boundedSet(ARTWORK_CACHE,url,entry);return entry;
  }
  AppleTvPlayerCard.prototype._setArtwork=function(url){
    if(!this._config.low_performance_mode){const entry=artworkEntry(url);this._art.src=entry.image.src;}
    else this._art.src=url;
  };
