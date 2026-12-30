'use strict';
const input=document.getElementById('directory-search'), all=[...document.querySelectorAll('[data-seo-result]')], groups=[...document.querySelectorAll('[data-seo-group]')], count=document.getElementById('directory-count');
if(input&&count){
 const filter=()=>{const q=input.value.toLocaleLowerCase().trim();let shown=0;for(const row of all){row.hidden=!!q&&!row.textContent.toLocaleLowerCase().includes(q);if(!row.hidden)shown++}for(const group of groups)group.hidden=![...group.querySelectorAll('[data-seo-result]')].some(row=>!row.hidden);count.textContent=shown+' of '+all.length+' articles'};
 input.addEventListener('input',filter);filter();
}
