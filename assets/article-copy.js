/* Share the permanent live UUID link rather than a dated snapshot. */
(() => {
 const button=document.getElementById('article-share-copy'),field=document.getElementById('article-share-url'),status=document.getElementById('article-share-status');
 if(!button||!field||!status)return;
 button.addEventListener('click',async()=>{
  status.textContent='';
  try { if(!navigator.clipboard||typeof navigator.clipboard.writeText!=='function')throw Error();await navigator.clipboard.writeText(field.value);status.textContent='Article link copied.'; }
  catch {field.hidden=false;field.focus();field.select();status.textContent='Link selected. Copy it manually.';}
 });
})();
