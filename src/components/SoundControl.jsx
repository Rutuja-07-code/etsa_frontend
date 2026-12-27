export default function SoundControl({on,onToggle}){
  return <button className="snd" aria-pressed={on} onClick={onToggle}>{on?'SOUND ON':'SOUND OFF'}</button>;}
