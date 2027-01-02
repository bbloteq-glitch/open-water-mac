const ships=[{"name": "Windward", "kind": "Brigantine"}, {"name": "Pipit", "kind": "Dinghy"}, {"name": "Wanderer", "kind": "Trawler"}, {"name": "Meridian", "kind": "Container ship"}, {"name": "Kestrel", "kind": "Harbour tug"}, {"name": "Sentinel", "kind": "Lifeboat"}, {"name": "Solstice", "kind": "Motor yacht"}, {"name": "Borealis", "kind": "Research ship"}, {"name": "Aurelia", "kind": "Mail steamer"}, {"name": "Mistral", "kind": "Sailing cutter"}, {"name": "Alizé", "kind": "Superyacht"}, {"name": "Callisto", "kind": "Explorer yacht"}, {"name": "Estuary", "kind": "Coastal freighter"}, {"name": "Caldera", "kind": "Panamax"}, {"name": "Solent", "kind": "ULCS"}, {"name": "Sirena", "kind": "Riviera yacht"}, {"name": "Vesper", "kind": "Grand touring yacht"}, {"name": "Orison", "kind": "Observatory megayacht"}];
const descriptions=[
  "Stand beneath a web of rigging and look up as the sails fill. On a rolling sea, watch the tips of the masts trace long arcs against the sky.",
  "Sit just above the waterline in a wooden dinghy with a bright orange jib. Even a modest swell can briefly hide the horizon.",
  "Step out behind the wheelhouse to see the fishing gear, then turn into the swell and watch the spray sweep down the working deck.",
  "Look down a canyon of containers from the high bridge. Try the same sea you sailed in Pipit and see how slowly this hull answers a wave.",
  "Take a short, stocky tug into choppy water. Look over the fenders as the bow lifts clear and drops back into the sea.",
  "Bring the speed up and steer across a line of waves. From the helm, the crests rush up to meet the windscreen.",
  "Cruise in daylight, then leave the helm to watch the wake stretch out behind the stern as the sun goes down.",
  "Choose the Arctic and scan the gaps between icebergs from high on the bridge of this research vessel.",
  "Walk from the passenger spaces to the machinery below decks on a mail steamer from another era.",
  "Follow the sail from the helm, then head down the companionway into the sheltered saloon and listen to the change in sound.",
  "Follow the stairs to the aft terrace. Look back through the glass at the saloon, or down towards the pool deck.",
  "Trace the long side decks of an explorer yacht and take in the sea from several levels above the water.",
  "See a short coastal run from a freighter’s wheelhouse. Try a head sea, then turn until the waves reach you broadside.",
  "Look out across rows of cargo on a Panamax ship. In rough water, watch a crest travel the length of the deck.",
  "Take the helm of an ultra-large container ship. Pull back into orbit to see the full length of the hull and its wake.",
  "Pick a sheltered sea at sunset and watch the last warm light move across the decks of this Riviera yacht.",
  "Settle in for a long crossing. Explore the guest spaces, then step outside to catch the breeze as evening falls.",
  "Climb towards the observatory for a sweeping view over the sea. Return after dark to see the decks lit against the water."
];
const id=key=>document.getElementById(key);
const scenes=[
  ['pipit','Pipit','Indian Ocean','An orange-sailed dinghy climbing a breaking wave'],
  ['borealis','Borealis','Arctic Ocean','A research ship sailing among icebergs'],
  ['solstice','Solstice','Indian Ocean','A motor yacht in the evening light'],
  ['meridian','Meridian','Indian Ocean','A container ship at sea after dark']
];
let scene=0, request=0;
function changeScene(step){
  const token=++request;
  scene=(scene+step+scenes.length)%scenes.length;
  const [file,vessel,sea,alt]=scenes[scene];
  const frame=new Image();
  frame.alt=alt;
  frame.style.opacity=0;
  frame.onload=()=>{
    if(token!==request)return;
    const container=id('scene');
    const previous=[...container.children];
    container.append(frame);
    frame.getBoundingClientRect();
    frame.style.opacity=1;
    setTimeout(()=>previous.forEach(p=>p.remove()),750);
    id('vessel').textContent=vessel;
    id('sea').textContent=sea;
    id('index').textContent='0'+(scene+1);
    id('top').style.setProperty('--offset',100*scene+'%');
    id('top').style.setProperty('--heading',24+scene*78+'deg');
  };
  frame.sizes=id('scene').firstElementChild.sizes;
  frame.srcset='media/'+file+'-sm.webp 1480w, media/'+file+'.webp 3840w';
  frame.src='media/'+file+'.webp';
}
id('previous').onclick=()=>changeScene(-1);
id('next').onclick=()=>changeScene(1);
let touch;
id('top').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
id('top').addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=touch.clientX-e.changedTouches[0].clientX;
  if(Math.abs(dx)>60 && Math.abs(touch.clientY-e.changedTouches[0].clientY)<40)changeScene(Math.sign(dx));
  touch=null;
});
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
});
const film=id('cinema').querySelector('video');
const videos=[...document.querySelectorAll('.films video'),film];
for (const video of videos) video.addEventListener('play',()=>{for(const other of videos) if(other!==video) other.pause();});
id('play').onclick=()=>{
  id('cinema').showModal();
  if(film.ended)film.currentTime=0;
  film.play().catch(()=>{}); // Native controls remain available if playback needs another gesture.
};
id('cinema').onclose=()=>film.pause();
const order=[0,7,10,1,3,11,9,2,8,4,5,6,12,13,14,15,16,17];
let page=0, selected=0, expanded=false;
const count=()=>innerWidth<=700?1:innerWidth<=820?2:3;
function showShip(n){
  selected=(n+order.length)%order.length;
  const index=order[selected], ship=ships[index];
  id('shipPic').src='media/card'+index+'.jpg';
  id('shipPic').alt=ship.name+' at sea';
  id('shipName').textContent=ship.name;
  id('kind').textContent=ship.kind;
  id('description').textContent=descriptions[index];
  if(!id('info').open)id('info').showModal();
  id('info').scrollTop=0;
}
id('infoNext').onclick=()=>showShip(selected+1);
id('infoPrev').onclick=()=>showShip(selected-1);
id('info').onkeydown=e=>{
  if(e.key==='ArrowLeft')showShip(selected-1);
  if(e.key==='ArrowRight')showShip(selected+1);
};
function fleet(){
  const cards=order.map((index,n)=>{
    const ship=ships[index];
    const card=document.createElement('button');
    card.className='card';
    card.setAttribute('aria-haspopup','dialog');
    card.innerHTML='<span class="photo"><img loading="lazy" alt="" src="media/card'+index+'.jpg"></span><strong>'+ship.name+'</strong><small>'+ship.kind+'</small><svg aria-hidden="true"><use href="#arrow"/></svg>';
    card.onclick=()=>showShip(n);
    return card;
  });
  id('ships').replaceChildren(...(expanded?cards:cards.slice(page,page+count())));
  id('fleetPrev').parentElement.style.display=expanded?'none':'';
  id('all').textContent=expanded?'Show fewer vessels':'View all 18 vessels';
  id('all').setAttribute('aria-expanded',String(expanded));
}
id('fleetNext').onclick=()=>{page=(page+count())%order.length;fleet()};
id('fleetPrev').onclick=()=>{page=(page+order.length-count())%order.length;fleet()};
id('all').onclick=()=>{
  expanded=!expanded;
  page=0;
  fleet();
  id('fleet').scrollIntoView();
  id('ships').firstChild.focus({preventScroll:true});
};
for(const width of [700,820])matchMedia('(max-width:'+width+'px)').onchange=()=>{page=0;fleet()};
fleet();
const views=[['Night','Warm lights on board at night'],['BridgeStrike','Lightning seen from the bridge'],['meridian-sm','Meridian underway']];
const tour=document.querySelectorAll('details[name=tour]');
tour.forEach((section,i)=>section.ontoggle=()=>{
  if(!section.open)return;
  tour.forEach(other=>{if(other!==section)other.open=false});
  id('detailImage').src='media/'+views[i][0]+'.webp';
  id('detailImage').alt=views[i][1];
});
