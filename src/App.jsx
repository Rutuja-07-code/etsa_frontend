import {useCallback,useEffect,useRef,useState} from 'react';
import VideoPlayer from './components/VideoPlayer';import PasswordScreen from './components/PasswordScreen';import CinematicTransition from './components/CinematicTransition';
import FinalMessage from './components/FinalMessage';import GateLetterReveal from './components/GateLetterReveal';import SoundControl from './components/SoundControl';import {videoSettings} from './config/videoSettings';
// Story states: CLOCK, GATE, GATE_PROMPT, MINDFLAYER, PASSWORD, SUCCESS, FAILURE, SUCCESS_MESSAGE, FAILURE_MESSAGE
const VIDEO_FOR={CLOCK:'clock',GATE:'gate',GATE_PROMPT:'gate',MINDFLAYER:'mindflayer',PASSWORD:'mindflayer',SUCCESS:'success',SUCCESS_MESSAGE:'success',FAILURE:'failure',FAILURE_MESSAGE:'failure'};
const PRELOAD={CLOCK:['gate','mindflayer'],GATE:['mindflayer'],GATE_PROMPT:['mindflayer'],MINDFLAYER:['success','failure'],PASSWORD:['success','failure']};
const debug=typeof location!=='undefined'&&new URLSearchParams(location.search).has('debug'); // add ?debug to see the video clock
export default function App(){
  const player=useRef(null),busy=useRef(false),target=useRef(null),covering=useRef(false),booted=useRef(false),phaseRef=useRef('CLOCK'),soundRef=useRef(true),liveRef=useRef(false),audioChecked=useRef(false);
  const [phase,setPhaseState]=useState('CLOCK'),[veil,setVeil]=useState(true),[loading,setLoading]=useState(true),[error,setError]=useState(false),[blocked,setBlocked]=useState(false),[sound,setSound]=useState(true),[caption,setCaption]=useState(false),[dbg,setDbg]=useState(''),[clockLive,setClockLive]=useState(false),[noAudio,setNoAudio]=useState(false),[gateReveal,setGateReveal]=useState(false);
  soundRef.current=sound;
  const setPhase=useCallback(p=>{const n=typeof p==='function'?p(phaseRef.current):p;phaseRef.current=n;setPhaseState(n)},[]);
  const setLive=v=>{liveRef.current=v;setClockLive(v)};
  const startVideo=useCallback(async next=>{const key=VIDEO_FOR[next],pl=player.current;
    setLoading(true);setError(false);setBlocked(false);
    try{await pl.play(key,{muted:next==='CLOCK'||!soundRef.current,loop:next==='CLOCK',paused:next==='CLOCK'})} // the clock waits on its first frame until the first tap
    catch(e){if(e&&e.name==='NotAllowedError')setBlocked(true);else setError(true)}
    finally{setLoading(false)}
    if(PRELOAD[next])pl.preload(PRELOAD[next])},[]);
  const go=useCallback(n=>{if(busy.current)return false;busy.current=true;target.current=n;setVeil(true);return true},[]);
  const onCovered=useCallback(async()=>{const n=target.current;if(!n||covering.current)return;covering.current=true;
    if(n==='CLOCK'){setLive(false);audioChecked.current=false;setNoAudio(false)}
    setPhase(n);await startVideo(n);setVeil(false)},[startVideo,setPhase]);
  const onClear=useCallback(()=>{if(!covering.current)return;covering.current=false;busy.current=false;target.current=null},[]);
  useEffect(()=>{if(booted.current)return;booted.current=true;busy.current=true;covering.current=true;startVideo('CLOCK').then(()=>setVeil(false))},[startVideo]);
  // 1st tap: start the clock WITH sound (inside the gesture, so browsers allow it). Next tap: pause it and open the gate.
  const begin=useCallback(async()=>{if(phaseRef.current!=='CLOCK')return;const pl=player.current;
    if(!liveRef.current){if(busy.current)return;setLive(true);setError(false);pl.unlock();pl.setMuted(!soundRef.current);
      try{await pl.resume()}catch(e){setLive(false);if(e&&e.name==='NotAllowedError')setBlocked(true);else setError(true)}return}
    const s=pl.state();if(!s||s.t<videoSettings.clock.minPlaySeconds)return;
    if(go('GATE'))pl.pause()},[go]);
  useEffect(()=>{if(phase!=='CLOCK')return;const k=e=>{if(e.key==='Enter'||e.key===' ')begin()};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[phase,begin]);
  useEffect(()=>{if(phaseRef.current==='CLOCK'&&!liveRef.current)return;player.current?.setMuted(!sound)},[sound]);
  const onTime=useCallback((t,key)=>{
    if(key==='gate' && t>=20) setGateReveal(true);
    if(key==='mindflayer'&&t>=videoSettings.mindflayer.passwordAt)setPhase(p=>p==='MINDFLAYER'?'PASSWORD':p); // video keeps playing behind it
    if(key==='clock'&&t>=1.5&&!audioChecked.current&&liveRef.current&&soundRef.current){audioChecked.current=true;
      if(!player.current.hasAudio()){console.warn('clock.mp4: no audio track was decoded');setNoAudio(true)}}},[setPhase]);
  const onSegmentEnd=useCallback(key=>{if(key==='gate')setPhase(p=>p==='GATE'?'GATE_PROMPT':p)},[setPhase]); // gate segment finished: paused on its last frame
  const onEnded=useCallback(key=>{if(VIDEO_FOR[phaseRef.current]!==key)return;
    if(key==='gate')setPhase(p=>p==='GATE'?'GATE_PROMPT':p);
    else if(key==='mindflayer')setPhase(p=>p==='MINDFLAYER'?'PASSWORD':p);
    else if(key==='success'){player.current.pause();setPhase(p=>p==='SUCCESS'?'SUCCESS_MESSAGE':p)} // final frame stays on screen
    else if(key==='failure'){player.current.pause();setPhase(p=>p==='FAILURE'?'FAILURE_MESSAGE':p)}},[setPhase]);
  const closeGate=()=>{if(phaseRef.current==='GATE_PROMPT'&&go('MINDFLAYER'))player.current.pause()};
  useEffect(()=>{if(phase!=='FAILURE'&&!debug){setCaption(false);return}let id;const f=videoSettings.failure;
    const tick=()=>{const s=player.current?.state();if(s){if(phase==='FAILURE')setCaption(s.key==='failure'&&!s.paused&&s.t>=f.captionStart&&s.t<f.captionStart+f.captionDuration);if(debug)setDbg(`${s.key} ${s.t.toFixed(2)}s`)}id=requestAnimationFrame(tick)};
    id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[phase]);
  const retry=()=>startVideo(phaseRef.current);
  const resume=()=>{setBlocked(false);setLive(true);player.current.resume().catch(()=>setBlocked(true))};
  return <div className="app" onPointerDown={phase==='CLOCK'?begin:undefined}>
    <VideoPlayer ref={player} onTime={onTime} onEnded={onEnded} onSegmentEnd={onSegmentEnd}/>
    {phase==='CLOCK'&&!veil&&<p className="hint">TIME IS RUNNING OUT...</p>}
    {(phase==='GATE'||phase==='GATE_PROMPT')&&gateReveal&&<GateLetterReveal/>}
    {phase==='GATE_PROMPT'&&<button className="cta" onClick={closeGate} disabled={veil}>CLOSE IT</button>}
    {phase==='PASSWORD'&&<PasswordScreen onCorrect={()=>go('SUCCESS')} onWrong={()=>go('FAILURE')}/>}
    {caption&&<p className="caption" aria-live="polite">{videoSettings.failure.caption}</p>}
    {phase==='SUCCESS_MESSAGE'&&<FinalMessage variant="success" onReplay={()=>go('CLOCK')}/>}
    {phase==='FAILURE_MESSAGE'&&<FinalMessage variant="failure" onReplay={()=>go('CLOCK')}/>}
    <CinematicTransition active={veil} onCovered={onCovered} onClear={onClear}/>
    {loading&&<div className="loader" role="status" aria-label="Loading"/>}
    {blocked&&<button className="tap" onClick={resume}>TAP TO PLAY</button>}
    {error&&<div className="err"><p>THIS VIDEO COULD NOT BE LOADED.</p><p className="small">Check public/videos and the file names in src/config/videoSettings.js</p><button onClick={retry}>RETRY</button></div>}
    {noAudio&&<p className="warn">NO AUDIO TRACK DETECTED IN THIS VIDEO.</p>}
    {(phase!=='CLOCK'||clockLive)&&<SoundControl on={sound} onToggle={()=>setSound(s=>!s)}/>}
    {debug&&<div className="dbg">{dbg}</div>}<div className="grain"/></div>;}
