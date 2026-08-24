const audio = document.getElementById("audio");
const grid = document.getElementById("songGrid");
const results = document.getElementById("searchResults");
const modal = document.getElementById("modal");
let songs = [], current = -1;

async function loadSongs(){
  const r = await fetch("/api/songs");
  songs = await r.json();
  render(songs, grid);
}

async function isAdmin(){
  const me = await fetch("/api/me").then(r=>r.json());
  return me.loggedIn;
}

function render(list, el){
  el.innerHTML = "";
  if(!list.length){ el.innerHTML = '<p class="muted">No songs yet. Upload one from Admin.</p>'; return; }
  list.forEach((s,i)=>{
    const c=document.createElement("div"); c.className="card";
    c.innerHTML=`<div class="art">♫</div><b title="${escapeHtml(s.title)}">${escapeHtml(s.title)}</b><small>Your upload</small><div class="card-actions"><button class="play-small">▶</button><button class="delete-small" title="Delete song">🗑 Delete</button></div>`;
    c.querySelector(".play-small").onclick=()=>playSong(s);
    c.querySelector(".delete-small").onclick=()=>deleteSong(s.name);
    el.appendChild(c);
  });
  updateDeleteButtons();
}

function escapeHtml(text){
  return String(text).replace(/[&<>'"]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;","\"":"&quot;"}[ch]));
}

async function updateDeleteButtons(){
  const admin = await isAdmin();
  document.querySelectorAll(".delete-small").forEach(btn=>btn.classList.toggle("hidden",!admin));
}

async function deleteSong(name){
  if(!(await isAdmin())) return alert("Admin login required.");
  if(!confirm("Kya aap is song ko permanently delete karna chahte hain?")) return;
  const r = await fetch("/api/songs/" + encodeURIComponent(name), {method:"DELETE"});
  const data = await r.json();
  if(!r.ok) return alert(data.error || "Delete failed.");
  if(audio.src.includes(encodeURIComponent(name)) || audio.src.endsWith(name)){
    audio.pause(); audio.removeAttribute("src"); audio.load();
    document.getElementById("nowTitle").textContent="Nothing playing";
  }
  await loadSongs();
  alert("Song deleted successfully.");
}

function playSong(song){
  const index = songs.findIndex(s => s.name === song.name);
  current=index; audio.src=song.url; audio.play();
  document.getElementById("nowTitle").textContent=song.title;
  document.getElementById("play").textContent="Ⅱ";
}

document.getElementById("play").onclick=()=>{ if(!audio.src) return; if(audio.paused){audio.play();document.getElementById("play").textContent="Ⅱ"}else{audio.pause();document.getElementById("play").textContent="▶"} };
document.getElementById("prev").onclick=()=>{if(current>0) playSong(songs[current-1]);};
document.getElementById("next").onclick=()=>{if(current>=0 && current<songs.length-1) playSong(songs[current+1]);};
audio.ontimeupdate=()=>{ document.getElementById("seek").value=audio.duration?(audio.currentTime/audio.duration)*100:0 };
document.getElementById("seek").oninput=e=>{ if(audio.duration) audio.currentTime=(e.target.value/100)*audio.duration };
document.getElementById("volume").oninput=e=>audio.volume=e.target.value;

document.querySelectorAll(".nav").forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));
  document.getElementById(btn.dataset.view+"View").classList.remove("hidden");
  document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active")); btn.classList.add("active");
  updateDeleteButtons();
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
  updateDeleteButtons();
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
  updateDeleteButtons();
};

document.getElementById("uploadForm").onsubmit=async e=>{
  e.preventDefault(); const r=await fetch("/api/upload",{method:"POST",body:new FormData(e.target)});
  const data=await r.json(); if(!r.ok){alert(data.error);return;}
  e.target.reset(); await loadSongs(); alert("Song uploaded!");
};

document.getElementById("logout").onclick=async()=>{
  await fetch("/api/logout",{method:"POST"}); modal.classList.add("hidden"); document.getElementById("userBadge").textContent="Guest"; updateDeleteButtons();
};

loadSongs(); audio.volume=.8;