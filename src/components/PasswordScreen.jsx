import {useRef,useState} from 'react';import {password} from '../config/secrets';
export default function PasswordScreen({onCorrect,onWrong}){const [val,setVal]=useState(''),[show,setShow]=useState(false),[status,setStatus]=useState('idle'),done=useRef(false);
  const submit=e=>{e.preventDefault();if(done.current)return;done.current=true;if(val.trim()===password){setStatus('ok');onCorrect()}else setStatus('wrong')};
  return <form className={'pw'+(status==='wrong'?' glitch':'')} onSubmit={submit} onAnimationEnd={e=>{if(e.animationName==='glitch'&&status==='wrong')onWrong()}}>
    <h1>THE OTHER SIDE IS WAITING.</h1><p className="sub">Prove that you belong here.</p>
    <div className="field"><input type={show?'text':'password'} placeholder="Enter the secret password" value={val} autoFocus autoComplete="off" autoCapitalize="none" spellCheck="false" disabled={status!=='idle'} onChange={e=>setVal(e.target.value)} aria-label="Password"/>
      <button type="button" className="eye" aria-pressed={show} onClick={()=>setShow(s=>!s)}>{show?'HIDE':'SHOW'}</button></div>
    <button className="enter" type="submit" disabled={status!=='idle'}>ENTER</button>
    <p className="msg" role="alert">{status==='wrong'?"YOU SHOULDN'T HAVE TRIED.":'\u00a0'}</p></form>;}
