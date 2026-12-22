// Midnight Photo Lab — game logic: state, locks, inventory, hints.

const state={tweezers:false,film:false,receipt:false,photo:false,cabinetOpen:false,chem:false,code:"",wrong:0,lockUntil:0,dial:[0,0,0]};
const $=id=>document.getElementById(id);
function say(t){$("msg").textContent=t}
function show(id){$(id).style.display="flex"}
function closeModal(id){$(id).style.display="none"}
function gain(slot){$(slot).classList.add("got")}

function clickShelves(){
  if(state.chem){say('Fixer and stop bath remain; the developer is already in the tray.');return}
  show('chemModal');
}
function pickChem(k){
  closeModal('chemModal');
  if(k==='dev'){state.chem=true;gain('slot-chem');say('Right — developer first. It shimmers in the tray. Now develop the film.');}
  else say('Wrong. The label says: first let the image appear — that is the developer's job. Choose again.');
}
function clickTrays(){
  if(state.film&&state.tweezers&&!state.chem){say('The tray is empty. Mix developer from the chemical shelf first — wrong order ruins film.');return}
  if(state.film&&state.tweezers&&!state.photo){
    state.photo=true;gain("slot-photo");show("developModal");return;
  }
  if(!state.tweezers){
    state.tweezers=true;gain("slot-tweezers");
    say("Tweezers by the trays — into your inventory. The chemicals are still warm; film could be developed here.");
    return;
  }
  if(state.photo){say("The developer clouds over. The photo is developed; go open the door.");return}
  say("The trays are empty. You need undeveloped film — perhaps in the cabinet.");
}

const dialRow=$("dialRow");
for(let i=0;i<3;i++){
  const d=document.createElement("div");d.className="dial";
  d.innerHTML='<div class="num" id="dial'+i+'">0</div>';
  const b=document.createElement("button");b.textContent="▲ Turn";
  b.onclick=()=>{state.dial[i]=(state.dial[i]+1)%10;$("dial"+i).textContent=state.dial[i]};
  d.appendChild(b);dialRow.appendChild(d);
}
function openCabinet(){
  if(state.cabinetOpen){say("The cabinet is already open and empty.");return}
  show("dialModal");
}
async function sha(t){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}
async function tryDial(){
  const v=state.dial.join("");
  if(await sha(v)==="d6f0c71ef0c88e45e4b3a2118fcb83b0def392d759c901e9d755d0e879028727"){
    state.cabinetOpen=true;state.film=true;state.receipt=true;
    gain("slot-film");gain("slot-receipt");
    closeModal("dialModal");show("receiptModal");
  }else{
    say("The dial clicks but stays shut. Recall the note: man, house, road — first digits of the developing times.");
    closeModal("dialModal");
  }
}

function openDoor(){
  if(Date.now()<state.lockUntil){say("Keypad locked. Wait a few seconds. Do not brute-force — the clues are in the receipt and developed photo.");return}
  state.code="";renderPad();show("padModal");
}
function renderPad(){$("padDisplay").textContent=(state.code+"____").slice(0,4)}
const pad=$("pad");
[1,2,3,4,5,6,7,8,9,"C",0,"⌫"].forEach(k=>{
  const b=document.createElement("button");b.textContent=k;
  b.onclick=async()=>{
    if(k==="C")state.code="";
    else if(k==="⌫")state.code=state.code.slice(0,-1);
    else if(state.code.length<4)state.code+=k;
    renderPad();
    if(state.code.length===4){
      if(await sha(state.code)==="802e311353778028f70056e98a0fa23b226a8bd12deab6bae9ccdab52eae8481"){
        closeModal("padModal");
        $("door").style.transition="transform 1.2s";$("door").style.transform="translateX(-46%)";
        setTimeout(()=>show("winModal"),900);
      }else{
        state.wrong++;
        if(state.wrong>=3){state.lockUntil=Date.now()+10000;state.wrong=0;say("3 wrong tries — keypad locked for 10 seconds. The receipt and photo hold the answer.");}
        else say("Wrong code. The keypad flashes red.");
        closeModal("padModal");
      }
    }
  };
  pad.appendChild(b);
});

function clickPhone(){
  if(state.photo){say('The shopkeeper's recording: 'Four digits. First: the clock's hour hand in a mirror. Middle two: the house number where he stands. Last: how many photographs hang on the wall.'');return}
  say('A rotary telephone; only static. The 3 and 9 on its dial are worn bright.');
}
function hint(){
  if(!state.tweezers)say("Hint: take the tweezers by the trays, then read the note on the photo wall.");
  else if(!state.cabinetOpen)say("Hint: developing times — man 12, house 45, road 30. First digits in man-house-road order open the cabinet.");
  else if(!state.chem)say("Hint: mix developer from the chemical shelf — let the image appear first.");
  else if(!state.photo)say("Hint: with film and tweezers, click the trays to develop.");
  else say("Hint: listen to the telephone. First digit = mirrored clock hour (3 mirrors to 9), middle = house 47, last = 3 photographs.");
}
