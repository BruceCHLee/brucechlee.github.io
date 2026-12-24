const zh=document.documentElement.lang.startsWith('zh')
const nav=document.querySelector('nav')
const navToggle=document.querySelector('.nav-toggle')
const links=[...nav.querySelectorAll('a')]
const sections=links.map(a=>document.querySelector(a.hash))
function menu(open){
  navToggle.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('opened',open)
}
navToggle.addEventListener('click',()=>menu(!nav.classList.contains('opened')))
document.addEventListener('click',e=>{
  if(!navToggle.contains(e.target)) menu(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('opened')){
    menu(false)
    navToggle.focus()
  }
})
nav.addEventListener('focusout',e=>{
  if(e.relatedTarget&&!nav.contains(e.relatedTarget)&&!navToggle.contains(e.relatedTarget)) menu(false)
})
function markSection(){
  let index=sections.findLastIndex(el=>el.getBoundingClientRect().top<=122)
  if(index<0)index=0
  if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2) {
    index=sections.length-1
    if(location.hash==='#experience' && sections[index-1].getBoundingClientRect().top>60)index--
  }
  links.forEach((a,i)=>{
    if(i===index)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll',markSection,{passive:true})
addEventListener('resize',markSection)
addEventListener('hashchange',markSection)
markSection()
const lang=document.querySelector('.language')
lang.addEventListener('click',()=>{
 const current=nav.querySelector('[aria-current]')
 lang.hash=window.scrollY>100?current.hash:''
})
document.querySelectorAll('.more').forEach(button=>{
 button.addEventListener('click',()=>{
   const expanded=button.getAttribute('aria-expanded')==='true'
   const target=document.getElementById(button.getAttribute('aria-controls'))
   target.querySelectorAll('[data-extra]').forEach(item=>item.hidden=expanded)
   button.setAttribute('aria-expanded',String(!expanded))
   button.querySelector('span').textContent=expanded?button.dataset.show:button.dataset.less
   const shortLabel=button.querySelector(".compact")
   if(shortLabel)shortLabel.textContent=expanded?"View all":"Show less"
   if(!expanded&&matchMedia("(max-width:740px)").matches&&target.id==="projects")target.querySelector("[data-extra]").scrollIntoView({block:"start"})
   markSection()
 })
})
document.querySelectorAll('[data-dialog]').forEach(button=>{
 button.addEventListener('click',()=>{
  const dialog=document.getElementById(button.dataset.dialog)
  dialog.showModal()
  dialog.scrollTop=0
 })
})
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close())
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 dialog.addEventListener('close',()=>{
   const status=dialog.querySelector('[role=status]')
   if(status)status.textContent=''
 })
})
document.querySelectorAll('[data-zoom]').forEach(button=>{
 const view=document.getElementById(button.getAttribute('aria-controls'))
 const dialog=button.closest('dialog')
 function setZoom(zoom){
  const center=(view.scrollLeft+view.clientWidth/2)/Math.max(1,view.scrollWidth)
  view.classList.toggle('zoomed',zoom)
  button.setAttribute('aria-pressed',String(zoom))
  button.querySelector('span').textContent=zoom?button.dataset.out:button.dataset.in
  view.scrollLeft=zoom?center*view.scrollWidth-view.clientWidth/2:0
  view.scrollTop=0
 }
 button.addEventListener('click',()=>setZoom(!view.classList.contains('zoomed')))
 dialog.addEventListener('close',()=>setZoom(false))
})
document.querySelectorAll('[data-copy]').forEach(btn=>{
 btn.addEventListener('click',async()=>{
  const dialog=btn.closest('dialog')
  const source=dialog.querySelector('[data-address],pre')
  const msg=dialog.querySelector('[role=status]')
  let copied=false
  try{
    await navigator.clipboard.writeText(source.textContent)
    copied=true
  }catch{
    if(!dialog.open) return
    const range=document.createRange()
    range.selectNodeContents(source)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    try{copied=document.execCommand('copy')}catch{}
    if(copied)selection.removeAllRanges()
  }
  if(!dialog.open) return
  msg.textContent=copied
    ?(zh?'已複製':'Copied')
    :(zh?'文字已選取，請使用裝置的複製功能。':'Text selected. Use your device’s Copy command.')
 })
})
const filters=document.querySelectorAll('[data-filter]')
filters.forEach(btn=>btn.addEventListener('click',()=>{
  filters.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)))
  const topic=btn.dataset.filter
  document.querySelectorAll('[data-topic]').forEach(paper=>paper.hidden=topic!=='all'&&topic!==paper.dataset.topic)
  document.querySelector('.equal').hidden=!document.querySelector('article:not([hidden]) sup')
  markSection()
}))
