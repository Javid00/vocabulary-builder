// Supabase publishable key is public by design. NEVER put a secret/service_role key here.
const Cloud = (() => {
 const URL='https://gamwiiejorbfqmyioxxn.supabase.co';
 const KEY='sb_publishable_ciMuPgLXRTQlOxp97jYdqg_NYZxI4os';
 const SESSION='vocab-supabase-session-v1';
 let session=null;
 function restore(){try{session=JSON.parse(localStorage.getItem(SESSION)||'null')}catch{session=null}}
 function keep(s){session=s;try{if(s)localStorage.setItem(SESSION,JSON.stringify(s));else localStorage.removeItem(SESSION)}catch{}}
 async function request(path,options={},authenticated=true){
  if(authenticated)await ensureSession();
  const headers={'apikey':KEY,'Content-Type':'application/json',...options.headers};
  if(authenticated)headers.Authorization='Bearer '+session.access_token;
  const response=await fetch(URL+path,{...options,headers});
  if(!response.ok){let info;try{info=await response.json()}catch{}throw Error(info?.message||info?.error_description||info?.msg||`HTTP ${response.status}`)}
  if(response.status===204)return null;
  const text=await response.text();return text?JSON.parse(text):null;
 }
 async function ensureSession(){if(!session?.access_token)throw Error('Sign in first.');if(Date.now()<session.expires_at*1000-60000)return;
  if(!session.refresh_token)throw Error('Session expired. Sign in again.');
  const s=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})},false);
  keep({...s,expires_at:Math.floor(Date.now()/1000)+s.expires_in});
 }
 async function signIn(email,password){const s=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})},false);keep({...s,expires_at:Math.floor(Date.now()/1000)+s.expires_in});return session.user}
 function signOut(){keep(null)}
 function user(){return session?.user||null}
 function map(w){return {user_id:user().id,word:w.word.trim().toLowerCase(),pronunciation:w.pronunciation||'',meanings:w.meanings||[],user_example:w.user_example||'',review_count:Number(w.review_count)||0,correct_count:Number(w.correct_count)||0,incorrect_count:Number(w.incorrect_count)||0,last_reviewed:w.last_reviewed?new Date(w.last_reviewed.replace(' ','T')).toISOString():null,next_review_date:w.next_review_date||new Date().toLocaleDateString('en-CA')}}
 async function list(){const rows=await request('/rest/v1/vocabulary?select=*&order=word.asc&limit=10000');return rows.map(w=>({...w,timestamp:w.created_at}))}
 async function add(w){return request('/rest/v1/vocabulary',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(map(w))})}
 async function update(w){const {user_id,word,...fields}=map(w);return request('/rest/v1/vocabulary?word=eq.'+encodeURIComponent(word),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(fields)})}
 async function remove(word){return request('/rest/v1/vocabulary?word=eq.'+encodeURIComponent(word),{method:'DELETE',headers:{Prefer:'return=minimal'}})}
 // Only import missing words. Conflict handling is enforced by UNIQUE(user_id,word).
 async function importMissing(items){const records=items.map(map);if(!records.length)return;return request('/rest/v1/vocabulary?on_conflict=user_id,word',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(records)})}
 restore();return {signIn,signOut,user,list,add,update,remove,importMissing};
})();
