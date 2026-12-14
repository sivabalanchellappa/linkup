import { useEffect, useState } from 'react';
import { ArrowRight, Bell, BookOpen, GraduationCap, Heart, LayoutDashboard, LogOut, MessageCircle, Plus, Search, ShieldCheck, Users } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
type Role = 'student'|'professor'|'staff'|'admin';
type User = { _id:string; fullName:string; role:Role; email?:string; registrationNumber?:string; department?:string; status?:string };
type Post = { _id:string; body:string; category:string; likes:string[]; comments:any[]; author:{fullName:string;role:Role;department?:string}; createdAt:string; status?:string };
async function api(path:string, token?:string, init:RequestInit={}) {
 const r=await fetch(API+path,{...init,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(init.headers||{})}});
 const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.message||'Request failed'); return d;
}
export default function App(){
 const [token,setToken]=useState(localStorage.getItem('linkup_token')||'');
 const [user,setUser]=useState<User|null>(null);
 const [mode,setMode]=useState<'login'|'signup'>(location.pathname.endsWith('/signup')?'signup':'login');
 const [role,setRole]=useState<Role>('student');
 const [error,setError]=useState(''); const [notice,setNotice]=useState(''); const [busy,setBusy]=useState(false);
 useEffect(()=>{if(token)api('/auth/me',token).then(d=>setUser(d.user)).catch(()=>{localStorage.removeItem('linkup_token');setToken('');});},[token]);
 function signout(){localStorage.removeItem('linkup_token');setToken('');setUser(null);}
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError('');setNotice('');
  const f=new FormData(e.currentTarget); let path='',payload:any=Object.fromEntries(f.entries());
  if(mode==='signup'){path='/auth/signup';payload.role=role;}
  else {path='/auth/login';payload={identifier:f.get('identifier'),password:f.get('password'),role};}
  try{const d=await api(path,undefined,{method:'POST',body:JSON.stringify(payload)});if(d.token){localStorage.setItem('linkup_token',d.token);setToken(d.token);setUser(d.user);}else{setNotice(d.message);setMode('login');}}
  catch(x:any){setError(x.message);}finally{setBusy(false);}
 }
 if(token&&user)return user.role==='admin'?<Admin user={user} token={token} signout={signout}/>:<Community user={user} token={token} signout={signout}/>;
 return <main className="auth"><header className="top"><Brand/><span className="link">UNIVERSITY COMMUNITY</span></header>
 <section className="auth-grid"><div className="intro"><span className="eyebrow"><i/> THE UNIVERSITY NETWORK</span><h1>Where your<br/><em>campus connects.</em></h1><p>A shared space for ideas, research, opportunity and the people shaping tomorrow.</p><div className="benefits"><div><Users/><span><b>One community</b><small>Students, professors and university staff together.</small></span></div><div><BookOpen/><span><b>Knowledge in motion</b><small>Share projects, research and campus updates.</small></span></div><div><ShieldCheck/><span><b>Trusted access</b><small>Role-aware accounts with university verification.</small></span></div></div></div>
 <div className="auth-card glass"><div className="eyebrow">WELCOME TO YOUR COMMUNITY</div><h2>{mode==='login'?'Sign in':'Create your account'}</h2><p>Your university network starts here</p>
 {<div className="roles">{(['student','professor','staff'] as Role[]).map(r=><button className={role===r?'selected':''} onClick={()=>setRole(r)} key={r}>{r==='staff'?'Staff':r[0].toUpperCase()+r.slice(1)}</button>)}</div>}
 {error&&<div className="alert error">{error}</div>}{notice&&<div className="alert">{notice}</div>}
 <form onSubmit={submit}>{mode==='signup'&&<><Field label="Full name" name="fullName" required/><Field label="University email" name="email" type="email" required/>
 {role==='student'&&<><Field label="Registration number" name="registrationNumber" required/><div className="two"><Field label="Degree" name="degree" required/><Field label="Year of study" name="yearOfStudy" required/></div><Field label="College name" name="collegeName" required/><Field label="Department" name="department" required/></>}
 {role!=='student'&&<><Field label="Department" name="department" required/><Field label="Designation" name="designation" required/></>}
 </>}
 {mode==='login'&&<Field label={role!=='student'?'Email address':'Registration number'} name="identifier" type={role!=='student'?'email':'text'} required/>}
 <Field label="Password" name="password" type="password" required minLength={8}/>
 <button className="primary full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in securely':'Create account'} <ArrowRight size={17}/></button></form>
 <div className="switch">{mode==='login'?'New to LINKUP?':'Already registered?'} <button onClick={()=>setMode(mode==='login'?'signup':'login')}>{mode==='login'?'Create account':'Sign in'}</button></div>
 <small className="hint">Student sign-in uses registration number. Professor and staff sign-in uses official email. New accounts require approval.</small></div></section>
 <footer>© {new Date().getFullYear()} LINKUP University Network <span>Connection · Knowledge · Opportunity</span></footer></main>;
}
function Brand(){return <div className="brand"><img src="/linkup-logo.jpg" alt="LINKUP logo"/><b>LINKUP</b></div>}
function Field({label,name,type='text',required=false,minLength}:any){return <label className="field"><span>{label}</span><input name={name} type={type} required={required} minLength={minLength} placeholder={label}/></label>}
function Shell({user,signout,children,admin=false}:any){return <div className="shell"><header className="bar"><Brand/><div className="search"><Search size={17}/><input placeholder="Search university community"/></div><div className="bar-right"><Bell/><span className="avatar">{user.fullName.split(' ').map((x:string)=>x[0]).slice(0,2).join('')}</span><div><b>{user.fullName}</b><small>{user.role}</small></div><button className="icon" onClick={signout}><LogOut/></button></div></header><div className="layout"><aside className="side"><div className="profile"><span className="avatar big">{user.fullName.split(' ').map((x:string)=>x[0]).slice(0,2).join('')}</span><b>{user.fullName}</b><small>{user.department||'University community'}</small><label>{admin?'SUPER ADMIN':user.role.toUpperCase()}</label></div><p>{admin?'CONTROL CENTER':'YOUR WORKSPACE'}</p>{(admin?['Overview','People','Moderation']:['Home','Discover','Messages','Events','Opportunities']).map(x=><div className="nav" key={x}><LayoutDashboard size={17}/>{x}</div>)}<div className="side-bottom"><ShieldCheck/> Verified university community</div></aside><main className="content">{children}</main><aside className="rail"><div className="panel"><b>Your university</b><div className="univ"><GraduationCap size={28}/> UNIVERSITY COMMUNITY</div><p>One campus. Many perspectives. Discover people and exchange knowledge.</p></div><div className="panel"><b>Quick links</b><p>Announcements<br/>Campus calendar<br/>Community guidelines</p></div></aside></div></div>}
function Community({user,token,signout}:any){const [posts,setPosts]=useState<Post[]>([]);const [body,setBody]=useState('');const [category,setCategory]=useState('Community');const [error,setError]=useState('');async function load(){try{setPosts((await api('/posts',token)).posts)}catch(e:any){setError(e.message)}}useEffect(()=>{load()},[]);async function publish(){try{await api('/posts',token,{method:'POST',body:JSON.stringify({body,category})});setBody('');load()}catch(e:any){setError(e.message)}}async function like(id:string){try{await api('/posts/'+id+'/like',token,{method:'POST'});load()}catch(e:any){setError(e.message)}}
 return <Shell user={user} signout={signout}><div className="welcome"><div className="eyebrow">YOUR UNIVERSITY, IN ONE PLACE</div><h1>Good to see you, {user.fullName.split(' ')[0]}.</h1><p>Explore what's happening across your university community.</p></div><div className="stats"><div><small>YOUR ROLE</small><b>{user.role}</b></div><div><small>DEPARTMENT</small><b>{user.department||'Not set'}</b></div><div><small>NETWORK</small><b>University-wide</b></div></div><div className="composer glass"><textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="Share an idea, update or achievement…"/><div><select value={category} onChange={e=>setCategory(e.target.value)}><option>Community</option><option>Academic</option><option>Project</option><option>Career</option>{['professor','staff'].includes(user.role)&&<option>Announcement</option>}</select><button className="primary" onClick={publish} disabled={!body.trim()}><Plus size={16}/> Publish post</button></div></div>{error&&<div className="alert error">{error}</div>}<h2 className="section-title">Community feed</h2>{posts.length===0&&<div className="panel empty">Your community starts here. Share the first update, project or idea.</div>}{posts.map(p=><article className="post glass" key={p._id}><div className="post-top"><span className="avatar">{p.author?.fullName?.[0]||'U'}</span><div><b>{p.author?.fullName||'University member'}</b><small>{p.author?.role} · {p.author?.department||'University'} · {new Date(p.createdAt).toLocaleDateString()}</small></div><label>{p.category}</label></div><p>{p.body}</p><div className="post-actions"><button onClick={()=>like(p._id)}><Heart size={16}/> {p.likes?.length||0} Appreciate</button><span><MessageCircle size={16}/> {p.comments?.length||0} comments</span></div></article>)}</Shell>}
