// Midnight Photo Lab — game logic: state, locks, inventory, hints.

const state={tweezers:false,film:false,receipt:false,photo:false,cabinetOpen:false,chem:false,code:"",wrong:0,lockUntil:0,dial:[0,0,0]};
const $=id=>document.getElementById(id);
function say(t){$("msg").textContent=t}
function show(id){$(id).style.display="flex"}
function closeModal(id){$(id).style.display="none"}
function gain(slot){$(slot).classList.add("got")}

function clickShelves(){
  if(state.chem){say('药水架上还剩定影液和停显液，显影液已经配进槽里了。');return}
  show('chemModal');
}
function pickChem(k){
  closeModal('chemModal');
  if(k==='dev'){state.chem=true;gain('slot-chem');say('对，先显影。你把显影液倒进槽里，药水泛起微光。现在可以显影底片了。');}
  else say('不对。标签说：先让影像出来——那是显影液的活。再去药水架选。');
}
function clickTrays(){
  if(state.film&&state.tweezers&&!state.chem){say('显影槽是空的，得先去药水架配显影液，顺序选错底片就毁了。');return}
  if(state.film&&state.tweezers&&!state.photo){
    state.photo=true;gain("slot-photo");show("developModal");return;
  }
  if(!state.tweezers){
    state.tweezers=true;gain("slot-tweezers");
    say("显影槽边放着一把镊子，你收进了物品栏。槽里的药水还温着——有底片的话，可以在这里显影。");
    return;
  }
  if(state.photo){say("显影液慢慢变浑。照片已经显影好了，去开门吧。");return}
  say("显影槽空着。需要一卷未显影的底片——寄存柜里也许有。");
}

const dialRow=$("dialRow");
for(let i=0;i<3;i++){
  const d=document.createElement("div");d.className="dial";
  d.innerHTML='<div class="num" id="dial'+i+'">0</div>';
  const b=document.createElement("button");b.textContent="▲ 转";
  b.onclick=()=>{state.dial[i]=(state.dial[i]+1)%10;$("dial"+i).textContent=state.dial[i]};
  d.appendChild(b);dialRow.appendChild(d);
}
function openCabinet(){
  if(state.cabinetOpen){say("寄存柜已经开了，里面空了。");return}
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
    say("转盘咔哒一声，没开。想想照片墙上店主的字条：人、屋、路，取显影秒数的头一位。");
    closeModal("dialModal");
  }
}

function openDoor(){
  if(Date.now()<state.lockUntil){say("键盘锁定中，等几秒。别硬猜——线索在收据和显影照片里。");return}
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
        if(state.wrong>=3){state.lockUntil=Date.now()+10000;state.wrong=0;say("连错 3 次，键盘锁定 10 秒。别硬猜——收据和显影照片里有答案。");}
        else say("密码错误，键盘闪了红光。");
        closeModal("padModal");
      }
    }
  };
  pad.appendChild(b);
});

function clickPhone(){
  if(state.photo){say('听筒里传来店主的录音：「密码四位。头一位，是挂钟在镜子里的时针。中间两位，是他站的那栋房子的门牌。最后一位，是墙上照片的张数。」');return}
  say('老式转盘电话，听筒里只有电流的沙沙声。拨号盘的 3 和 9 被磨得发亮。');
}
function hint(){
  if(!state.tweezers)say("提示：先点显影槽，拿镊子；再点照片墙看店主的字条。");
  else if(!state.cabinetOpen)say("提示：照片显影秒数——人 12、屋 45、路 30，按人屋路取头一位，就是寄存柜转盘。");
  else if(!state.chem)say("提示：去药水架配显影液，先让影像出来。");
  else if(!state.photo)say("提示：带着底片和镊子，点显影槽显影。");
  else say("提示：点电话听录音。头一位=挂钟镜像时针（3点的镜像是9点），中间两位=门牌47，最后一位=照片张数3。");
}
