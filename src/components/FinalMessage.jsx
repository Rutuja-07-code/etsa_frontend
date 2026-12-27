import {endMessages,showReplay} from '../config/videoSettings';
export default function FinalMessage({variant,onReplay}){
  return <section className={'final '+variant} role="status">
    {endMessages[variant].map((l,i)=><p key={i} style={{animationDelay:`${i*.6}s,${2.4+i*.6}s`}}>{l}</p>)}
    {showReplay&&<button className="again" onClick={onReplay}>BEGIN AGAIN</button>}</section>;}
