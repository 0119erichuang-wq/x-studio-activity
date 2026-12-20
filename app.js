
const ADMIN_EMAILS=['0119ericeric@gmail.com','0119erichuang@gmail.com'];
const DEFAULTS={grandmaDate:'下一次日期尚未公布',grandmaNote:'日期確定後會更新在這一頁，請再回來查看。',eventTitle:'目前沒有已公布的活動',eventDate:'',eventNote:'新活動確定後會更新在這一頁，請再回來查看。',noticeTitle:'目前沒有公告',noticeBody:'重要消息會公布在這一頁，請再回來查看。'};
let db=null,auth=null,current={...DEFAULTS};
function render(){document.querySelectorAll('[data-field]').forEach(el=>{const v=current[el.dataset.field];el.textContent=v||'';el.style.display=v?'':'none';});}
function fillForm(){Object.keys(DEFAULTS).forEach(k=>{const el=document.getElementById(k);if(el)el.value=current[k]||'';});}
function setStatus(t){document.getElementById('status').textContent=t;}
async function init(){
 render();
 if(!window.FIREBASE_CONFIG||!FIREBASE_CONFIG.apiKey||FIREBASE_CONFIG.apiKey.includes('貼上')){setStatus('編輯功能尚未完成設定，請先完成 Firebase 設定。');return;}
 firebase.initializeApp(FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
 try{const snap=await db.collection('site').doc('content').get();if(snap.exists){current={...DEFAULTS,...snap.data()};render();}}catch(e){console.warn(e);}
 auth.onAuthStateChanged(u=>{document.getElementById('editBtn').textContent=u&&ADMIN_EMAILS.includes((u.email||'').toLowerCase())?'編輯（已登入）':'編輯';});
}
async function openEditor(){
 const dlg=document.getElementById('editor');fillForm();dlg.showModal();
 if(!auth){setStatus('編輯功能尚未完成設定，請先完成 Firebase 設定。');return;}
 let user=auth.currentUser;
 if(!user){setStatus('請用管理員 Google 帳號登入…');
  try{const r=await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());user=r.user;}
  catch(e){setStatus('登入未完成：'+e.message);return;}}
 if(!ADMIN_EMAILS.includes((user.email||'').toLowerCase())){setStatus('這個帳號沒有編輯權限：'+user.email);await auth.signOut();return;}
 setStatus('已登入：'+user.email+'，修改後按儲存發布。');fillForm();
}
async function save(){
 if(!auth||!auth.currentUser)return setStatus('請先登入管理員帳號。');
 const data={};Object.keys(DEFAULTS).forEach(k=>data[k]=document.getElementById(k).value.trim());
 data.updatedAt=firebase.firestore.FieldValue.serverTimestamp();data.updatedBy=auth.currentUser.email;
 try{await db.collection('site').doc('content').set(data,{merge:true});current={...current,...data};render();setStatus('已儲存發布，其他人重新整理就能看到。');}
 catch(e){setStatus('儲存失敗：'+e.message);}
}
document.addEventListener('DOMContentLoaded',()=>{init();document.getElementById('editBtn').onclick=openEditor;document.getElementById('saveBtn').onclick=save;document.getElementById('closeBtn').onclick=()=>document.getElementById('editor').close();document.getElementById('logoutBtn').onclick=async()=>{if(auth)await auth.signOut();setStatus('已登出。');};});
