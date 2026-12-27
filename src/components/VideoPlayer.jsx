import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';import {videos,videoSettings} from '../config/videoSettings';
const SLOTS=3; // active video + up to two preloaded upcoming videos. Only the active slot is ever audible.
const seg=k=>videoSettings[k]?.segment||{};
const VideoPlayer=forwardRef(function VideoPlayer(props,ref){
  const els=useRef([]),active=useRef(-1),raf=useRef(0),[shown,setShown]=useState(-1),cb=useRef(props);cb.current=props;
  const cur=()=>els.current[active.current];
  const holds=key=>els.current.findIndex(v=>v&&v.dataset.key===key);
  const arm=v=>{const s=seg(v.dataset.key).start;if(s)v.addEventListener('loadedmetadata',()=>{v.currentTime=s},{once:true})}; // buffer from the segment start
  const assign=(i,key)=>{const v=els.current[i];v.pause();v.dataset.key=key;v.dataset.try='0';v.muted=true;v.preload='auto';v.src=videos[key][0];arm(v);v.load()};
  const nextSrc=v=>{const l=videos[v.dataset.key],n=+v.dataset.try+1;if(!l||n>=l.length)return false;v.dataset.try=String(n);v.src=l[n];arm(v);v.load();return true};
  const ready=v=>new Promise((res,rej)=>{const evs=['canplay','canplaythrough','loadeddata','error'];
    const off=()=>evs.forEach(e=>v.removeEventListener(e,check));
    function check(){if(v.readyState>=3){off();res()}else if(v.error&&!nextSrc(v)){off();rej(v.error)}}
    evs.forEach(e=>v.addEventListener(e,check));check()});
  const stopWatch=()=>{cancelAnimationFrame(raf.current);raf.current=0};
  // Frame-accurate segment end: pauses on the first frame at or after `end`.
  const watch=(v,key,end)=>{stopWatch();if(!end)return;const tick=()=>{if(v.currentTime>=end){v.pause();cb.current.onSegmentEnd?.(key)}else raf.current=requestAnimationFrame(tick)};raf.current=requestAnimationFrame(tick)};
  useEffect(()=>stopWatch,[]);
  useImperativeHandle(ref,()=>({
    preload(keys){keys.forEach(k=>{if(holds(k)>=0)return;const i=els.current.findIndex((v,j)=>j!==active.current&&!keys.includes(v.dataset.key));if(i>=0)assign(i,k)})},
    async play(key,{muted,loop,paused=false}){let i=holds(key);if(i<0){i=els.current.findIndex((v,j)=>j!==active.current);assign(i,key)}
      const v=els.current[i];await ready(v);
      const old=cur();if(old&&old!==v){old.pause();old.muted=true}
      stopWatch();const s=seg(key);
      v.volume=1;v.muted=muted;v.loop=loop;v.currentTime=paused?.001:(s.start||0);active.current=i;setShown(i);
      if(paused){v.pause();return}
      watch(v,key,s.end);await v.play()},
    pause(){const v=cur();v&&v.pause()},
    setMuted(m){const v=cur();if(v)v.muted=m},
    resume(){const v=cur();return v?v.play():Promise.resolve()},
    state(){const v=cur();return v?{key:v.dataset.key,t:v.currentTime,paused:v.paused}:null},
    hasAudio(){const v=cur();if(!v)return true;if('mozHasAudio' in v)return v.mozHasAudio;if('webkitAudioDecodedByteCount' in v)return v.webkitAudioDecodedByteCount>0;if(v.audioTracks)return v.audioTracks.length>0;return true},
    // Called inside the first tap: lets mobile browsers allow later audio playback on every slot.
    unlock(){els.current.forEach((v,i)=>{if(!v.dataset.key)return;if(i===active.current){v.muted=false;return}
      v.volume=0;v.muted=false;const p=v.play();if(p)p.then(()=>{if(i!==active.current){v.pause();v.currentTime=seg(v.dataset.key).start||0;v.muted=true}v.volume=1}).catch(()=>{v.volume=1})})},
  }));
  return <div className="stage">{Array.from({length:SLOTS},(_,i)=>
    <video key={i} ref={el=>{els.current[i]=el}} className={i===shown?'on':''} playsInline preload="auto" disablePictureInPicture
      onEnded={e=>i===active.current&&cb.current.onEnded?.(e.currentTarget.dataset.key)}
      onTimeUpdate={e=>i===active.current&&cb.current.onTime?.(e.currentTarget.currentTime,e.currentTarget.dataset.key)}/>)}</div>;});
export default VideoPlayer;
