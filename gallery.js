const galleries = {
  field: [
    ['Utility vegetation management','service0'],
    ['HVAC service','trade0'],['Plumbing','trade1'],['Electrical inspections','trade2'],
    ['Landscaping','trade3'],['Construction','trade4'],['Utility line work','cover0'],
    ['Roof inspections','sector0'],['Fleet maintenance','sector3']
  ],
  health: [
    ['Home healthcare visit','service1'],
    ['Wheelchair delivery','trade5'],['Hospital equipment','trade6'],
    ['Medical inventory','cover1'],['Clinical teams','sector1'],['Medical couriers','sector4']
  ],
  real: [
    ['Sample pre-foreclosure document','service2'],['Sample foreclosure document','service3'],
    ['Modern homes','trade7'],['Distressed properties','trade8'],
    ['Neighborhood research','cover2'],['Sample bankruptcy and surplus claim forms','sector2'],
    ['Illustrative recovery check','sector5']
  ]
}
const gallery = document.querySelector('#gallery')
if(gallery){
  let items, index
  const image = gallery.querySelector('img')
  const caption = gallery.querySelector('figcaption')
  function display(next){
    index=(next+items.length)%items.length
    const [label,file]=items[index]
    image.src='/'+file+'.webp'
    image.alt=label
    caption.textContent=(index+1)+' / '+items.length+'  ·  '+label
  }
  for(const [id,photos] of Object.entries(galleries)){
    const collage=document.querySelector('#'+id+' .portrait')
    if(!collage)continue
    const button=document.createElement('button')
    button.className='expand'
    button.setAttribute('aria-label','Explore '+document.querySelector('#'+id+' .status').textContent+' gallery')
    collage.before(button)
    button.append(collage)
    const label=document.createElement('span')
    label.textContent='View all '+photos.length+' photos ↗'
    button.append(label)
    button.onclick=()=>{
      items=photos
      display(0)
      gallery.showModal()
    }
  }
  gallery.querySelector('.previous').onclick=()=>display(index-1)
  gallery.querySelector('.next').onclick=()=>display(index+1)
  gallery.onkeydown=event=>{
    if(event.key==='ArrowLeft') display(index-1)
    if(event.key==='ArrowRight') display(index+1)
  }
  let start
  image.ontouchstart=event=>{start=event.touches[0].clientX}
  image.ontouchend=event=>{
    const delta=start-event.changedTouches[0].clientX
    if(Math.abs(delta)>50)display(index+Math.sign(delta))
  }
}
