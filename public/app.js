const audio = document.getElementById("audio");
const grid = document.getElementById("songGrid");
const results = document.getElementById("searchResults");
const modal = document.getElementById("modal");
let songs = [], current = -1;

async function loadSongs(){
  songs = await fetch("/api/songs").then(r=>r.json());
  render(songs, grid);
}
function render(list, el){
  el.innerHTML = "";
  if(!list.length){ el.innerHTML = '<p class="muted">No songs yet. Upload one from Admin.</p>'; return; }
  list.forEach((s,i)=>{
    const c=document.createElement("div"); c.className="card";
    c.innerHTML=`<div class="art">♫</div><b title="${s.title}">${s.title}</b><small>Your upload</small><button class="play-small">▶</button>`;
    c.querySelector("button").onclick=()=>playSong(i);
    el.appendChild(c);
  });
}
function playSong(i){
  if(!songs[i]) return;
  current=i; audio.src=songs[i].url; audio.play();
  document.getElementById("nowTitle").textContent=songs[i].title;
  document.getElementById("play").textContent="Ⅱ";
}
document.getElementById("play").onclick=()=>{ if(!audio.src) return; if(audio.paused){audio.play();document.getElementById("play").textContent="Ⅱ"}else{audio.pause();document.getElementById("play").textContent="▶"} };
document.getElementById("prev").onclick=()=>playSong(Math.max(0,current-1));
document.getElementById("next").onclick=()=>playSong(Math.min(songs.length-1,current+1));
audio.ontimeupdate=()=>{ document.getElementById("seek").value=audio.duration?(audio.currentTime/audio.duration)*100:0 };
document.getElementById("seek").oninput=e=>{ if(audio.duration) audio.currentTime=(e.target.value/100)*audio.duration };
document.getElementById("volume").oninput=e=>audio.volume=e.target.value;

document.querySelectorAll(".nav").forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));
  document.getElementById(btn.dataset.view+"View").classList.remove("hidden");
  document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active")); btn.classList.add("active");
});
document.getElementById("search").oninput=e=>{
  const q=e.target.value.toLowerCase();
  document.getElementById("homeView").classList.toggle("hidden",!!q);
  document.getElementById("searchView").classList.toggle("hidden",!q);
  render(songs.filter(s=>s.title.toLowerCase().includes(q)),results);
};

document.getElementById("adminBtn").onclick=async()=>{
  modal.classList.remove("hidden");
  const me=await fetch("/api/me").then(r=>r.json());
  document.getElementById("loginForm").classList.toggle("hidden",me.loggedIn);
  document.getElementById("adminPanel").classList.toggle("hidden",!me.loggedIn);
  document.getElementById("userBadge").textContent=me.loggedIn?me.username:"Guest";
};
document.getElementById("close").onclick=()=>modal.classList.add("hidden");

document.getElementById("loginForm").onsubmit=async e=>{
  e.preventDefault(); const body=Object.fromEntries(new FormData(e.target));
  const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await r.json();
  if(!r.ok){document.getElementById("loginMsg").textContent=data.error;return;}
  document.getElementById("loginMsg").textContent="";
  document.getElementById("loginForm").classList.add("hidden");
  document.getElementById("adminPanel").classList.remove("hidden");
  document.getElementById("userBadge").textContent=data.username;
};
document.getElementById("uploadForm").onsubmit=async e=>{
  e.preventDefault(); const r=await fetch("/api/upload",{method:"POST",body:new FormData(e.target)});
  const data=await r.json(); if(!r.ok){alert(data.error);return;}
  e.target.reset(); await loadSongs(); alert("Song uploaded!");
};
document.getElementById("logout").onclick=async()=>{
  await fetch("/api/logout",{method:"POST"}); modal.classList.add("hidden"); document.getElementById("userBadge").textContent="Guest";
};
loadSongs(); audio.volume=.8;