export default function CinematicTransition({active,onCovered,onClear}){
  return <div className={'veil'+(active?' on':'')} onTransitionEnd={e=>{if(e.target!==e.currentTarget||e.propertyName!=='opacity')return;active?onCovered():onClear()}}/>;}
