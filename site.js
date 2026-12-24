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
// Selected Research: keep the original project elements and their dialog bindings.
function setupResearchSlider(){
  const section=document.getElementById('research')
  const grid=document.getElementById('projects')
  const cards=[...grid.querySelectorAll('.project')]
  if(!cards.length)return

  const phone=matchMedia('(max-width:740px)')
  const motion=matchMedia('(prefers-reduced-motion: no-preference)')
  const visibleCount=()=>Math.min(cards.length,phone.matches?1:3)
  const heading=section.querySelector('.heading')
  const controls=document.createElement('div')
  const viewport=document.createElement('div')
  const status=document.createElement('span')
  section.classList.add('research-slider')
  controls.className='research-controls'
  controls.setAttribute('role','group')
  controls.setAttribute('aria-label',zh?'瀏覽精選研究':'Browse selected research')
  status.className='research-announcement'
  status.setAttribute('role','status')
  status.setAttribute('aria-atomic','true')
  viewport.className='research-viewport'
  grid.before(viewport)
  viewport.append(grid)
  heading.append(controls)
  section.append(status)

  let start=0
  let transition=null
  function draw(){
    const ordered=cards.slice(start).concat(cards.slice(0,start))
    const count=visibleCount()
    controls.hidden=count===cards.length
    ordered.forEach((card,i)=>card.hidden=i>=count)
    grid.replaceChildren(...ordered)
    status.textContent=ordered.slice(0,count).map(card=>card.querySelector('.project-name').textContent).join(zh?'、':', ')
  }

  function move(direction){
    if(controls.hidden)return
    if(transition)transition.cancel()
    const count=visibleCount()
    const focusIndex=[...grid.children].indexOf(document.activeElement)
    const outgoing=grid.children[direction>0?0:count-1]
    const animate=motion.matches && typeof grid.animate==='function'
    const width=outgoing.getBoundingClientRect().width
    start=(start+direction+cards.length)%cards.length
    draw()

    if(focusIndex>=0){
      const replacement=grid.children[focusIndex]
      const fallback=direction>0?next:prev
      const focusTarget=replacement.tagName==='BUTTON'?replacement:fallback
      focusTarget.focus({preventScroll:true})
    }
    if(!animate||!width)return

    // Draw the departing card outside the row while the new row slides into place.
    const step=width+parseFloat(getComputedStyle(grid).columnGap)
    const copy=outgoing.cloneNode(true)
    copy.hidden=false
    copy.inert=true
    copy.setAttribute('aria-hidden','true')
    copy.style.cssText='position:absolute;top:0;pointer-events:none;width:'+width+'px;'+
      (direction>0?'left':'right')+':-'+step+'px'
    grid.append(copy)
    const slide=grid.animate([{transform:'translateX('+(direction*step)+'px)'},{transform:'translateX(0)'}],
      {duration:285,easing:'cubic-bezier(.22,.68,.27,1)'})
    transition=slide
    slide.onfinish=slide.oncancel=()=>{
      copy.remove()
      if(transition===slide)transition=null
    }
  }

  function arrow(name,label,direction){
    const button=document.createElement('button')
    button.type='button'
    button.className='research-'+name
    button.setAttribute('aria-label',label)
    button.setAttribute('aria-controls',grid.id)
    button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+
      (direction>0?'M9 5.5 15.5 12 9 18.5':'M15 5.5 8.5 12 15 18.5')+'"/></svg>'
    button.addEventListener('click',()=>move(direction))
    controls.append(button)
    return button
  }
  const prev=arrow('prev',zh?'上一個研究專案':'Previous research project',-1)
  const next=arrow('next',zh?'下一個研究專案':'Next research project',1)
  section.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||controls.hidden)return
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
    event.preventDefault()
    move(event.key==='ArrowRight'?1:-1)
  })

  let touch=null
  grid.addEventListener('touchstart',event=>{
    touch=event.touches.length===1?event.touches[0]:null
  },{passive:true})
  grid.addEventListener('touchcancel',()=>touch=null)
  grid.addEventListener('touchend',event=>{
    if(!touch)return
    const end=event.changedTouches[0]
    const dx=end.clientX-touch.clientX
    const dy=end.clientY-touch.clientY
    touch=null
    if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy)*1.35)return
    if(event.cancelable)event.preventDefault()
    move(dx<0?1:-1)
  },{passive:false})
  phone.addEventListener('change',()=>{
    if(transition)transition.cancel()
    draw()
    markSection()
  })
  draw()
  markSection()
}
setupResearchSlider()

document.querySelectorAll('.more').forEach(button=>{
 button.addEventListener('click',()=>{
   const expanded=button.getAttribute('aria-expanded')==='true'
   const target=document.getElementById(button.getAttribute('aria-controls'))
   target.querySelectorAll('[data-extra]').forEach(item=>item.hidden=expanded)
   button.setAttribute('aria-expanded',String(!expanded))
   button.querySelector('span').textContent=expanded?button.dataset.show:button.dataset.less
   const shortLabel=button.querySelector(".compact")
   if(shortLabel)shortLabel.textContent=expanded?"View all":"Show less"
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
