/* ================================================================
   BUMI — Building Maintenance Monitoring Integration
   script.js v4.1 — All features fully implemented
   ================================================================ */

'use strict';

/* ════════════════════════════════════════════════════════════════
   KONFIGURASI — Ganti URL ini setelah deploy Apps Script
════════════════════════════════════════════════════════════════ */
const GAS_URL = 'https://script.google.com/macros/s/AKfycbzNiUjL1NtMi46IwrbkVLEUQ8l6AO5P9OjXalq47oYqk3aJwJmNSKyGAOZ93R6m_lqH/exec';
/* ════════════════════════════════════════════════════════════════ */

/* ── DATA STATIS ─────────────────────────────────────────────── */
const USERS = [
  { nik:'K001', password:'ipal123',    nama:'Saepul',  role:'teknisi-ipal',   avatarLetter:'S' },
  { nik:'K002', password:'ac123',      nama:'Nasikin', role:'teknisi-ac',      avatarLetter:'N' },
  { nik:'K003', password:'spvipal123', nama:'Safril',  role:'supervisor-ipal', avatarLetter:'S' },
  { nik:'K004', password:'spvac123',   nama:'Ria',     role:'supervisor-ac',   avatarLetter:'R' },
];

const ROLE_LABELS = {
  'teknisi-ipal':    'Teknisi IPAL',
  'teknisi-ac':      'Teknisi AC',
  'supervisor-ipal': 'Supervisor IPAL',
  'supervisor-ac':   'Supervisor AC',
};

const ROLE_CHIP_CLASS = {
  'teknisi-ipal':    'chip-ipal',
  'teknisi-ac':      'chip-ac',
  'supervisor-ipal': 'chip-sup',
  'supervisor-ac':   'chip-supac',
};

const AC_UNITS = [
  'AC 1 (R. PW 2 - 1.5 PK)','AC 2 (R. PW 3 - 1.5 PK)','AC 3 (Tempat Alat BM - 1.5 PK)',
  'AC 4 (Office BM - 2 PK)','AC 5 (Serbaguna GA - 2 PK)','AC 6 (Serbaguna GA - 2 PK)',
  'AC 7 (R. Gudang Peralatan GA - 1 PK)','AC 8 (R. Karaoke - 1 PK)','AC 9 (Panel PAC - 1 PK)',
  'AC 10 (Arsip - 1 PK)','AC 11 (R. CS - 1 PK)','AC 12 (R. Olahraga - 2 PK)',
  'AC 13 (PPIC - 2 PK)','AC 14 (PPIC - 1 PK)','AC 15 (Area Office TS - 5 PK)',
  'AC 16 (Area Office TS - 2.5 PK)','AC 17 (Area Office TS - 1 PK)','AC 18 (Area Office TS - 1 PK)',
  'AC 19 (Manager TS - 1 PK)','AC 20 (Ruang Kerja TS - 1.5 PK)','AC 21 (Ruang Kerja TS - 1.5 PK)',
  'AC 22 (R. Meeting Puyer - 2 PK)','AC 23 (R. Meeting Puyer - 2 PK)','AC 24 (Office HRD - 2 PK)',
  'AC 25 (Office QS - 5 PK)','AC 26 (Office QS - 2 PK)','AC 27 (Lab TS - 5 PK)',
  'AC 28 (Lab TS - 1.5 PK)','AC 29 (R. Sensory - 1 PK)','AC 30 (Gudang - 2 PK)',
  'AC 31 (Gudang - 2 PK)','AC 32 (Office QA - 5 PK)','AC 33 (Office QA - 5 PK)',
  'AC 34 (Office QA - 5 PK)','AC 35 (Manager QA Operation - 2 PK)','AC 36 (Manager QA Compliance - 2 PK)',
  'AC 37 (Instrumen - 5 PK)','AC 38 (Instrumen - 5 PK)','AC 39 (PDCA QC - 1 PK)',
  'AC 40 (PDCA QC - 1 PK)','AC 41 (QC Analis - 5 PK)','AC 42 (QC Analis - 5 PK)',
  'AC 43 (QC Analis - 2 PK)','AC 44 (QC Analis - 2 PK)','AC 45 (QC Analis - 2 PK)',
  'AC 46 (QC Analis - 2 PK)','AC 47 (QC Analis - 2 PK)',
  'AC 48 (Retained Sample - 2 PK)','AC 49 (Retained Sample - 2 PK)',
  'AC 50 (Koperasi - 1 PK)','AC 51 (Server - 1 PK)','AC 52 (QO Head - 1 PK)',
  'AC 53 (UPS - 1 PK)','AC 54 (Supervisor QC dan Admin - 1 PK)','AC 55 (Supervisor QC dan Admin - 1 PK)',
  'AC 56 (AAS - 1 PK)','AC 57 (BOD Head - 2 PK)','AC 58 (Site Senior Manager - 1.5 PK)',
  'AC 59 (Site PG Head - 1.5 PK)','AC 60 (GA - 5 PK)','AC 61 (R. Meeting Komix - 5 PK)',
  'AC 62 (R. Meeting Komix - 2 PK)','AC 63 (R. Meeting Komix - 2 PK)',
  'AC 64 (Batch Record QA 1 - 1 PK)','AC 65 (Batch Record QA 1 - 1 PK)','AC 66 (Batch Record QA 1 - 1 PK)',
  'AC 67 (R. Alat QA - 1.5 PK)','AC 68 (Manager QC - 1 PK)','AC 69 (Arsip QC - 1 PK)',
  'AC 70 (Arsip QC - 1 PK)','AC 71 (R. Retained Sample Bahan Baku - 1 PK)',
  'AC 72 (Reagent - 2 PK)','AC 73 (R. Asam - 2 PK)','AC 74 (R. Timbang 1 - 1 PK)',
  'AC 75 (R. Timbang 2 - 1 PK)','AC 76 (R. Tanur - 1 PK)','AC 77 (Packaging 3 - 5 PK)',
  'AC 78 (Packaging 3 - 5 PK)','AC 79 (Packaging 3 - 5 PK)','AC 80 (Packaging 3 - 5 PK)',
  'AC 81 (Packaging 3 - 5 PK)','AC 82 (Packaging 3 - 5 PK)','AC 83 (Packaging 3 - 5 PK)',
  'AC 84 (Packaging 3 - 2.5 PK)','AC 85 (Packaging 3 - 1 PK)',
  'AC 86 (Server - 2 PK)','AC 87 (Server - 1 PK)','AC 88 (Sparepart - 1 PK)',
  'AC 89 (R. PW 1 - 2.5 PK)','AC 90 (R. Repair - 2.5 PK)','AC 91 (Workshop - 1.5 PK)',
  'AC 92 (Office Teknik - 2.5 PK)','AC 93 (Office Utility - 2 PK)',
  'AC 94 (Packaging 1 - 5 PK)','AC 95 (Packaging 1 - 5 PK)','AC 96 (Packaging 1 - 5 PK)',
  'AC 97 (Packaging 1 - 5 PK)','AC 98 (Packaging 2 - 5 PK)','AC 99 (Packaging 2 - 5 PK)',
  'AC 100 (Packaging 2 - 5 PK)','AC 101 (Packaging 2 - 5 PK)','AC 102 (Packaging 2 - 5 PK)',
  'AC 103 (Packaging 2 - 5 PK)','AC 104 (Packaging 2 - 5 PK)','AC 105 (Packaging 2 - 2.5 PK)',
  'AC 106 (R. Office 2 - 2 PK)','AC 107 (Manager Liquid - 2 PK)','AC 108 (R. Office 1 - 2 PK)',
  'AC 109 (R. Meeting - 1.5 PK)','AC 110 (Gudang Bahan Baku 2 - 2 PK)',
  'AC 111 (Gudang Bahan Baku 1 - 2 PK)','AC 112 (Gudang Bahan Baku 1 - 1.5 PK)',
  'AC 113 (GD Bahan Baku 4 - 2 PK)','AC 114 (GD Bahan Baku 4 - 1.5 PK)',
  'AC 115 (Manager Warehouse - 1 PK)','AC 116 (Gudang Bahan Baku 3 - 5 PK)',
  'AC 117 (Gudang Bahan Baku 3 - 2 PK)','AC 118 (Gudang Bahan Baku 3 - 1 PK)',
  'AC 119 (Lobby - 5 PK)','AC 120 (Booth 1 - 2 PK)','AC 121 (Booth 2 - 2 PK)',
  'AC 122 (R. CCTV - 1 PK)','AC 123 (R. Office OMC - 2 PK)','AC 124 (Gudang Bahan Baku - 2 PK)',
  'AC 125 (Gudang Bahan Baku - 1 PK)','AC 126 (R. Office IMC - 2 PK)',
];

const PENYEBAB_KERUSAKAN_AC = [
  'Freon habis atau bocor',
  'Filter udara kotor',
  'Kondensor kotor',
  'Kompresor rusak atau lemah',
  'Kapasitor AC rusak',
  'Saluran pembuangan air mampet',
  'Evaporator membeku',
  'Fan motor indoor/outdoor rusak',
  'PCB atau modul AC bermasalah',
  'Tegangan listrik tidak stabil',
  'Lainnya',
];

/* IPAL zones — ordered per supervisor request:
   Dashboard: Ekualisasi 2, Anaerob, Aerasi 1, Aerasi 2, Aerasi 4
   + Flow zones for inlet/outlet/ras/recycle */
const IPAL_ZONES = [
  { id:'inlet',   name:'Inlet',        type:'flow',  hasSVI:false },
  { id:'outlet',  name:'Outlet',       type:'flow',  hasSVI:false },
  { id:'ras',     name:'RAS',          type:'flow',  hasSVI:false },
  { id:'recycle', name:'Recycle',      type:'flow',  hasSVI:false },
  { id:'ekual2',  name:'Ekualisasi 2', type:'gauge', hasSVI:false },
  { id:'anaerob', name:'Anaerob',      type:'gauge', hasSVI:false },
  { id:'aerasi1', name:'Aerasi 1',     type:'gauge', hasSVI:true  },
  { id:'aerasi2', name:'Aerasi 2',     type:'gauge', hasSVI:true  },
  { id:'aerasi4', name:'Aerasi 4',     type:'gauge', hasSVI:true  },
];

/* Supervisor IPAL gauge zones — display order */
const IPAL_GAUGE_ZONES_ORDERED = ['ekual2','anaerob','aerasi1','aerasi2','aerasi4'];

/* Zones with charts — per spec */
const IPAL_CHART_ZONES = {
  ekual2:  { name:'Ekualisasi 2', params:['ph','suhu'] },
  anaerob: { name:'Anaerob',      params:['ph','suhu'] },
  aerasi1: { name:'Aerasi 1',     params:['ph','suhu','svi30'] },
  aerasi2: { name:'Aerasi 2',     params:['ph','suhu','svi30'] },
  aerasi4: { name:'Aerasi 4',     params:['ph','suhu','svi30'] },
};

const IPAL_THRESHOLDS = { ph:{max:14,warnMin:7}, suhu:{max:50,warn:35}, debit:{warn:150}, svi30:{max:50,warn:50} };

/* ── STATE ───────────────────────────────────────────────────── */
let currentUser    = null;
let clockInterval  = null;
let chartInstances = {};
let currentACPeriod = 'monthly';
let currentACUnit   = '';
let ipalChartData   = null;
let activeChartParam= 'ph';
let activeChartZone = 'ekual2';

/* ── DOM HELPERS ─────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const qs = (sel, ctx=document) => ctx.querySelector(sel);
const qsa = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];

/* ── THEME ───────────────────────────────────────────────────── */
const html = document.documentElement;
function initTheme() { setTheme(localStorage.getItem('bumi-theme') || 'light'); }
function setTheme(t) {
  html.setAttribute('data-theme', t);
  localStorage.setItem('bumi-theme', t);
  ['icon-sun-login','icon-moon-login','icon-sun','icon-moon'].forEach(id => {
    const el=$(id); if(!el) return;
    el.style.display = (t==='light') === id.includes('sun') ? 'block' : 'none';
  });
}

/* ── CLOCK ───────────────────────────────────────────────────── */
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  tick(); clockInterval = setInterval(tick, 1000);
}
function tick() {
  const now = new Date(); const pad = n => String(n).padStart(2,'0');
  const t = $('topbar-time'), d = $('topbar-date');
  if (t) t.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  if (d) d.textContent = now.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
}

/* ── UTILS ───────────────────────────────────────────────────── */
const delay = ms => new Promise(r => setTimeout(r, ms));
const escHtml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const rnd = (min,max,dec=1) => +((Math.random()*(max-min)+min).toFixed(dec));
const demoTs = (minsAgo=0) => {
  const d = new Date(Date.now()-minsAgo*60000);
  return d.toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
};

function getNowTimestamp() {
  return new Date().toLocaleString('id-ID',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(/\//g,'-');
}
function getTodayDate() {
  const n=new Date();
  return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
}
function getCurrentTime() {
  const n=new Date();
  return `${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}:${String(n.getSeconds()).padStart(2,'0')}`;
}
function getGreeting() {
  const h=new Date().getHours();
  if(h<11)return'Selamat pagi,'; if(h<15)return'Selamat siang,';
  if(h<18)return'Selamat sore,'; return'Selamat malam,';
}

function setButtonLoading(btn, on) {
  if(!btn)return;
  btn.disabled=on;
  const t=btn.querySelector('.btn-text'), l=btn.querySelector('.btn-loader');
  if(t) t.style.display=on?'none':'inline';
  if(l) l.style.display=on?'inline-flex':'none';
}

async function fileToBase64(file) {
  if(!file)return'';
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>res(r.result.split(',')[1]);
    r.onerror=()=>rej(new Error('Gagal membaca file.'));
    r.readAsDataURL(file);
  });
}

/* ── NOTIFICATION ────────────────────────────────────────────── */
let notifTO=null;
function showNotif(type,title,desc) {
  const notif=$('notification'); if(!notif)return;
  $('notif-title').textContent=title; $('notif-desc').textContent=desc;
  const ok=$('notif-icon-success'), er=$('notif-icon-error');
  if(type==='success'){notif.classList.remove('error');ok.style.display='block';er.style.display='none';}
  else{notif.classList.add('error');ok.style.display='none';er.style.display='block';}
  notif.classList.add('show');
  if(notifTO) clearTimeout(notifTO);
  notifTO=setTimeout(()=>notif.classList.remove('show'),6000);
}
function hideNotif(){$('notification')?.classList.remove('show');}

/* ── GAS COMMUNICATION ───────────────────────────────────────── */
const IS_DEMO = !GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID');

async function gasFetch(params) {
  if(IS_DEMO){ console.log('[DEMO GET]',params); await delay(700); return getDemoData(params); }
  const url=new URL(GAS_URL);
  Object.entries(params).forEach(([k,v])=>url.searchParams.append(k,v));
  const res=await fetch(url.toString()); return res.json();
}
async function gasPost(payload) {
  if(IS_DEMO){ console.log('[DEMO POST]',payload); await delay(1200); return{status:'ok',message:'Demo mode — data tidak dikirim.'}; }
  await fetch(GAS_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  return{status:'ok'};
}

/* ── DEMO DATA ───────────────────────────────────────────────── */
function getDemoData(p) {
  if(p.action==='getIPALLatest')  return buildDemoIPALLatest();
  if(p.action==='getIPALChart')   return buildDemoIPALChart();
  if(p.action==='getIPALHistory') return buildDemoIPALHistory();
  if(p.action==='getACStats')     return buildDemoACStats(p.period);
  if(p.action==='getACHistory')   return buildDemoACHistory(p.period,p.unit);
  if(p.action==='getOwnHistory')  return buildDemoOwnHistory(p.role);
  return{status:'ok',data:[]};
}

function buildDemoIPALLatest() {
  const zones={};
  IPAL_ZONES.forEach(z=>{
    const ph=rnd(6.2,8.8); const suhu=rnd(26,38);
    const debit=rnd(65,185); const svi30=rnd(18,54);
    const vals={
      ph,suhu,ts:demoTs(rnd(0,45,0)),
      maxPh:rnd(ph,ph+0.8,2), minPh:rnd(ph-0.8,ph,2), avgPh:rnd(ph-0.4,ph+0.4,2),
      maxSuhu:rnd(suhu,suhu+2,1), minSuhu:rnd(suhu-2,suhu,1), avgSuhu:rnd(suhu-1,suhu+1,1),
    };
    if(z.type==='flow'){vals.flowmeter=rnd(120,380);vals.debit=debit;vals.maxDebit=rnd(debit,debit+20);vals.minDebit=rnd(debit-20,debit);vals.avgDebit=rnd(debit-10,debit+10);vals.maxFlow=rnd(350,400);vals.minFlow=rnd(100,150);vals.avgFlow=rnd(200,300);}
    if(z.hasSVI){vals.svi30=svi30;vals.maxSVI=rnd(svi30,svi30+8);vals.minSVI=rnd(svi30-8,svi30);vals.avgSVI=svi30;}
    zones[z.id]=vals;
  });
  return{status:'ok',data:zones};
}

function buildDemoIPALChart() {
  const hrs=Array.from({length:12},(_,i)=>`${String(i*2).padStart(2,'0')}:00`);
  const zones={};
  IPAL_ZONES.forEach(z=>{
    zones[z.id]={
      ph:hrs.map(()=>rnd(6.2,8.8)),
      suhu:hrs.map(()=>rnd(26,38)),
      ...(z.hasSVI?{svi30:hrs.map(()=>rnd(18,72))}:{}),
    };
  });
  return{status:'ok',data:{labels:hrs,zones}};
}

function buildDemoIPALHistory() {
  return{status:'ok',data:Array.from({length:30},(_,i)=>({
    timestamp:demoTs(rnd(0,300,0)),
    namaTeknisi:['Saepul','Eko'][i%2],
    inletDebit:rnd(80,180,2), outletDebit:rnd(60,160,2),
    eq2Ph:rnd(6.5,8.5,2), anarobPh:rnd(6.2,8.0,2),
    aerasi1Ph:rnd(6.8,8.6,2), aerasi1Svi30:rnd(20,68,1),
    aerasi2Ph:rnd(6.8,8.6,2), aerasi2Svi30:rnd(20,68,1),
    aerasi4Ph:rnd(6.8,8.6,2), aerasi4Svi30:rnd(20,68,1),
    keteranganTambahan:i%5===0?'Busa berlebih pada bak aerasi':'',
    fotoSviUrl:'',
    status:Math.random()>0.8?'Perlu Perhatian':'Normal',
  }))};
}

function buildDemoACStats(period='monthly') {
  const t=period==='weekly'?18:period==='monthly'?62:220;
  const ok=Math.round(t*rnd(0.78,0.95,2));
  const units={};
  /* Generate more unit entries so Top 15 is meaningful */
  AC_UNITS.slice(0,20).forEach(u=>{ const v=rnd(0,8,0); if(v>0)units[u]=v; });
  const types={};
  ['AC tidak dingin','AC bocor','AC berisik','AC mati total','Remote rusak','AC trip','Bau tidak sedap'].forEach(x=>{ types[x]=rnd(1,20,0); });
  const penyebab={};
  PENYEBAB_KERUSAKAN_AC.forEach(x=>{ penyebab[x]=rnd(1,18,0); });
  const actions={};
  ['Pengisian Freon dan Pembersihan Evaporator','Pembersihan Saluran Drainase AC','Perbaikan Sistem Kelistrikan / Penggantian Fuse','Pengencangan Baut dan Pemeriksaan Kipas Blower','Penggantian Baterai atau Remote AC','Pencucian AC dan Pembersihan Filter Udara','Reset Sistem dan Pemeriksaan Kode Error','Perbaikan Korsleting atau Pemeriksaan Kompresor','Lainnya'].forEach(x=>{ actions[x]=rnd(1,25,0); });
  const timeline = buildDemoTimeline(period,t);
  return{status:'ok',data:{totalReports:t,berhasil:ok,kambuh:t-ok,byUnit:units,byType:types,byPenyebab:penyebab,byAction:actions,timeline}};
}

function buildDemoTimeline(period,total) {
  if(period==='daily'){
    return Array.from({length:24},(_,i)=>({label:`${String(i).padStart(2,'0')}:00`,count:Math.max(0,Math.floor(rnd(0,Math.ceil(total/8),0)))}));
  } else if(period==='weekly'){
    return [{label:'Sen'},{label:'Sel'},{label:'Rab'},{label:'Kam'},{label:'Jum'},{label:'Sab'},{label:'Min'}].map(d=>({...d,count:rnd(0,8,0)}));
  } else if(period==='monthly'){
    return Array.from({length:30},(_,i)=>({label:`${i+1}`,count:rnd(0,5,0)}));
  } else {
    return ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'].map(m=>({label:m,count:rnd(0,25,0)}));
  }
}

function buildDemoACHistory(period='monthly',unit='') {
  const g=['AC tidak dingin','AC bocor','AC berisik','AC mati total','Remote tidak berfungsi','AC sering trip'];
  const tind=['Pengisian Freon','Pembersihan Drainase','Perbaikan Kelistrikan','Reset Sistem','Pencucian AC'];
  const penyebabArr=PENYEBAB_KERUSAKAN_AC;
  const count=period==='weekly'?14:period==='monthly'?45:120;
  return{status:'ok',data:Array.from({length:count},(_,i)=>({
    timestamp:demoTs(rnd(0,count*60,0)),
    namaTeknisi:['Nasikin','Ahmad','Budi'][i%3],
    unitAC:unit||AC_UNITS[Math.floor(Math.random()*AC_UNITS.length)],
    jenisGangguan:g[Math.floor(Math.random()*g.length)],
    penyebabKerusakan:penyebabArr[Math.floor(Math.random()*penyebabArr.length)],
    tindakan:tind[Math.floor(Math.random()*tind.length)],
    kambuh:Math.random()>0.87?'Ya':'Tidak',
    fotoRusakUrl:'',fotoFixUrl:'',
  }))};
}

function buildDemoOwnHistory(role) {
  if(role==='teknisi-ac') return buildDemoACHistory('monthly','');
  return buildDemoIPALHistory();
}

/* ════════════════════════════════════════════════════════════════
   HTML BUILDERS — SIDEBAR & TOPBAR
════════════════════════════════════════════════════════════════ */
function getSidebarHTML(user) {
  const isSupervisor = user.role.includes('supervisor');
  const chip = ROLE_CHIP_CLASS[user.role] || 'chip-ipal';
  const roleLabel = ROLE_LABELS[user.role] || user.role;

  let navItems = `
    <button class="nav-item active" data-section="dashboard">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      <span>Dashboard</span>
    </button>`;

  if(!isSupervisor) {
    navItems += `
    <button class="nav-item" data-section="input">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      <span>Input Data</span>
    </button>`;
  }

  if(isSupervisor) {
    navItems = `
    <button class="nav-item active" data-section="dashboard">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
      <span>Dashboard</span>
    </button>
    <button class="nav-item" data-section="input">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      <span>Input Data</span>
    </button>
    <button class="nav-item" data-section="history">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <span>History</span>
    </button>`;
  }

  return `
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <div class="bm-mark-sm">
          <div class="bm-inner-sm">
            <span class="bm-sm-B">B</span>
            <span class="bm-sm-M">M</span>
          </div>
        </div>
        <div>
          <span class="sidebar-brand-wordmark">BuMi</span>
          <span class="sidebar-brand-sub">Monitoring Integration</span>
        </div>
      </div>
      <button class="sidebar-close" id="sidebar-close">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="sidebar-user">
      <div class="user-avatar">${escHtml(user.avatarLetter)}</div>
      <div class="user-info">
        <span class="user-name">${escHtml(user.nama)}</span>
        <span class="user-role-chip ${chip}">${escHtml(roleLabel)}</span>
      </div>
    </div>

    <nav class="sidebar-nav">
      <span class="nav-section-label">Menu</span>
      ${navItems}
    </nav>

    <div class="sidebar-footer">
      <button class="btn-logout" id="logout-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Keluar
      </button>
    </div>
  </aside>
  <div class="sidebar-overlay" id="sidebar-overlay"></div>`;
}

function getTopbarHTML(user, title='Dashboard', sub='Selamat datang kembali') {
  return `
  <header class="topbar">
    <div class="topbar-left">
      <button class="menu-toggle" id="menu-toggle">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <div>
        <p class="topbar-title" id="topbar-title">${escHtml(title)}</p>
        <p class="topbar-sub" id="topbar-sub">${escHtml(sub)}</p>
      </div>
    </div>
    <div class="topbar-right">
      <div class="topbar-datetime">
        <span class="topbar-date" id="topbar-date">—</span>
        <span class="topbar-time" id="topbar-time">—</span>
      </div>
      <button class="theme-toggle" id="theme-toggle" title="Ganti tema">
        <svg id="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
        <svg id="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
      </button>
      <div class="topbar-user">
        <div class="user-avatar user-avatar-sm">${escHtml(user.avatarLetter)}</div>
        <span class="topbar-username">${escHtml(user.nama)}</span>
      </div>
    </div>
  </header>`;
}

/* ════════════════════════════════════════════════════════════════
   WELCOME HERO
════════════════════════════════════════════════════════════════ */
function getWelcomeHero(user) {
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const icons = {
    'teknisi-ipal':    `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    'teknisi-ac':      `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg>`,
    'supervisor-ipal': `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    'supervisor-ac':   `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
  };
  return `
  <div class="welcome-hero">
    <div class="welcome-hero-content">
      <p class="welcome-greeting">${getGreeting()}</p>
      <h2 class="welcome-name">${escHtml(user.nama)} 👋</h2>
      <p class="welcome-desc">Login sebagai ${escHtml(roleLabel)}</p>
      <span class="welcome-role-pill">${escHtml(roleLabel)}</span>
    </div>
    <div class="welcome-hero-deco">
      <div class="deco-badge">${icons[user.role]||''}</div>
    </div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD — TEKNISI
════════════════════════════════════════════════════════════════ */
function getDashTeknisi(user) {
  return `
  <div class="stats-grid-3" style="margin-bottom:20px">
    <div class="stat-card">
      <div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
      <div class="stat-info"><span class="stat-label">Total Input</span><span class="stat-value" id="tstat-total">—</span><span class="stat-sub">Semua waktu</span></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
      <div class="stat-info"><span class="stat-label">Status Normal</span><span class="stat-value" id="tstat-ok">—</span><span class="stat-sub">Semua parameter OK</span></div>
    </div>
    <div class="stat-card stat-card-warning">
      <div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div>
      <div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="tstat-attn">—</span><span class="stat-sub">Threshold terlampaui</span></div>
    </div>
  </div>
  <div class="dash-card">
    <div class="dash-card-header"><h3>Riwayat Input Saya</h3><span class="dash-badge">30 terakhir</span></div>
    <div id="teknisi-history"><div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD — SUPERVISOR IPAL
   Card order: Ekualisasi 2, Anaerob, Aerasi 1, Aerasi 2, Aerasi 4, Perlu Perhatian
════════════════════════════════════════════════════════════════ */
function getDashSupervisorIPAL() {
  const flowZones  = IPAL_ZONES.filter(z=>z.type==='flow');
  const gaugeZones = IPAL_GAUGE_ZONES_ORDERED.map(id=>IPAL_ZONES.find(z=>z.id===id)).filter(Boolean);

  /* Icons identical to form input card-icons */
  const FLOW_ICONS = {
    inlet:   { cls:'flow-card-icon-sky',    svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M5 12l4-4M5 12l4 4"/></svg>` },
    outlet:  { cls:'flow-card-icon-teal',   svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M19 12l-4 4M19 12l-4-4"/></svg>` },
    ras:     { cls:'flow-card-icon-indigo',  svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>` },
    recycle: { cls:'flow-card-icon-blue',   svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6"/><path d="M3.51 9a9 9 0 105.06-3.55"/></svg>` },
  };
  const GAUGE_ICONS = {
    ekual2:  { cls:'gauge-card-icon-sky',   svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>` },
    anaerob: { cls:'gauge-card-icon-sky',   svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>` },
    aerasi1: { cls:'gauge-card-icon-blue',  svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>` },
    aerasi2: { cls:'gauge-card-icon-blue',  svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>` },
    aerasi4: { cls:'gauge-card-icon-blue',  svg:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>` },
  };

  const flowHTML = flowZones.map(z=>{
    const ico = FLOW_ICONS[z.id] || FLOW_ICONS.inlet;
    return `
    <div class="flow-card" id="flow-${z.id}">
      <div class="flow-card-header">
        <div class="flow-card-header-left">
          <div class="flow-card-icon ${ico.cls}">${ico.svg}</div>
          <span class="flow-card-name">${z.name}</span>
        </div>
        <div class="flow-status-dot dot-ok" id="fdot-${z.id}"></div>
      </div>
      <div class="flow-main">
        <div class="flow-main-item">
          <div class="flow-main-label">Flowmeter</div>
          <div class="flow-main-value" id="fflow-${z.id}">—</div>
          <div class="flow-main-unit">m³/jam</div>
        </div>
        <div class="flow-main-item">
          <div class="flow-main-label">Debit</div>
          <div class="flow-main-value" id="fdebit-${z.id}">—</div>
          <div class="flow-main-unit">m³</div>
        </div>
      </div>
      <div class="flow-stats">
        <div class="flow-stat"><div class="flow-stat-label">MAX</div><div class="flow-stat-value" id="fmax-${z.id}">—</div></div>
        <div class="flow-stat"><div class="flow-stat-label">MIN</div><div class="flow-stat-value" id="fmin-${z.id}">—</div></div>
        <div class="flow-stat"><div class="flow-stat-label">AVG</div><div class="flow-stat-value" id="favg-${z.id}">—</div></div>
      </div>
      <div class="flow-ts" id="fts-${z.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`;
  }).join('');

  const gaugeHTML = gaugeZones.map(z=>{
    const ico = GAUGE_ICONS[z.id] || GAUGE_ICONS.ekual2;
    return `
    <div class="gauge-card" id="gauge-${z.id}">
      <div class="gauge-card-header">
        <div class="gauge-card-header-left">
          <div class="gauge-card-icon ${ico.cls}">${ico.svg}</div>
          <span class="gauge-card-name">${z.name}</span>
        </div>
        <div class="flow-status-dot dot-ok" id="gdot-${z.id}"></div>
      </div>
      <div class="gauges-row" id="gauges-${z.id}">
        <div class="history-loading" style="padding:12px"><div class="spinner spinner-dark"></div></div>
      </div>
      <div class="gauge-ts" id="gts-${z.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`;
  }).join('');

  /* Build chart zone select — only zones with charts */
  const chartZoneOpts = Object.entries(IPAL_CHART_ZONES).map(([id,z])=>`<option value="${id}">${z.name}</option>`).join('');

  return `
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><div class="stat-info"><span class="stat-label">Data Hari Ini</span><span class="stat-value" id="sup-stat-today">—</span><span class="stat-sub">Entry monitoring</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div><div class="stat-info"><span class="stat-label">Zona Normal</span><span class="stat-value" id="sup-stat-ok">—</span><span class="stat-sub">Semua parameter OK</span></div></div>
    <div class="stat-card stat-card-warning"><div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div><div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="sup-stat-attn">—</span><span class="stat-sub">Threshold terlampaui</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-teal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></div><div class="stat-info"><span class="stat-label">Zona Dipantau</span><span class="stat-value">${IPAL_ZONES.length}</span><span class="stat-sub">Unit aktif</span></div></div>
  </div>

  <p style="font-size:0.75rem;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em;margin:4px 0 10px">⬡ Aliran Air — Inlet · Outlet · RAS · Recycle</p>
  <div class="ipal-tanks-grid" style="grid-template-columns:repeat(4,1fr)">${flowHTML}</div>

  <p style="font-size:0.75rem;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em;margin:4px 0 10px">⬡ Parameter Bak — pH · Suhu · SVI30</p>
  <!-- ROW 1: Ekualisasi 2 · Anaerob · Perlu Perhatian -->
  <div class="ipal-gauge-row" id="ipal-gauge-row-top">
    ${gaugeZones.filter(z=>['ekual2','anaerob'].includes(z.id)).map(z=>{
      const ico = GAUGE_ICONS[z.id] || GAUGE_ICONS.ekual2;
      return `
    <div class="gauge-card" id="gauge-${z.id}">
      <div class="gauge-card-header">
        <div class="gauge-card-header-left">
          <div class="gauge-card-icon ${ico.cls}">${ico.svg}</div>
          <span class="gauge-card-name">${z.name}</span>
        </div>
        <div class="flow-status-dot dot-ok" id="gdot-${z.id}"></div>
      </div>
      <div class="gauges-row" id="gauges-${z.id}">
        <div class="history-loading" style="padding:12px"><div class="spinner spinner-dark"></div></div>
      </div>
      <div class="gauge-ts" id="gts-${z.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`;}).join('')}
    <!-- Perlu Perhatian — kanan atas -->
    <div class="ipal-attn-card" id="ipal-attn-card">
      <div class="ipal-attn-header">
        <span class="ipal-attn-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
          Perlu Perhatian
        </span>
        <span class="ipal-attn-count" id="ipal-attn-count">0</span>
      </div>
      <div id="ipal-attn-body">
        <div class="attention-empty">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg>
          <p>Semua Parameter Normal</p><span>Tidak ada threshold terlampaui</span>
        </div>
      </div>
    </div>
  </div>
  <!-- ROW 2: Aerasi 1 · Aerasi 2 · Aerasi 4 -->
  <div class="ipal-gauge-row" id="ipal-gauge-row-bottom">
    ${gaugeZones.filter(z=>['aerasi1','aerasi2','aerasi4'].includes(z.id)).map(z=>{
      const ico = GAUGE_ICONS[z.id] || GAUGE_ICONS.ekual2;
      return `
    <div class="gauge-card" id="gauge-${z.id}">
      <div class="gauge-card-header">
        <div class="gauge-card-header-left">
          <div class="gauge-card-icon ${ico.cls}">${ico.svg}</div>
          <span class="gauge-card-name">${z.name}</span>
        </div>
        <div class="flow-status-dot dot-ok" id="gdot-${z.id}"></div>
      </div>
      <div class="gauges-row" id="gauges-${z.id}">
        <div class="history-loading" style="padding:12px"><div class="spinner spinner-dark"></div></div>
      </div>
      <div class="gauge-ts" id="gts-${z.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`;}).join('')}
  </div>

  <!-- Grafik di bawah seluruh card -->
  <div class="dash-card" style="margin-top:16px">
    <div class="dash-card-header">
      <h3>Grafik Parameter Bak</h3>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <select id="chart-zone-select" class="form-select" style="width:auto;font-size:0.75rem;padding:4px 28px 4px 10px">
          ${chartZoneOpts}
        </select>
        <div class="chart-controls" id="ipal-chart-params">
          <button class="chart-filter-btn active" data-chart-param="ph">pH</button>
          <button class="chart-filter-btn" data-chart-param="suhu">Suhu</button>
          <button class="chart-filter-btn svi-btn" data-chart-param="svi30">SVI30</button>
        </div>
      </div>
    </div>
    <div class="chart-container" style="height:240px"><canvas id="ipal-chart"></canvas></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD — SUPERVISOR AC
   RESET: only top analytics (4 line charts) + penyelesaian kerusakan chart
════════════════════════════════════════════════════════════════ */
function getDashSupervisorAC() {
  const topFilterHTML = (id) => `
    <div class="top-filter-wrap">
      <span class="top-filter-label">Tampilkan:</span>
      <div class="top-filter-toggle" data-filter-group="${id}">
        <button class="top-filter-btn" data-top="3">Top 3</button>
        <button class="top-filter-btn active" data-top="5">Top 5</button>
        <button class="top-filter-btn" data-top="10">Top 10</button>
        <button class="top-filter-btn" data-top="15">Top 15</button>
      </div>
    </div>`;

  return `
  <!-- Filter period toggle -->
  <div class="dash-card" style="margin-bottom:16px">
    <div class="dash-card-header" style="margin-bottom:0">
      <h3 style="color:var(--text-secondary);font-size:0.8rem;font-weight:600">Filter Periode Analytics</h3>
      <div class="period-toggle" id="ac-period-toggle">
        <button class="period-toggle-btn" data-period="daily">Harian</button>
        <button class="period-toggle-btn active" data-period="monthly">Bulanan</button>
        <button class="period-toggle-btn" data-period="weekly">Mingguan</button>
        <button class="period-toggle-btn" data-period="yearly">Tahunan</button>
      </div>
    </div>
  </div>

  <!-- 4 top analytics charts — 2x2 grid, all equal height -->
  <p style="font-size:0.75rem;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em;margin:0 0 12px">⬡ Top Analytics</p>
  <div class="ac-analytics-grid">
    <div class="dash-card">
      <div class="dash-card-header-stack">
        <div class="dash-card-header-row">
          <div class="ac-card-title-row">
            <div class="ac-analytics-icon ac-analytics-icon-blue">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="5" rx="2"/><path d="M5 8v10a1 1 0 001 1h12a1 1 0 001-1V8"/><path d="M9 12h6M9 15h4"/><path d="M7 3v2M17 3v2"/></svg>
            </div>
            <h3>AC dengan Kerusakan</h3>
          </div>
        </div>
        ${topFilterHTML('ac-top-units')}
      </div>
      <div id="ac-top-units"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header-stack">
        <div class="dash-card-header-row">
          <div class="ac-card-title-row">
            <div class="ac-analytics-icon ac-analytics-icon-orange">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <h3>Jenis Kerusakan</h3>
          </div>
        </div>
        ${topFilterHTML('ac-top-types')}
      </div>
      <div id="ac-top-types"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header-stack">
        <div class="dash-card-header-row">
          <div class="ac-card-title-row">
            <div class="ac-analytics-icon ac-analytics-icon-violet">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v3l2 2"/></svg>
            </div>
            <h3>Penyebab Kerusakan</h3>
          </div>
        </div>
        ${topFilterHTML('ac-top-penyebab')}
      </div>
      <div id="ac-top-penyebab"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header-stack">
        <div class="dash-card-header-row">
          <div class="ac-card-title-row">
            <div class="ac-analytics-icon ac-analytics-icon-green">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>
            </div>
            <h3>Tindakan Perbaikan</h3>
          </div>
        </div>
        ${topFilterHTML('ac-top-actions')}
      </div>
      <div id="ac-top-actions"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
  </div>

  <!-- Grafik Penyelesaian Kerusakan -->
  <div class="dash-card ac-completion-card">
    <div class="ac-completion-header">
      <h3 class="ac-completion-title">Grafik Penyelesaian Kerusakan</h3>
      <div class="period-toggle" id="ac-chart-period-toggle">
        <button class="period-toggle-btn" data-chart-period="daily">Harian</button>
        <button class="period-toggle-btn active" data-chart-period="monthly">Bulanan</button>
        <button class="period-toggle-btn" data-chart-period="weekly">Mingguan</button>
        <button class="period-toggle-btn" data-chart-period="yearly">Tahunan</button>
      </div>
    </div>
    <div class="ac-completion-chart-wrap"><canvas id="ac-completion-chart"></canvas></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   HISTORY — SUPERVISOR (separate section)
════════════════════════════════════════════════════════════════ */
function getHistoryIPALHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">History Monitoring IPAL</h2><p class="section-sub">Data realtime dari Google Spreadsheet</p></div>
    <button class="btn-secondary btn-sm" id="refresh-history-btn">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
      Refresh
    </button>
  </div>
  <div class="dash-card">
    <div id="sup-history-wrap"><div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div></div>
  </div>`;
}

function getHistoryACHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">History Maintenance AC</h2><p class="section-sub">Data realtime dari Google Spreadsheet</p></div>
    <button class="btn-secondary btn-sm" id="refresh-history-btn">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
      Refresh
    </button>
  </div>
  <div class="dash-card">
    <div id="sup-history-wrap"><div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   FORM — IPAL (with Keterangan Tambahan)
════════════════════════════════════════════════════════════════ */
function getIPALFormHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">Input Monitoring IPAL</h2><p class="section-sub">Data real-time sistem pengolahan air limbah</p></div>
  </div>
  <form id="form-ipal" novalidate>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><h3 class="card-title">Informasi Monitoring</h3><p class="card-subtitle">Tanggal, waktu, dan timestamp sistem</p></div>
      </div>
      <div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ipal-tanggal" class="form-input" required /><span class="field-error" id="err-ipal-tanggal"></span></div>
        <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ipal-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ipal-waktu"></span></div>
        <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ipal-timestamp" class="form-input input-readonly" readonly /></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M5 12l4-4M5 12l4 4"/></svg></div>
        <div><h3 class="card-title">A. Data Inlet</h3><p class="card-subtitle">Nilai flowmeter dan debit aliran masuk</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter Inlet</label><input type="number" id="ipal-inlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-inlet-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Inlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-inlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-inlet-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-teal"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M19 12l-4 4M19 12l-4-4"/></svg></div>
        <div><h3 class="card-title">B. Data Outlet</h3><p class="card-subtitle">Nilai flowmeter dan debit aliran keluar</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter Outlet</label><input type="number" id="ipal-outlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-outlet-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Outlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-outlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-outlet-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-indigo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg></div>
        <div><h3 class="card-title">C. Data RAS</h3><p class="card-subtitle">Return Activated Sludge</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter RAS</label><input type="number" id="ipal-ras-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-ras-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit RAS (m³)</label><div class="input-wrapper"><input type="number" id="ipal-ras-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-ras-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6"/><path d="M3.51 9a9 9 0 105.06-3.55"/></svg></div>
        <div><h3 class="card-title">D. Data Recycle</h3><p class="card-subtitle">Aliran recycle</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter Recycle</label><input type="number" id="ipal-rec-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-rec-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Recycle (m³)</label><div class="input-wrapper"><input type="number" id="ipal-rec-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-rec-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
        <div><h3 class="card-title">E. Parameter Bak</h3><p class="card-subtitle">pH, suhu, dan SVI30 setiap zona</p></div>
      </div>

      <div class="param-section">
        <div class="param-label">Ekualisasi 2</div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">pH Ekualisasi 2</label><input type="number" id="ipal-eq2-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-eq2-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Ekualisasi 2 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-eq2-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-eq2-suhu"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Anaerob</div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">pH Anaerob</label><input type="number" id="ipal-anrb-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-anrb-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Anaerob (°C)</label><div class="input-wrapper"><input type="number" id="ipal-anrb-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-anrb-suhu"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Aerasi 1</div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">pH Aerasi 1</label><input type="number" id="ipal-aer1-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-aer1-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Aerasi 1 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer1-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer1-suhu"></span></div>
          <div class="form-group"><label class="form-label required">SVI30 Aerasi 1</label><div class="input-wrapper"><input type="number" id="ipal-aer1-svi" class="form-input" placeholder="0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer1-svi"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Aerasi 2</div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">pH Aerasi 2</label><input type="number" id="ipal-aer2-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-aer2-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Aerasi 2 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer2-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer2-suhu"></span></div>
          <div class="form-group"><label class="form-label required">SVI30 Aerasi 2</label><div class="input-wrapper"><input type="number" id="ipal-aer2-svi" class="form-input" placeholder="0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer2-svi"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Aerasi 4</div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">pH Aerasi 4</label><input type="number" id="ipal-aer4-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-aer4-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Aerasi 4 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer4-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer4-suhu"></span></div>
          <div class="form-group"><label class="form-label required">SVI30 Aerasi 4</label><div class="input-wrapper"><input type="number" id="ipal-aer4-svi" class="form-input" placeholder="0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer4-svi"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Foto SVI30 <span style="font-size:0.62rem;background:var(--sky-light);color:var(--sky);padding:1px 7px;border-radius:12px;margin-left:4px;text-transform:none;letter-spacing:0;font-weight:600">Opsional</span></div>
        <div class="form-group">
          <div class="upload-area" id="ipal-svi-area">
            <input type="file" id="ipal-foto-svi" accept="image/*" class="upload-input" />
            <div class="upload-placeholder">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p>Klik atau seret foto SVI30</p>
              <span>PNG, JPG — Maks. 5MB · Diunggah ke Google Drive "BUMI - Monitoring IPAL"</span>
            </div>
            <div class="upload-preview" id="ipal-svi-preview" style="display:none">
              <img id="ipal-svi-img" src="" alt="Preview SVI30" />
              <button type="button" class="upload-remove" id="ipal-svi-remove">✕ Hapus</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Keterangan Tambahan -->
    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-orange"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></div>
        <div><h3 class="card-title">Keterangan Tambahan</h3><p class="card-subtitle">Perbaikan, kasus kerusakan, catatan operator, kondisi khusus, dan lainnya</p></div>
      </div>
      <div class="form-group">
        <textarea id="ipal-keterangan" class="form-textarea" rows="4" placeholder="Tuliskan catatan tambahan, kondisi khusus, perbaikan yang dilakukan, atau informasi lain yang relevan…" style="border-radius:var(--radius-md);font-size:0.875rem"></textarea>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" id="ipal-reset-btn">Reset Form</button>
      <button type="submit" class="btn-primary" id="ipal-submit-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        <span class="btn-text">Kirim Data Monitoring</span>
        <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
      </button>
    </div>
  </form>`;
}

/* ════════════════════════════════════════════════════════════════
   FORM — AC (with Penyebab Kerusakan dropdown)
════════════════════════════════════════════════════════════════ */
function getACFormHTML() {
  const penyebabOpts = PENYEBAB_KERUSAKAN_AC.map(p=>`<option>${escHtml(p)}</option>`).join('');
  return `
  <div class="section-header">
    <div><h2 class="section-title">Input Maintenance AC</h2><p class="section-sub">Laporan kerusakan dan perbaikan unit AC</p></div>
  </div>
  <form id="form-ac" novalidate>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><h3 class="card-title">Informasi Maintenance</h3><p class="card-subtitle">Tanggal, waktu, dan teknisi</p></div>
      </div>
      <div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ac-tanggal" class="form-input" required /><span class="field-error" id="err-ac-tanggal"></span></div>
        <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ac-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ac-waktu"></span></div>
        <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ac-timestamp" class="form-input input-readonly" readonly /></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg></div>
        <div><h3 class="card-title">Unit AC &amp; Gangguan</h3><p class="card-subtitle">Pilih unit dan jenis gangguan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Unit AC</label>
          <div class="searchable-dropdown" id="ac-unit-dropdown">
            <div class="searchable-input-wrapper" id="ac-unit-wrapper">
              <input type="text" class="searchable-input" id="ac-unit-search" placeholder="Ketik nomor atau nama untuk mencari unit AC…" autocomplete="off" />
              <button type="button" class="searchable-clear" id="ac-unit-clear">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <svg class="searchable-chevron" id="ac-unit-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="searchable-list" id="ac-unit-list"></div>
          </div>
          <input type="hidden" id="ac-unit-value" />
          <span class="field-error" id="err-ac-unit"></span>
        </div>
        <div class="form-grid form-grid-2">
          <div class="form-group">
            <label class="form-label required">Jenis Gangguan</label>
            <div class="select-wrapper">
              <select id="ac-gangguan" class="form-select" required>
                <option value="">— Pilih Gangguan —</option>
                <option>AC tidak dingin / kurang dingin</option>
                <option>AC mengeluarkan air / bocor</option>
                <option>AC tidak mau hidup / mati total</option>
                <option>AC berisik / suara aneh</option>
                <option>Remote AC tidak berfungsi</option>
                <option>AC mengeluarkan bau tidak sedap</option>
                <option>AC sering trip / mati sendiri</option>
                <option>Lampu indikator berkedip / error code</option>
                <option>Lainnya</option>
              </select>
              <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <span class="field-error" id="err-ac-gangguan"></span>
          </div>
          <div class="form-group">
            <label class="form-label required">Waktu Mulai Kerusakan</label>
            <input type="time" id="ac-waktu-rusak" class="form-input" step="1" required />
            <span class="field-error" id="err-ac-waktu-rusak"></span>
          </div>
        </div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-indigo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
        <div><h3 class="card-title">Dokumentasi Kerusakan</h3><p class="card-subtitle">Foto, penyebab, dan deskripsi kondisi kerusakan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Penyebab Kerusakan</label>
          <div class="searchable-dropdown" id="ac-penyebab-dropdown">
            <div class="searchable-input-wrapper" id="ac-penyebab-wrapper">
              <input type="text" class="searchable-input" id="ac-penyebab-search" placeholder="Ketik atau pilih penyebab kerusakan…" autocomplete="off" />
              <button type="button" class="searchable-clear" id="ac-penyebab-clear">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <svg class="searchable-chevron" id="ac-penyebab-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="searchable-list" id="ac-penyebab-list"></div>
          </div>
          <input type="hidden" id="ac-penyebab-value" />
          <span class="field-error" id="err-ac-penyebab"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Foto Kondisi Kerusakan</label>
          <div class="upload-area" id="ac-rusak-area">
            <input type="file" id="ac-foto-rusak" accept="image/*" class="upload-input" />
            <div class="upload-placeholder">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p>Klik atau seret foto kerusakan</p>
              <span>PNG, JPG — Maks. 5MB · Diunggah ke Google Drive "BUMI - Maintenance AC"</span>
            </div>
            <div class="upload-preview" id="ac-rusak-preview" style="display:none">
              <img id="ac-rusak-img" src="" alt="Preview" />
              <button type="button" class="upload-remove" id="ac-rusak-remove">✕ Hapus</button>
            </div>
          </div>
          <span class="field-error" id="err-ac-foto-rusak"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Deskripsi Penyebab / Gejala</label>
          <textarea id="ac-deskripsi-rusak" class="form-textarea" rows="3" placeholder="Jelaskan gejala dan penyebab kerusakan secara detail…" required></textarea>
          <span class="field-error" id="err-ac-deskripsi-rusak"></span>
        </div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-teal"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg></div>
        <div><h3 class="card-title">Tindakan Perbaikan</h3><p class="card-subtitle">Langkah dan hasil perbaikan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Tindakan Perbaikan</label>
          <div class="select-wrapper">
            <select id="ac-tindakan" class="form-select" required>
              <option value="">— Pilih Tindakan —</option>
              <option>Pengisian Freon dan Pembersihan Evaporator</option>
              <option>Pembersihan Saluran Drainase AC</option>
              <option>Perbaikan Sistem Kelistrikan / Penggantian Fuse</option>
              <option>Pengencangan Baut dan Pemeriksaan Kipas Blower</option>
              <option>Penggantian Baterai atau Remote AC</option>
              <option>Pencucian AC dan Pembersihan Filter Udara</option>
              <option>Reset Sistem dan Pemeriksaan Kode Error</option>
              <option>Perbaikan Korsleting atau Pemeriksaan Kompresor</option>
              <option>Lainnya</option>
            </select>
            <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <span class="field-error" id="err-ac-tindakan"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Deskripsi Langkah Perbaikan</label>
          <textarea id="ac-deskripsi-perbaikan" class="form-textarea" rows="3" placeholder="Jelaskan langkah-langkah perbaikan yang dilakukan…" required></textarea>
          <span class="field-error" id="err-ac-deskripsi-perbaikan"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Foto Setelah Perbaikan</label>
          <div class="upload-area" id="ac-fix-area">
            <input type="file" id="ac-foto-fix" accept="image/*" class="upload-input" />
            <div class="upload-placeholder">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p>Klik atau seret foto setelah perbaikan</p>
              <span>PNG, JPG — Maks. 5MB · Diunggah ke Google Drive "BUMI - Maintenance AC"</span>
            </div>
            <div class="upload-preview" id="ac-fix-preview" style="display:none">
              <img id="ac-fix-img" src="" alt="Preview" />
              <button type="button" class="upload-remove" id="ac-fix-remove">✕ Hapus</button>
            </div>
          </div>
          <span class="field-error" id="err-ac-foto-fix"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Apakah gangguan kembali terjadi setelah 15 menit pengamatan?</label>
          <div class="radio-group">
            <label class="radio-card">
              <input type="radio" name="ac-kambuh" value="Ya" />
              <span class="radio-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>
              <span class="radio-label">Ya, gangguan kembali</span>
            </label>
            <label class="radio-card">
              <input type="radio" name="ac-kambuh" value="Tidak" />
              <span class="radio-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>
              <span class="radio-label">Tidak, perbaikan berhasil</span>
            </label>
          </div>
          <span class="field-error" id="err-ac-kambuh"></span>
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" id="ac-reset-btn">Reset Form</button>
      <button type="submit" class="btn-primary" id="ac-submit-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        <span class="btn-text">Kirim Laporan Maintenance</span>
        <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
      </button>
    </div>
  </form>`;
}

/* ════════════════════════════════════════════════════════════════
   FOOTER — Creator Credit
════════════════════════════════════════════════════════════════ */
function getAppFooterHTML() {
  return `<footer class="app-footer"><span class="app-footer-text">Created with Curiousity by <a href="https://www.linkedin.com/in/muhamad-adha-ismail" target="_blank" rel="noopener noreferrer" class="app-footer-link"><strong>Adha</strong></a></span></footer>`;
}

/* ════════════════════════════════════════════════════════════════
   BUILD APP SHELL
════════════════════════════════════════════════════════════════ */
function buildAppShell(user) {
  const root = $('app-root'); if(!root) return;
  const isSupervisor = user.role.includes('supervisor');

  let dashHTML = getWelcomeHero(user);
  if (user.role==='teknisi-ipal' || user.role==='teknisi-ac') dashHTML += getDashTeknisi(user);
  if (user.role==='supervisor-ipal') dashHTML += getDashSupervisorIPAL();
  if (user.role==='supervisor-ac')   dashHTML += getDashSupervisorAC();

  let inputHTML = '';
  if (user.role==='teknisi-ac')   inputHTML = getACFormHTML();
  if (user.role==='teknisi-ipal') inputHTML = getIPALFormHTML();
  // Supervisors also have input (to add entries manually)
  if (user.role==='supervisor-ipal') inputHTML = getIPALFormHTML();
  if (user.role==='supervisor-ac')   inputHTML = getACFormHTML();

  let historyHTML = '';
  if (user.role==='supervisor-ipal') historyHTML = getHistoryIPALHTML();
  if (user.role==='supervisor-ac')   historyHTML = getHistoryACHTML();

  root.innerHTML = `
  <div id="page-app" class="page active">
    ${getSidebarHTML(user)}
    <main class="main-content" id="main-content">
      ${getTopbarHTML(user)}
      <div class="content-body">
        <section id="section-dashboard" class="form-section active-section">${dashHTML}${getAppFooterHTML()}</section>
        <section id="section-input" class="form-section">${inputHTML}${getAppFooterHTML()}</section>
        ${isSupervisor ? `<section id="section-history" class="form-section">${historyHTML}${getAppFooterHTML()}</section>` : ''}
      </div>
    </main>
  </div>`;

  const lp=$('page-login');
  if(lp){ lp.style.display='none'; lp.classList.remove('active'); }

  setTheme(html.getAttribute('data-theme')||'light');
  attachListeners(user);
  startClock();
}

function destroyAppShell() {
  if(clockInterval){ clearInterval(clockInterval); clockInterval=null; }
  Object.values(chartInstances).forEach(c=>{try{c.destroy();}catch(e){}});
  chartInstances={};
  const root=$('app-root'); if(root) root.innerHTML='';
  const lp=$('page-login');
  if(lp){ lp.style.display=''; lp.classList.add('active'); }
  [$('nik'),$('password')].forEach(el=>{if(el)el.value='';});
  if($('login-error')) $('login-error').textContent='';
}

/* ════════════════════════════════════════════════════════════════
   ATTACH LISTENERS
════════════════════════════════════════════════════════════════ */
function attachListeners(user) {
  const isSupervisor = user.role.includes('supervisor');

  const sectionLabels = {
    dashboard:['Dashboard','Selamat datang kembali'],
    input:[
      'Input Data',
      user.role.includes('ipal') ? 'Form Monitoring IPAL' : 'Form Maintenance AC'
    ],
    history:['History','Data realtime dari spreadsheet'],
  };

  qsa('.nav-item[data-section]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const sec=btn.dataset.section;
      showSection(sec);
      updateTopbar(...(sectionLabels[sec]||['Dashboard','']));
      closeSidebar();
    });
  });

  $('menu-toggle')?.addEventListener('click',()=>{ $('sidebar')?.classList.toggle('open'); $('sidebar-overlay')?.classList.toggle('visible'); });
  $('sidebar-close')?.addEventListener('click',closeSidebar);
  $('sidebar-overlay')?.addEventListener('click',closeSidebar);
  $('theme-toggle')?.addEventListener('click',()=>setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark'));
  $('logout-btn')?.addEventListener('click',()=>{ if(!confirm('Yakin ingin keluar?')) return; currentUser=null; destroyAppShell(); });
  $('notif-close')?.addEventListener('click',hideNotif);

  /* Teknisi IPAL */
  if(user.role==='teknisi-ipal') {
    initUpload('ipal-foto-svi','ipal-svi-preview','ipal-svi-img','ipal-svi-remove','ipal-svi-area');
    attachIPALForm(user);
    loadOwnHistory(user);
    setAutoTimestamps();
  }
  /* Teknisi AC */
  if(user.role==='teknisi-ac') {
    initSearchableDropdown('ac-unit-dropdown','ac-unit-search','ac-unit-list','ac-unit-clear','ac-unit-chevron','ac-unit-value',AC_UNITS);
    initSearchableDropdown('ac-penyebab-dropdown','ac-penyebab-search','ac-penyebab-list','ac-penyebab-clear','ac-penyebab-chevron','ac-penyebab-value',PENYEBAB_KERUSAKAN_AC);
    initUpload('ac-foto-rusak','ac-rusak-preview','ac-rusak-img','ac-rusak-remove','ac-rusak-area');
    initUpload('ac-foto-fix','ac-fix-preview','ac-fix-img','ac-fix-remove','ac-fix-area');
    attachACForm(user);
    loadOwnHistory(user);
    setAutoTimestamps();
  }
  /* Supervisor IPAL */
  if(user.role==='supervisor-ipal') {
    loadIPALDashboard();
    initUpload('ipal-foto-svi','ipal-svi-preview','ipal-svi-img','ipal-svi-remove','ipal-svi-area');
    attachIPALForm(user);
    setAutoTimestamps();
    /* history section */
    $('refresh-history-btn') && document.addEventListener('click', e=>{
      if(e.target.closest('#refresh-history-btn')) loadSupervisorHistory(user);
    });
  }
  /* Supervisor AC */
  if(user.role==='supervisor-ac') {
    loadACDashboard('monthly');
    attachACDashFilters();
    initSearchableDropdown('ac-unit-dropdown','ac-unit-search','ac-unit-list','ac-unit-clear','ac-unit-chevron','ac-unit-value',AC_UNITS);
    initSearchableDropdown('ac-penyebab-dropdown','ac-penyebab-search','ac-penyebab-list','ac-penyebab-clear','ac-penyebab-chevron','ac-penyebab-value',PENYEBAB_KERUSAKAN_AC);
    initUpload('ac-foto-rusak','ac-rusak-preview','ac-rusak-img','ac-rusak-remove','ac-rusak-area');
    initUpload('ac-foto-fix','ac-fix-preview','ac-fix-img','ac-fix-remove','ac-fix-area');
    attachACForm(user);
    setAutoTimestamps();
    document.addEventListener('click', e=>{
      if(e.target.closest('#refresh-history-btn')) loadSupervisorHistory(user);
    });
  }
}

function _showSectionCore(sec) {
  qsa('.form-section').forEach(s=>s.classList.remove('active-section'));
  $(`section-${sec}`)?.classList.add('active-section');
  qsa('.nav-item[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section===sec));
}
function updateTopbar(title,sub='') {
  const t=$('topbar-title'),s=$('topbar-sub');
  if(t)t.textContent=title; if(s)s.textContent=sub;
}
function closeSidebar() {
  $('sidebar')?.classList.remove('open');
  $('sidebar-overlay')?.classList.remove('visible');
}

/* ════════════════════════════════════════════════════════════════
   SEARCHABLE DROPDOWN
════════════════════════════════════════════════════════════════ */
function initSearchableDropdown(wrapperId,searchId,listId,clearId,chevronId,hiddenId,options,opts={}) {
  const searchEl=$(searchId),listEl=$(listId),clearEl=$(clearId),chevEl=$(chevronId);
  const hiddenEl=hiddenId?$(hiddenId):null;
  if(!searchEl||!listEl)return;
  let sel='',isOpen=false;

  function renderList(q=''){
    const lq=q.toLowerCase();
    const fil=options.filter(o=>o.toLowerCase().includes(lq));
    let h='';
    if(opts.allowEmpty) h+=`<div class="searchable-option${!sel?' selected':''}" data-value="">${escHtml(opts.emptyLabel||'Semua')}</div>`;
    if(!fil.length){ h+=`<div class="searchable-option no-result">Tidak ditemukan</div>`; }
    else {
      fil.slice(0,120).forEach(o=>{
        const num=o.match(/^AC (\d+)/)?.[1]||'';
        const rest=num?o.replace(/^AC \d+ /,''):o;
        h+=`<div class="searchable-option${sel===o?' selected':''}" data-value="${escHtml(o)}">${num?`<span class="opt-num">AC ${escHtml(num)}</span>`:''}${escHtml(rest)}</div>`;
      });
    }
    listEl.innerHTML=h;
  }
  function openList(){ renderList(searchEl.value); listEl.classList.add('open'); chevEl?.classList.add('open'); isOpen=true; }
  function closeList(){ listEl.classList.remove('open'); chevEl?.classList.remove('open'); isOpen=false; }
  function selectVal(val){
    sel=val; searchEl.value=val;
    if(hiddenEl)hiddenEl.value=val;
    clearEl&&clearEl.classList.toggle('visible',!!val);
    closeList();
  }

  searchEl.addEventListener('focus',openList);
  searchEl.addEventListener('input',()=>{ renderList(searchEl.value); if(!isOpen)openList(); });
  clearEl?.addEventListener('click',e=>{ e.stopPropagation(); selectVal(''); searchEl.focus(); });
  listEl.addEventListener('mousedown',e=>{
    const opt=e.target.closest('.searchable-option');
    if(!opt||opt.classList.contains('no-result'))return;
    e.preventDefault(); selectVal(opt.dataset.value);
  });
  document.addEventListener('click',e=>{ if(isOpen&&!e.target.closest(`#${wrapperId}`)) closeList(); });
}

/* ── Upload Preview ──────────────────────────────────────────── */
function initUpload(inputId,previewId,imgId,removeId,areaId) {
  const input=$(inputId),preview=$(previewId),img=$(imgId),remove=$(removeId),area=$(areaId);
  if(!input)return;
  const ph=area?.querySelector('.upload-placeholder');
  input.addEventListener('change',()=>{
    const f=input.files[0]; if(!f)return;
    if(f.size>5*1024*1024){ showNotif('error','File Terlalu Besar','Ukuran maksimal 5MB.'); input.value=''; return; }
    img.src=URL.createObjectURL(f);
    if(ph)ph.style.display='none'; preview.style.display='flex';
  });
  remove?.addEventListener('click',e=>{
    e.preventDefault(); e.stopPropagation();
    input.value=''; img.src=''; preview.style.display='none';
    if(ph)ph.style.display='flex';
  });
  area?.addEventListener('dragover',e=>{e.preventDefault();area.style.borderColor='var(--accent)';});
  area?.addEventListener('dragleave',()=>area.style.borderColor='');
  area?.addEventListener('drop',e=>{
    e.preventDefault(); area.style.borderColor='';
    const f=e.dataTransfer.files[0];
    if(f&&f.type.startsWith('image/')){input.files=e.dataTransfer.files;input.dispatchEvent(new Event('change'));}
  });
}

function setAutoTimestamps() {
  const today=getTodayDate(),time=getCurrentTime(),ts=getNowTimestamp();
  [['ac-tanggal',today],['ac-waktu',time],['ac-timestamp',ts],
   ['ipal-tanggal',today],['ipal-waktu',time],['ipal-timestamp',ts]].forEach(([id,val])=>{
    const el=$(id); if(!el)return; if(!el.value||el.readOnly) el.value=val;
  });
}

/* ── Validation ──────────────────────────────────────────────── */
function vField(el,eid,msg){ if(!el||!el.value.trim()){showErr(eid,msg);el?.classList.add('has-error');return false;} clrErr(eid);el.classList.remove('has-error');return true; }
function vSelect(el,eid,msg){ if(!el||!el.value){showErr(eid,msg);el?.classList.add('has-error');return false;} clrErr(eid);el.classList.remove('has-error');return true; }
function vFile(el,eid,msg){ if(!el||!el.files||!el.files[0]){showErr(eid,msg);return false;} clrErr(eid);return true; }
function vRadio(name,eid,msg){ if(!document.querySelector(`input[name="${name}"]:checked`)){showErr(eid,msg);return false;} clrErr(eid);return true; }
function showErr(id,msg){ const e=$(id); if(e)e.textContent=msg; }
function clrErr(id){ const e=$(id); if(e)e.textContent=''; }
function scrollToErr(){ document.querySelector('.has-error,.field-error:not(:empty)')?.scrollIntoView({behavior:'smooth',block:'center'}); }
function clearFormErrors(fid){ const f=$(fid); if(!f)return; f.querySelectorAll('.field-error').forEach(e=>e.textContent=''); f.querySelectorAll('.has-error').forEach(e=>e.classList.remove('has-error')); }
function resetUpload(areaId,previewId){ const pr=$(previewId),ph=document.querySelector(`#${areaId} .upload-placeholder`); if(pr)pr.style.display='none'; if(ph)ph.style.display='flex'; }

/* ════════════════════════════════════════════════════════════════
   AC FORM SUBMIT
════════════════════════════════════════════════════════════════ */
function attachACForm(user) {
  $('ac-reset-btn')?.addEventListener('click',()=>{
    if(!confirm('Reset semua data form?'))return;
    $('form-ac')?.reset(); setAutoTimestamps(); clearFormErrors('form-ac');
    resetUpload('ac-rusak-area','ac-rusak-preview');
    resetUpload('ac-fix-area','ac-fix-preview');
    ['ac-unit-search','ac-unit-value','ac-penyebab-search','ac-penyebab-value'].forEach(id=>{const el=$(id);if(el)el.value='';});
    ['ac-unit-clear','ac-penyebab-clear'].forEach(id=>$(id)?.classList.remove('visible'));
  });

  $('form-ac')?.addEventListener('submit',async e=>{
    e.preventDefault(); let ok=true;
    ok &= vField($('ac-tanggal'),'err-ac-tanggal','Tanggal wajib diisi.');
    ok &= vField($('ac-waktu'),'err-ac-waktu','Waktu wajib diisi.');
    const unitVal=$('ac-unit-value')?.value||'';
    if(!unitVal){showErr('err-ac-unit','Unit AC wajib dipilih.');ok=false;}else clrErr('err-ac-unit');
    ok &= vSelect($('ac-gangguan'),'err-ac-gangguan','Pilih jenis gangguan.');
    ok &= vField($('ac-waktu-rusak'),'err-ac-waktu-rusak','Waktu mulai kerusakan wajib diisi.');
    const penyebabVal=$('ac-penyebab-value')?.value||'';
    if(!penyebabVal){showErr('err-ac-penyebab','Penyebab kerusakan wajib dipilih.');ok=false;}else clrErr('err-ac-penyebab');
    ok &= vFile($('ac-foto-rusak'),'err-ac-foto-rusak','Foto kerusakan wajib diunggah.');
    ok &= vField($('ac-deskripsi-rusak'),'err-ac-deskripsi-rusak','Deskripsi kerusakan wajib diisi.');
    ok &= vSelect($('ac-tindakan'),'err-ac-tindakan','Pilih tindakan perbaikan.');
    ok &= vField($('ac-deskripsi-perbaikan'),'err-ac-deskripsi-perbaikan','Deskripsi perbaikan wajib diisi.');
    ok &= vFile($('ac-foto-fix'),'err-ac-foto-fix','Foto setelah perbaikan wajib diunggah.');
    ok &= vRadio('ac-kambuh','err-ac-kambuh','Pilih apakah gangguan kembali terjadi.');
    if(!ok){scrollToErr();return;}

    const btn=$('ac-submit-btn');
    setButtonLoading(btn,true);
    try {
      const [rusakB64,fixB64]=await Promise.all([
        fileToBase64($('ac-foto-rusak').files[0]),
        fileToBase64($('ac-foto-fix').files[0]),
      ]);
      const kambuh=document.querySelector('input[name="ac-kambuh"]:checked')?.value||'';
      await gasPost({
        formType:'AC',
        namaTeknisi:user.nama, nikTeknisi:user.nik,
        tanggal:$('ac-tanggal').value, waktu:$('ac-waktu').value, timestamp:getNowTimestamp(),
        unitAC:unitVal,
        jenisGangguan:$('ac-gangguan').value, waktuMulaiRusak:$('ac-waktu-rusak').value,
        penyebabKerusakan:penyebabVal,
        fotoRusakBase64:rusakB64, namaFotoRusak:$('ac-foto-rusak').files[0].name,
        deskripsiRusak:$('ac-deskripsi-rusak').value,
        tindakan:$('ac-tindakan').value,
        deskripsiPerbaikan:$('ac-deskripsi-perbaikan').value,
        fotoFixBase64:fixB64, namaFotoFix:$('ac-foto-fix').files[0].name,
        gangguanKambuh:kambuh,
        driveFolderTarget:'BUMI - Maintenance AC',
      });
      setButtonLoading(btn,false);
      const msg=kambuh==='Ya'?'⚠️ Laporan tersimpan. Gangguan kembali — eskalasi diperlukan.':'Laporan tersimpan. Foto diunggah ke Google Drive.';
      showNotif(kambuh==='Ya'?'error':'success','Laporan Berhasil Dikirim!',msg);
      $('form-ac')?.reset(); setAutoTimestamps(); clearFormErrors('form-ac');
      resetUpload('ac-rusak-area','ac-rusak-preview');
      resetUpload('ac-fix-area','ac-fix-preview');
      ['ac-unit-search','ac-unit-value','ac-penyebab-search','ac-penyebab-value'].forEach(id=>{const el=$(id);if(el)el.value='';});
      ['ac-unit-clear','ac-penyebab-clear'].forEach(id=>$(id)?.classList.remove('visible'));
      if(user.role==='teknisi-ac'){
        showSection('dashboard'); updateTopbar('Dashboard','Selamat datang kembali');
        qsa('.nav-item[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section==='dashboard'));
        loadOwnHistory(user);
      }
    } catch(err) {
      setButtonLoading(btn,false);
      showNotif('error','Gagal Mengirim',err.message||'Periksa koneksi atau konfigurasi GAS.');
    }
  });
}

/* ════════════════════════════════════════════════════════════════
   IPAL FORM SUBMIT
════════════════════════════════════════════════════════════════ */
function attachIPALForm(user) {
  $('ipal-reset-btn')?.addEventListener('click',()=>{
    if(!confirm('Reset semua data form IPAL?'))return;
    $('form-ipal')?.reset(); setAutoTimestamps(); clearFormErrors('form-ipal');
    resetUpload('ipal-svi-area','ipal-svi-preview');
  });

  $('form-ipal')?.addEventListener('submit',async e=>{
    e.preventDefault(); let ok=true;
    ok &= vField($('ipal-tanggal'),'err-ipal-tanggal','Tanggal wajib diisi.');
    ok &= vField($('ipal-waktu'),'err-ipal-waktu','Waktu wajib diisi.');
    ok &= vField($('ipal-inlet-flow'),'err-ipal-inlet-flow','Nilai flowmeter inlet wajib diisi.');
    ok &= vField($('ipal-inlet-debit'),'err-ipal-inlet-debit','Debit inlet wajib diisi.');
    ok &= vField($('ipal-outlet-flow'),'err-ipal-outlet-flow','Nilai flowmeter outlet wajib diisi.');
    ok &= vField($('ipal-outlet-debit'),'err-ipal-outlet-debit','Debit outlet wajib diisi.');
    ok &= vField($('ipal-ras-flow'),'err-ipal-ras-flow','Nilai flowmeter RAS wajib diisi.');
    ok &= vField($('ipal-ras-debit'),'err-ipal-ras-debit','Debit RAS wajib diisi.');
    ok &= vField($('ipal-rec-flow'),'err-ipal-rec-flow','Nilai flowmeter recycle wajib diisi.');
    ok &= vField($('ipal-rec-debit'),'err-ipal-rec-debit','Debit recycle wajib diisi.');
    ok &= vField($('ipal-eq2-ph'),'err-ipal-eq2-ph','pH Ekualisasi 2 wajib diisi.');
    ok &= vField($('ipal-eq2-suhu'),'err-ipal-eq2-suhu','Suhu Ekualisasi 2 wajib diisi.');
    ok &= vField($('ipal-anrb-ph'),'err-ipal-anrb-ph','pH Anaerob wajib diisi.');
    ok &= vField($('ipal-anrb-suhu'),'err-ipal-anrb-suhu','Suhu Anaerob wajib diisi.');
    ok &= vField($('ipal-aer1-ph'),'err-ipal-aer1-ph','pH Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer1-suhu'),'err-ipal-aer1-suhu','Suhu Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer1-svi'),'err-ipal-aer1-svi','SVI30 Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer2-ph'),'err-ipal-aer2-ph','pH Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer2-suhu'),'err-ipal-aer2-suhu','Suhu Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer2-svi'),'err-ipal-aer2-svi','SVI30 Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer4-ph'),'err-ipal-aer4-ph','pH Aerasi 4 wajib diisi.');
    ok &= vField($('ipal-aer4-suhu'),'err-ipal-aer4-suhu','Suhu Aerasi 4 wajib diisi.');
    ok &= vField($('ipal-aer4-svi'),'err-ipal-aer4-svi','SVI30 Aerasi 4 wajib diisi.');
    if(!ok){scrollToErr();return;}

    const btn=$('ipal-submit-btn');
    setButtonLoading(btn,true);
    try {
      const fotoFile=$('ipal-foto-svi').files[0];
      const fotoB64=fotoFile?await fileToBase64(fotoFile):'';
      await gasPost({
        formType:'IPAL',
        namaTeknisi:user.nama, nikTeknisi:user.nik,
        tanggal:$('ipal-tanggal').value, waktu:$('ipal-waktu').value, timestamp:getNowTimestamp(),
        inletFlow:$('ipal-inlet-flow').value, inletDebit:$('ipal-inlet-debit').value,
        outletFlow:$('ipal-outlet-flow').value, outletDebit:$('ipal-outlet-debit').value,
        rasFlow:$('ipal-ras-flow').value, rasDebit:$('ipal-ras-debit').value,
        recFlow:$('ipal-rec-flow').value, recDebit:$('ipal-rec-debit').value,
        eq2Ph:$('ipal-eq2-ph').value, eq2Suhu:$('ipal-eq2-suhu').value,
        anrbPh:$('ipal-anrb-ph').value, anrbSuhu:$('ipal-anrb-suhu').value,
        aer1Ph:$('ipal-aer1-ph').value, aer1Suhu:$('ipal-aer1-suhu').value, aer1Svi:$('ipal-aer1-svi').value,
        aer2Ph:$('ipal-aer2-ph').value, aer2Suhu:$('ipal-aer2-suhu').value, aer2Svi:$('ipal-aer2-svi').value,
        aer4Ph:$('ipal-aer4-ph').value, aer4Suhu:$('ipal-aer4-suhu').value, aer4Svi:$('ipal-aer4-svi').value,
        keteranganTambahan:$('ipal-keterangan')?.value||'',
        fotoSviBase64:fotoB64, namaFotoSvi:fotoFile?fotoFile.name:'',
        driveFolderTarget:'BUMI - Monitoring IPAL',
      });
      setButtonLoading(btn,false);
      showNotif('success','Data Berhasil Dikirim!','Data monitoring IPAL tersimpan ke Google Spreadsheet. Foto diunggah ke Google Drive.');
      $('form-ipal')?.reset(); setAutoTimestamps(); clearFormErrors('form-ipal');
      resetUpload('ipal-svi-area','ipal-svi-preview');
      if(user.role==='teknisi-ipal'){
        showSection('dashboard'); updateTopbar('Dashboard','Selamat datang kembali');
        qsa('.nav-item[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section==='dashboard'));
        loadOwnHistory(user);
      }
    } catch(err) {
      setButtonLoading(btn,false);
      showNotif('error','Gagal Mengirim',err.message||'Periksa koneksi atau konfigurasi GAS.');
    }
  });
}

/* ════════════════════════════════════════════════════════════════
   TEKNISI HISTORY
════════════════════════════════════════════════════════════════ */
async function loadOwnHistory(user) {
  const wrap=$('teknisi-history'); if(!wrap)return;
  wrap.innerHTML=`<div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div>`;
  try {
    const res=await gasFetch({action:'getOwnHistory',role:user.role,nik:user.nik});
    const data=res.data||[];
    let ok=0,attn=0;
    if(user.role==='teknisi-ipal') {
      data.forEach(d=>{ d.status==='Perlu Perhatian'?attn++:ok++; });
      if($('tstat-total'))$('tstat-total').textContent=data.length;
      if($('tstat-ok'))$('tstat-ok').textContent=ok;
      if($('tstat-attn'))$('tstat-attn').textContent=attn;
      if(!data.length){ wrap.innerHTML=emptyState('Belum ada data','Data akan muncul setelah submit form'); return; }
      const rows=data.slice(0,30).map((d,i)=>{
        const st=d.status==='Perlu Perhatian'?'<span class="history-badge badge-attention">Perhatian</span>':'<span class="history-badge badge-normal">Normal</span>';
        const fotoBtn=d.fotoSviUrl
          ?`<button class="foto-thumb-btn" onclick="showFotoModal('${escHtml(d.fotoSviUrl)}','Foto SVI30 — ${escHtml(d.timestamp||'')}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Lihat Foto
            </button>`
          :'<span style="color:var(--text-tertiary);font-size:0.7rem">—</span>';
        return `<tr>
          <td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td>
          <td>${escHtml(d.namaTeknisi||'—')}</td>
          <td>${escHtml(String(d.inletDebit||'—'))}</td>
          <td>${escHtml(String(d.outletDebit||'—'))}</td>
          <td>${escHtml(String(d.eq2Ph||'—'))}</td>
          <td>${escHtml(String(d.eq2Suhu||'—'))}</td>
          <td>${escHtml(String(d.anarobPh||'—'))}</td>
          <td>${escHtml(String(d.anarobSuhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi1Ph||'—'))}</td>
          <td>${escHtml(String(d.aerasi1Suhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi1Svi30||'—'))}</td>
          <td>${escHtml(String(d.aerasi2Ph||'—'))}</td>
          <td>${escHtml(String(d.aerasi2Suhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi2Svi30||'—'))}</td>
          <td>${escHtml(String(d.aerasi4Ph||'—'))}</td>
          <td>${escHtml(String(d.aerasi4Suhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi4Svi30||'—'))}</td>
          <td style="max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(d.keteranganTambahan||'')}">${escHtml(d.keteranganTambahan||'—')}</td>
          <td>${st}</td>
          <td>${fotoBtn}</td>
        </tr>`;
      }).join('');
      wrap.innerHTML=buildTable(['Waktu','Teknisi','Debit Inlet','Debit Outlet','pH Eq2','Suhu Eq2','pH Anrb','Suhu Anrb','pH Aer1','Suhu Aer1','SVI Aer1','pH Aer2','Suhu Aer2','SVI Aer2','pH Aer4','Suhu Aer4','SVI Aer4','Keterangan','Status','Foto SVI'],rows);
    } else {
      data.forEach(d=>{ d.kambuh==='Ya'?attn++:ok++; });
      if($('tstat-total'))$('tstat-total').textContent=data.length;
      if($('tstat-ok'))$('tstat-ok').textContent=ok;
      if($('tstat-attn'))$('tstat-attn').textContent=attn;
      if(!data.length){ wrap.innerHTML=emptyState('Belum ada data','Data akan muncul setelah submit form'); return; }
      const rows=data.slice(0,30).map((d,i)=>{
        const st=d.kambuh==='Ya'?'<span class="history-badge badge-attention">Kambuh</span>':'<span class="history-badge badge-normal">Berhasil</span>';
        const fotoRusakBtn=d.fotoRusakUrl
          ?`<button class="foto-thumb-btn" onclick="showFotoModal('${escHtml(d.fotoRusakUrl)}','Foto Kerusakan — ${escHtml(d.unitAC||'')}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Rusak
            </button>` : '';
        const fotoFixBtn=d.fotoFixUrl
          ?`<button class="foto-thumb-btn foto-thumb-btn-green" onclick="showFotoModal('${escHtml(d.fotoFixUrl)}','Foto Setelah Fix — ${escHtml(d.unitAC||'')}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Fix
            </button>` : '';
        const fotoCell = (fotoRusakBtn||fotoFixBtn) ? `<div style="display:flex;gap:4px;flex-wrap:wrap">${fotoRusakBtn}${fotoFixBtn}</div>` : '<span style="color:var(--text-tertiary);font-size:0.7rem">—</span>';
        return `<tr>
          <td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td>
          <td style="min-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px" title="${escHtml(d.unitAC||'')}">${escHtml(d.unitAC||'')}</td>
          <td>${escHtml(d.jenisGangguan||'')}</td>
          <td>${escHtml(d.waktuMulaiRusak||'—')}</td>
          <td>${escHtml(d.penyebabKerusakan||'—')}</td>
          <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(d.deskripsiRusak||'')}">${escHtml(d.deskripsiRusak||'—')}</td>
          <td>${escHtml(d.tindakan||'')}</td>
          <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(d.deskripsiPerbaikan||'')}">${escHtml(d.deskripsiPerbaikan||'—')}</td>
          <td>${st}</td>
          <td>${fotoCell}</td>
        </tr>`;
      }).join('');
      wrap.innerHTML=buildTable(['Waktu','Unit AC','Jenis Gangguan','Waktu Rusak','Penyebab','Deskripsi Kerusakan','Tindakan','Deskripsi Perbaikan','Status','Foto'],rows);
    }
  } catch(e) {
    wrap.innerHTML=`<div class="activity-empty"><p>Gagal memuat data</p><span>${e.message}</span></div>`;
  }
}

/* ════════════════════════════════════════════════════════════════
   SUPERVISOR IPAL DASHBOARD
════════════════════════════════════════════════════════════════ */
async function loadIPALDashboard() {
  try {
    const [latestRes,chartRes]=await Promise.all([
      gasFetch({action:'getIPALLatest'}),
      gasFetch({action:'getIPALChart',date:getTodayDate()}),
    ]);
    ipalChartData=chartRes.data||{};
    renderIPALMonitorCards(latestRes.data||{});
    renderIPALChart(ipalChartData, activeChartZone, activeChartParam);

    /* Chart zone/param filters */
    $('chart-zone-select')?.addEventListener('change',e=>{
      activeChartZone=e.target.value;
      updateIPALChartParamBtns(activeChartZone);
      renderIPALChart(ipalChartData,activeChartZone,activeChartParam);
    });
    qsa('[data-chart-param]').forEach(btn=>{
      btn.addEventListener('click',()=>{
        qsa('[data-chart-param]').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        activeChartParam=btn.dataset.chartParam;
        renderIPALChart(ipalChartData,$('chart-zone-select')?.value||activeChartZone,activeChartParam);
      });
    });
    updateIPALChartParamBtns(activeChartZone);
  } catch(e){ console.error('IPAL Dashboard error:',e); }
}

/* Show/hide SVI30 button based on selected zone */
function updateIPALChartParamBtns(zoneId) {
  const zoneConf = IPAL_CHART_ZONES[zoneId];
  const sviBtn = document.querySelector('.svi-btn');
  if(sviBtn) {
    const hasSVI = zoneConf?.params.includes('svi30');
    sviBtn.style.display = hasSVI ? '' : 'none';
    if(!hasSVI && activeChartParam==='svi30'){
      activeChartParam='ph';
      qsa('[data-chart-param]').forEach(b=>b.classList.toggle('active',b.dataset.chartParam==='ph'));
    }
  }
}

function renderIPALMonitorCards(tanks) {
  let ok=0,attn=0,attnItems=[];
  const flowZones=IPAL_ZONES.filter(z=>z.type==='flow');
  const gaugeZones=IPAL_GAUGE_ZONES_ORDERED.map(id=>IPAL_ZONES.find(z=>z.id===id)).filter(Boolean);

  flowZones.forEach(z=>{
    const d=tanks[z.id]||{};
    let warn=false;
    if(z.id==='inlet' && d.debit!=null && d.debit>IPAL_THRESHOLDS.debit.warn){ warn=true; attnItems.push({bak:z.name,param:'Debit Inlet',val:`${d.debit.toFixed(1)} m³`,thresh:`> ${IPAL_THRESHOLDS.debit.warn} m³`,ts:d.ts||''}); }
    warn?attn++:ok++;
    const fc=$(`flow-${z.id}`); if(fc) fc.classList.toggle('flow-warning',warn);
    const dot=$(`fdot-${z.id}`); if(dot) dot.className=`flow-status-dot ${warn?'dot-warn':'dot-ok'}`;
    if($(`fflow-${z.id}`)) $(`fflow-${z.id}`).textContent=d.flowmeter!=null?Math.round(d.flowmeter):'—';
    if($(`fdebit-${z.id}`)) $(`fdebit-${z.id}`).textContent=d.debit!=null?Math.round(d.debit):'—';
    if($(`fmax-${z.id}`)) $(`fmax-${z.id}`).textContent=d.maxDebit!=null?Math.round(d.maxDebit):'—';
    if($(`fmin-${z.id}`)) $(`fmin-${z.id}`).textContent=d.minDebit!=null?Math.round(d.minDebit):'—';
    if($(`favg-${z.id}`)) $(`favg-${z.id}`).textContent=d.avgDebit!=null?Math.round(d.avgDebit):'—';
    if($(`fts-${z.id}`)) $(`fts-${z.id}`).innerHTML=`<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>&nbsp;${escHtml(d.ts||'—')}`;
  });

  gaugeZones.forEach(z=>{
    const d=tanks[z.id]||{};
    let warn=false;
    if(d.ph!=null && d.ph<IPAL_THRESHOLDS.ph.warnMin){ warn=true; attnItems.push({bak:z.name,param:'pH',val:`${d.ph.toFixed(2)}`,thresh:`< ${IPAL_THRESHOLDS.ph.warnMin}`,ts:d.ts||''}); }
    if(d.suhu!=null && d.suhu>IPAL_THRESHOLDS.suhu.warn){ warn=true; attnItems.push({bak:z.name,param:'Suhu',val:`${d.suhu.toFixed(1)}°C`,thresh:`> ${IPAL_THRESHOLDS.suhu.warn}°C`,ts:d.ts||''}); }
    if(z.hasSVI && d.svi30!=null && d.svi30>IPAL_THRESHOLDS.svi30.warn){ warn=true; attnItems.push({bak:z.name,param:'SVI30',val:`${d.svi30.toFixed(1)} mL/g`,thresh:`> ${IPAL_THRESHOLDS.svi30.warn} mL/g`,ts:d.ts||''}); }
    warn?attn++:ok++;
    const gc=$(`gauge-${z.id}`); if(gc) gc.classList.toggle('gauge-warning',warn);
    const dot=$(`gdot-${z.id}`); if(dot) dot.className=`flow-status-dot ${warn?'dot-warn':'dot-ok'}`;
    if($(`gts-${z.id}`)) $(`gts-${z.id}`).innerHTML=`<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>&nbsp;${escHtml(d.ts||'—')}`;
    const gr=$(`gauges-${z.id}`); if(!gr)return;
    let gHTML=`<div class="gauge-wrap">${buildGaugeSVG('pH',d.ph,14,0,'#3B82F6','#F59E0B','',IPAL_THRESHOLDS.ph.warnMin)}<div class="gauge-label">pH</div><div class="gauge-stats-row"><div class="gauge-stat-item"><div class="gauge-stat-label">Max</div><div class="gauge-stat-val">${d.maxPh!=null?Math.round(d.maxPh):'—'}</div></div><div class="gauge-stat-item"><div class="gauge-stat-label">Min</div><div class="gauge-stat-val">${d.minPh!=null?Math.round(d.minPh):'—'}</div></div><div class="gauge-stat-item"><div class="gauge-stat-label">Avg</div><div class="gauge-stat-val">${d.avgPh!=null?Math.round(d.avgPh):'—'}</div></div></div></div>`;
    gHTML+=`<div class="gauge-wrap">${buildGaugeSVG('Suhu',d.suhu,IPAL_THRESHOLDS.suhu.max,IPAL_THRESHOLDS.suhu.warn,'#0EA5E9','#F97316','°C')}<div class="gauge-label">Suhu (°C)</div><div class="gauge-stats-row"><div class="gauge-stat-item"><div class="gauge-stat-label">Max</div><div class="gauge-stat-val">${d.maxSuhu!=null?Math.round(d.maxSuhu):'—'}</div></div><div class="gauge-stat-item"><div class="gauge-stat-label">Min</div><div class="gauge-stat-val">${d.minSuhu!=null?Math.round(d.minSuhu):'—'}</div></div><div class="gauge-stat-item"><div class="gauge-stat-label">Avg</div><div class="gauge-stat-val">${d.avgSuhu!=null?Math.round(d.avgSuhu):'—'}</div></div></div></div>`;
    if(z.hasSVI) gHTML+=`<div class="gauge-wrap">${buildGaugeSVG('SVI30',d.svi30,IPAL_THRESHOLDS.svi30.max,IPAL_THRESHOLDS.svi30.warn,'#6366F1','#EF4444','mL/g')}<div class="gauge-label">SVI30</div><div class="gauge-stats-row"><div class="gauge-stat-item"><div class="gauge-stat-label">Max</div><div class="gauge-stat-val">${d.maxSVI!=null?Math.round(d.maxSVI):'—'}</div></div><div class="gauge-stat-item"><div class="gauge-stat-label">Min</div><div class="gauge-stat-val">${d.minSVI!=null?Math.round(d.minSVI):'—'}</div></div><div class="gauge-stat-item"><div class="gauge-stat-label">Avg</div><div class="gauge-stat-val">${d.avgSVI!=null?Math.round(d.avgSVI):'—'}</div></div></div></div>`;
    gr.innerHTML=gHTML;
  });

  if($('sup-stat-ok'))    $('sup-stat-ok').textContent=ok;
  /* Use attnItems.length so stat card matches Perlu Perhatian count exactly */
  if($('sup-stat-attn'))  $('sup-stat-attn').textContent=attnItems.length;
  /* Count zones that actually have data (ts is not empty) */
  const zonesWithData = Object.values(tanks).filter(d=>d && d.ts && d.ts!=='').length;
  if($('sup-stat-today')) $('sup-stat-today').textContent=zonesWithData;

  /* Perlu Perhatian card — count = actual number of out-of-threshold parameters */
  const attnCount=$('ipal-attn-count'); if(attnCount) attnCount.textContent=attnItems.length;
  const attnBody=$('ipal-attn-body');
  if(attnBody){
    if(!attnItems.length){
      attnBody.innerHTML=`<div class="attention-empty"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg><p>Semua Parameter Normal</p><span>Tidak ada threshold terlampaui</span></div>`;
    } else {
      attnBody.innerHTML=`<div class="ipal-attn-grid">${attnItems.map(a=>`
        <div class="ipal-attn-item">
          <div class="ipal-attn-item-bak">${escHtml(a.bak)}</div>
          <div class="ipal-attn-item-param">${escHtml(a.param)} &nbsp;·&nbsp; threshold ${escHtml(a.thresh)}</div>
          <div class="ipal-attn-item-val">${escHtml(a.val)}</div>
          <div class="ipal-attn-item-ts">${escHtml(a.ts)}</div>
        </div>`).join('')}</div>`;
    }
  }
}

function buildGaugeSVG(label, value, max, warnAt, colorNormal, colorWarn, unit='', warnMin=null) {
  const val = value!=null ? Math.min(Math.max(parseFloat(value)||0,0),max) : 0;
  const pct = val/max;

  /* Arc geometry — generous half-donut, 260° sweep */
  const R=58, cx=76, cy=84;
  const startAngle = -220;
  const sweepAngle = 260;
  const toRad = a => a*Math.PI/180;
  const arcX = a => cx + R*Math.cos(toRad(a));
  const arcY = a => cy + R*Math.sin(toRad(a));

  /* Background track arc */
  const bgStart = startAngle;
  const bgEnd   = startAngle + sweepAngle;
  const bgD = `M ${arcX(bgStart)} ${arcY(bgStart)} A ${R} ${R} 0 1 1 ${arcX(bgEnd)} ${arcY(bgEnd)}`;

  /* Filled arc */
  const filledSweep = sweepAngle * pct;
  const largeArc    = filledSweep > 180 ? 1 : 0;
  const fgEnd       = startAngle + filledSweep;
  const fgD = (value!=null && pct>0.005)
    ? `M ${arcX(bgStart)} ${arcY(bgStart)} A ${R} ${R} 0 ${largeArc} 1 ${arcX(fgEnd)} ${arcY(fgEnd)}`
    : null;

  /* Color logic */
  const isWarnHigh = value!=null && warnAt > 0 && val > warnAt;
  const isWarnLow  = warnMin!=null && value!=null && val < warnMin;
  const isWarn     = isWarnHigh || isWarnLow;
  const col        = isWarn ? colorWarn : colorNormal;

  /* Unique IDs */
  const uid = `g${label.replace(/\W/g,'')}_${Math.floor(Math.random()*99999)}`;

  /* Threshold tick mark on arc */
  const warnAngle  = startAngle + sweepAngle*(warnAt/max);
  const tickOR = R+9, tickIR = R-2;
  const warnTick = `<line x1="${arcX(warnAngle)+(tickOR-R)*Math.cos(toRad(warnAngle))-(tickIR-R)*Math.cos(toRad(warnAngle))}" y1="" x2="" y2=""/>`;
  // Simpler: dot marker
  const warnDotX = arcX(warnAngle), warnDotY = arcY(warnAngle);
  const warnMinAngle = warnMin!=null ? startAngle + sweepAngle*(warnMin/max) : null;
  const warnMinDotX  = warnMin!=null ? arcX(warnMinAngle) : 0;
  const warnMinDotY  = warnMin!=null ? arcY(warnMinAngle) : 0;

  const dispVal   = value!=null ? (Number.isInteger(val)?val.toFixed(0):val.toFixed(1)) : '—';
  const statusTxt = value==null ? '' : isWarn ? (isWarnHigh?'TINGGI':'RENDAH') : 'Normal';
  const statusCol = isWarn ? colorWarn : 'var(--success)';

  return `<svg viewBox="0 0 152 112" xmlns="http://www.w3.org/2000/svg" class="gauge-svg" style="overflow:visible;display:block;width:100%;height:auto;">
  <defs>
    <!-- Main fill gradient -->
    <linearGradient id="fg_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${col}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${col}" stop-opacity="1"/>
    </linearGradient>
    <!-- Track gradient -->
    <linearGradient id="bg_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="var(--border)" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="var(--border)" stop-opacity="0.3"/>
    </linearGradient>
    <!-- Glow filter -->
    <filter id="gw_${uid}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <!-- Inner shadow for depth -->
    <filter id="sh_${uid}">
      <feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="${col}" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Subtle background ring (full track) -->
  <path d="${bgD}" fill="none" stroke="url(#bg_${uid})" stroke-width="11" stroke-linecap="round"/>

  <!-- Filled value arc with glow -->
  ${fgD ? `<path d="${fgD}" fill="none" stroke="url(#fg_${uid})" stroke-width="11" stroke-linecap="round" filter="url(#gw_${uid})"/>` : ''}

  <!-- Threshold marker dot — max warn -->
  ${value!=null ? `<circle cx="${warnDotX}" cy="${warnDotY}" r="3.8" fill="${colorWarn}" opacity="0.72" filter="url(#sh_${uid})"/>` : ''}
  <!-- Threshold marker dot — min warn -->
  ${(value!=null && warnMin!=null) ? `<circle cx="${warnMinDotX}" cy="${warnMinDotY}" r="3.8" fill="${colorWarn}" opacity="0.72"/>` : ''}

  <!-- Center value display -->
  <!-- Large value -->
  <text x="${cx}" y="${cy-14}" text-anchor="middle"
    font-family="Plus Jakarta Sans,DM Sans,sans-serif"
    font-size="22" font-weight="800" letter-spacing="-0.5"
    fill="${isWarn ? colorWarn : 'var(--text-primary)'}">${escHtml(dispVal)}</text>
  <!-- Unit -->
  ${unit ? `<text x="${cx}" y="${cy+5}" text-anchor="middle"
    font-family="Plus Jakarta Sans,DM Sans,sans-serif"
    font-size="9.5" font-weight="600"
    fill="var(--text-tertiary)">${escHtml(unit)}</text>` : ''}
  <!-- Max scale hint -->
  <text x="${cx}" y="${unit?cy+18:cy+7}" text-anchor="middle"
    font-family="Plus Jakarta Sans,DM Sans,sans-serif"
    font-size="8" font-weight="500"
    fill="var(--text-tertiary)" opacity="0.7">/ ${escHtml(String(max))}</text>
  <!-- Status label -->
  ${value!=null ? `<text x="${cx}" y="${unit?cy+30:cy+20}" text-anchor="middle"
    font-family="Plus Jakarta Sans,DM Sans,sans-serif"
    font-size="8" font-weight="700"
    fill="${statusCol}">${isWarn?(isWarnHigh?'▲ TINGGI':'▼ RENDAH'):'✓ Normal'}</text>` : ''}
</svg>`;
}

function renderIPALChart(data, zoneId, param) {
  const canvas=$('ipal-chart'); if(!canvas)return;
  if(chartInstances['ipal']){ try{chartInstances['ipal'].destroy();}catch(e){} }
  const labels=data.labels||[];
  const zoneData=data.zones?.[zoneId]||{};
  const values=zoneData[param]||[];
  const unitMap={ph:'',suhu:'°C',svi30:'mL/g'};
  const unit=unitMap[param]||'';
  const threshMap={ph:IPAL_THRESHOLDS.ph.warnMin,suhu:IPAL_THRESHOLDS.suhu.warn,svi30:IPAL_THRESHOLDS.svi30.warn};
  const threshLabelMap={ph:`Batas Bawah (${IPAL_THRESHOLDS.ph.warnMin})`,suhu:`Batas (${IPAL_THRESHOLDS.suhu.warn}°C)`,svi30:`Batas (${IPAL_THRESHOLDS.svi30.warn} mL/g)`};
  const thresh=threshMap[param];
  const zone=IPAL_ZONES.find(z=>z.id===zoneId);
  const colorMap={ph:'#3B82F6',suhu:'#0EA5E9',svi30:'#6366F1'};
  const color=colorMap[param]||'#3B82F6';

  const datasets=[{
    label:`${zone?.name||zoneId} — ${param.toUpperCase()}${unit?` (${unit})`:''} `,
    data:values, borderColor:color,
    backgroundColor:`${color}12`,
    borderWidth:2, pointRadius:3, pointBackgroundColor:color,
    pointHoverRadius:5, fill:true, tension:0.4,
  }];
  if(thresh!=null){
    datasets.push({label:`Batas (${thresh}${unit})`,data:labels.map(()=>thresh),
      borderColor:'#F59E0B',borderWidth:1.5,borderDash:[6,4],
      pointRadius:0,fill:false,tension:0});
  }

  chartInstances['ipal']=new Chart(canvas,{
    type:'line',data:{labels,datasets},
    options:{responsive:true,maintainAspectRatio:false,
      interaction:{mode:'index',intersect:false},
      plugins:{legend:{position:'top',labels:{boxWidth:10,font:{size:11}}}},
      scales:{
        x:{grid:{display:false},ticks:{font:{size:10}}},
        y:{grid:{color:'rgba(148,163,184,0.09)'},ticks:{font:{size:10}}}
      }
    }
  });
}

/* ════════════════════════════════════════════════════════════════
   SUPERVISOR IPAL — History (separate section)
════════════════════════════════════════════════════════════════ */
async function loadSupervisorHistory(user) {
  const wrap=$('sup-history-wrap'); if(!wrap)return;
  wrap.innerHTML=`<div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div>`;
  try {
    let action = user.role==='supervisor-ipal' ? 'getIPALHistory' : 'getACHistory';
    let params = {action};
    if(user.role==='supervisor-ac') params.period=currentACPeriod;
    const res=await gasFetch(params);
    const data=res.data||[];
    if(!data.length){ wrap.innerHTML=emptyState('Belum ada data history','Data dari spreadsheet akan muncul di sini'); return; }

    if(user.role==='supervisor-ipal'){
      const rows=data.slice(0,100).map(d=>{
        const st=d.status==='Perlu Perhatian'?'<span class="history-badge badge-attention">Perhatian</span>':'<span class="history-badge badge-normal">Normal</span>';
        const fotoBtn=d.fotoSviUrl
          ?`<button class="foto-thumb-btn" onclick="showFotoModal('${escHtml(d.fotoSviUrl)}','Foto SVI30 — ${escHtml(d.namaTeknisi||'')} ${escHtml(d.timestamp||'')}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Lihat Foto
            </button>`
          :'<span style="color:var(--text-tertiary);font-size:0.7rem">—</span>';
        return `<tr>
          <td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td>
          <td>${escHtml(d.namaTeknisi||'')}</td>
          <td>${escHtml(d.nikTeknisi||'—')}</td>
          <td>${escHtml(String(d.inletDebit||'—'))}</td>
          <td>${escHtml(String(d.outletDebit||'—'))}</td>
          <td>${escHtml(String(d.eq2Ph||'—'))}</td>
          <td>${escHtml(String(d.eq2Suhu||'—'))}</td>
          <td>${escHtml(String(d.anarobPh||'—'))}</td>
          <td>${escHtml(String(d.anarobSuhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi1Ph||'—'))}</td>
          <td>${escHtml(String(d.aerasi1Suhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi1Svi30||'—'))}</td>
          <td>${escHtml(String(d.aerasi2Ph||'—'))}</td>
          <td>${escHtml(String(d.aerasi2Suhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi2Svi30||'—'))}</td>
          <td>${escHtml(String(d.aerasi4Ph||'—'))}</td>
          <td>${escHtml(String(d.aerasi4Suhu||'—'))}</td>
          <td>${escHtml(String(d.aerasi4Svi30||'—'))}</td>
          <td style="max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(d.keteranganTambahan||'')}">${escHtml(d.keteranganTambahan||'—')}</td>
          <td>${st}</td>
          <td>${fotoBtn}</td>
        </tr>`;
      }).join('');
      wrap.innerHTML=buildTable(['Waktu','Teknisi','NIK','Debit Inlet','Debit Outlet','pH Eq2','Suhu Eq2','pH Anrb','Suhu Anrb','pH Aer1','Suhu Aer1','SVI Aer1','pH Aer2','Suhu Aer2','SVI Aer2','pH Aer4','Suhu Aer4','SVI Aer4','Keterangan','Status','Foto SVI'],rows);
    } else {
      const rows=data.slice(0,100).map(d=>{
        const st=d.kambuh==='Ya'?'<span class="history-badge badge-attention">Kambuh</span>':'<span class="history-badge badge-normal">Berhasil</span>';
        const fotoRusakBtn=d.fotoRusakUrl
          ?`<button class="foto-thumb-btn" onclick="showFotoModal('${escHtml(d.fotoRusakUrl)}','Foto Kerusakan — ${escHtml(d.unitAC||'')}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Rusak
            </button>` : '';
        const fotoFixBtn=d.fotoFixUrl
          ?`<button class="foto-thumb-btn foto-thumb-btn-green" onclick="showFotoModal('${escHtml(d.fotoFixUrl)}','Foto Setelah Fix — ${escHtml(d.unitAC||'')}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Fix
            </button>` : '';
        const fotoCell=(fotoRusakBtn||fotoFixBtn)?`<div style="display:flex;gap:4px;flex-wrap:wrap">${fotoRusakBtn}${fotoFixBtn}</div>`:'<span style="color:var(--text-tertiary);font-size:0.7rem">—</span>';
        return `<tr>
          <td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td>
          <td>${escHtml(d.namaTeknisi||'')}</td>
          <td>${escHtml(d.nikTeknisi||'—')}</td>
          <td style="min-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px" title="${escHtml(d.unitAC||'')}">${escHtml(d.unitAC||'')}</td>
          <td>${escHtml(d.jenisGangguan||'')}</td>
          <td>${escHtml(d.waktuMulaiRusak||'—')}</td>
          <td>${escHtml(d.penyebabKerusakan||'—')}</td>
          <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(d.deskripsiRusak||'')}">${escHtml(d.deskripsiRusak||'—')}</td>
          <td>${escHtml(d.tindakan||'')}</td>
          <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(d.deskripsiPerbaikan||'')}">${escHtml(d.deskripsiPerbaikan||'—')}</td>
          <td>${st}</td>
          <td>${fotoCell}</td>
        </tr>`;
      }).join('');
      wrap.innerHTML=buildTable(['Waktu','Teknisi','NIK','Unit AC','Jenis Gangguan','Waktu Rusak','Penyebab','Deskripsi Kerusakan','Tindakan','Deskripsi Perbaikan','Status','Foto'],rows);
    }
  } catch(e){ wrap.innerHTML=`<div class="activity-empty"><p>Gagal memuat history</p><span>${e.message}</span></div>`; }
}

/* Load when entering history section */
function initHistorySection(user) {
  if(!$('sup-history-wrap')) return;
  const wrap=$('sup-history-wrap');
  if(wrap.innerHTML.includes('Memuat')) loadSupervisorHistory(user);
}

/* ════════════════════════════════════════════════════════════════
   SUPERVISOR AC DASHBOARD — New Analytics
════════════════════════════════════════════════════════════════ */
/* Store top-N selection per container */
let _acTopN = { 'ac-top-units': 5, 'ac-top-types': 5, 'ac-top-penyebab': 5, 'ac-top-actions': 5 };

function attachACDashFilters() {
  /* Main analytics period */
  qsa('[data-period]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      qsa('[data-period]').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      currentACPeriod=btn.dataset.period;
      loadACDashboard(currentACPeriod);
    });
  });

  /* Chart period toggle (separate) */
  qsa('[data-chart-period]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      qsa('[data-chart-period]').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      renderACCompletionChart(btn.dataset.chartPeriod);
    });
  });

  /* Top-N filter toggles — attach via event delegation */
  document.addEventListener('click', e=>{
    const btn = e.target.closest('.top-filter-btn');
    if(!btn) return;
    const group = btn.closest('[data-filter-group]');
    if(!group) return;
    const containerId = group.dataset.filterGroup;
    const n = parseInt(btn.dataset.top, 10);
    /* Update active state within this group */
    group.querySelectorAll('.top-filter-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    /* Store and re-render */
    _acTopN[containerId] = n;
    const stats = _acStatsCache[currentACPeriod] || {};
    const dataMap = {
      'ac-top-units':    stats.byUnit    || {},
      'ac-top-types':    stats.byType    || {},
      'ac-top-penyebab': stats.byPenyebab|| {},
      'ac-top-actions':  stats.byAction  || {},
    };
    if(dataMap[containerId] !== undefined) {
      renderACTopList(containerId, dataMap[containerId], n);
    }
  });
}

let _acStatsCache = {};

async function loadACDashboard(period) {
  try {
    const res=await gasFetch({action:'getACStats',period});
    const stats=res.data||{};
    _acStatsCache[period]=stats;
    renderACTopList('ac-top-units',    stats.byUnit||{},    _acTopN['ac-top-units']);
    renderACTopList('ac-top-types',    stats.byType||{},    _acTopN['ac-top-types']);
    renderACTopList('ac-top-penyebab', stats.byPenyebab||{},_acTopN['ac-top-penyebab']);
    renderACTopList('ac-top-actions',  stats.byAction||{},  _acTopN['ac-top-actions']);
    renderACCompletionChart(period);
  } catch(e){ console.error('AC Dashboard error:',e); }
}

function renderACTopList(containerId, dataObj, topN) {
  const el=$(containerId); if(!el)return;
  const n = topN || _acTopN[containerId] || 5;
  const entries=Object.entries(dataObj).sort((a,b)=>b[1]-a[1]).slice(0,n);
  const max=entries[0]?.[1]||1;
  if(!entries.length){ el.innerHTML=emptyState('Belum ada data',''); return; }
  el.innerHTML=entries.map(([name,count],i)=>`
    <div class="ac-top-item">
      <span class="ac-top-rank">#${i+1}</span>
      <div style="flex:1;min-width:0">
        <div class="ac-top-name" title="${escHtml(name)}">${escHtml(name)}</div>
        <div class="ac-top-bar"><div class="ac-top-fill" style="width:${Math.round(count/max*100)}%"></div></div>
      </div>
      <span class="ac-top-count">${count}×</span>
    </div>`).join('');
}

function renderACCompletionChart(period) {
  const canvas=$('ac-completion-chart'); if(!canvas)return;
  if(chartInstances['ac-completion']){ try{chartInstances['ac-completion'].destroy();}catch(e){} }

  /* Build timeline data */
  const stats=_acStatsCache[period]||{};
  const timeline=stats.timeline||buildDemoTimeline(period, stats.totalReports||20);
  const labels=timeline.map(t=>t.label);
  const counts=timeline.map(t=>t.count||0);

  chartInstances['ac-completion']=new Chart(canvas,{
    type:'line',
    data:{labels,datasets:[{
      label:`Kerusakan Diselesaikan (${period==='daily'?'Harian':period==='weekly'?'Mingguan':period==='monthly'?'Bulanan':'Tahunan'})`,
      data:counts,
      borderColor:'#10B981',
      backgroundColor:'rgba(16,185,129,0.07)',
      borderWidth:2.5,
      pointRadius:3,
      pointBackgroundColor:'#10B981',
      pointHoverRadius:6,
      fill:true,
      tension:0.4,
    }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      interaction:{mode:'index',intersect:false},
      plugins:{legend:{position:'top',labels:{boxWidth:10,font:{size:11}}}},
      scales:{
        x:{grid:{display:false},ticks:{font:{size:10},maxTicksLimit:16}},
        y:{grid:{color:'rgba(148,163,184,0.09)'},ticks:{font:{size:10}},beginAtZero:true,precision:0}
      }
    }
  });
}

/* ── Table builder ───────────────────────────────────────────── */
function buildTable(cols,rows) {
  return `<div class="history-table-wrap"><table class="history-table"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function emptyState(title,sub) {
  return `<div class="activity-empty"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><p>${escHtml(title)}</p><span>${escHtml(sub)}</span></div>`;
}

/* showSection — wraps core with lazy history load */
function showSection(sec) {
  _showSectionCore(sec);
  if(sec==='history' && currentUser) {
    setTimeout(()=>initHistorySection(currentUser),50);
  }
}

/* ════════════════════════════════════════════════════════════════
   FOTO MODAL — Popup preview foto dari history
════════════════════════════════════════════════════════════════ */
/* Convert Google Drive sharing URL to direct thumbnail/view URL */
function toDriveDirectUrl(url) {
  if (!url) return url;
  // Already a direct/export URL
  if (url.includes('export=view') || url.includes('uc?export')) return url;
  // Pattern: https://drive.google.com/file/d/FILE_ID/view
  const m = url.match(/\/file\/d\/([^/]+)/);
  if (m) return `https://drive.google.com/uc?export=view&id=${m[1]}`;
  // Pattern: https://drive.google.com/open?id=FILE_ID
  const m2 = url.match(/[?&]id=([^&]+)/);
  if (m2) return `https://drive.google.com/uc?export=view&id=${m2[1]}`;
  return url;
}
function showFotoModal(url, caption) {
  let modal = $('foto-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'foto-modal';
    modal.className = 'foto-modal-overlay';
    modal.innerHTML = `
      <div class="foto-modal-box">
        <div class="foto-modal-header">
          <span class="foto-modal-caption" id="foto-modal-caption"></span>
          <div style="display:flex;gap:8px;align-items:center">
            <a id="foto-modal-open" href="#" target="_blank" class="foto-modal-open-btn">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              Buka di Tab Baru
            </a>
            <button class="foto-modal-close" id="foto-modal-close" title="Tutup">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>
        <div class="foto-modal-img-wrap">
          <div class="foto-modal-loading" id="foto-modal-loading">
            <div class="spinner"></div><span>Memuat foto…</span>
          </div>
          <img id="foto-modal-img" src="" alt="Foto" style="display:none" />
        </div>
      </div>`;
    document.body.appendChild(modal);

    $('foto-modal-close').addEventListener('click', closeFotoModal);
    modal.addEventListener('click', e => { if(e.target===modal) closeFotoModal(); });
    document.addEventListener('keydown', e => { if(e.key==='Escape') closeFotoModal(); });

    $('foto-modal-img').addEventListener('load', () => {
      $('foto-modal-loading').style.display='none';
      $('foto-modal-img').style.display='block';
    });
    $('foto-modal-img').addEventListener('error', () => {
      $('foto-modal-loading').innerHTML='<span style="color:var(--error)">Gagal memuat foto. Klik "Buka di Tab Baru" untuk melihat langsung.</span>';
    });
  }
  const directUrl = toDriveDirectUrl(url);
  $('foto-modal-caption').textContent = caption || 'Foto';
  $('foto-modal-open').href = url; // keep original for "open in new tab"
  $('foto-modal-loading').style.display='flex';
  $('foto-modal-loading').innerHTML='<div class="spinner"></div><span>Memuat foto…</span>';
  $('foto-modal-img').style.display='none';
  $('foto-modal-img').src = directUrl;
  modal.classList.add('open');
  document.body.style.overflow='hidden';
}

function closeFotoModal() {
  const modal=$('foto-modal');
  if(modal){ modal.classList.remove('open'); document.body.style.overflow=''; }
}

/* ════════════════════════════════════════════════════════════════
   DOMContentLoaded — LOGIN
════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',()=>{
  initTheme();

  $('theme-toggle-login')?.addEventListener('click',()=>setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark'));

  const passEl=$('password'), toggleBtn=$('toggle-pass');
  toggleBtn?.addEventListener('click',()=>{
    const isP=passEl.type==='password';
    passEl.type=isP?'text':'password';
    $('eye-open').style.display=isP?'none':'block';
    $('eye-closed').style.display=isP?'block':'none';
  });

  $('nik')?.addEventListener('input',()=>{ $('nik-error').textContent=''; $('login-error').textContent=''; $('nik').classList.remove('has-error'); });
  passEl?.addEventListener('input',()=>{ $('pass-error').textContent=''; $('login-error').textContent=''; passEl.classList.remove('has-error'); });

  $('login-form')?.addEventListener('submit',async e=>{
    e.preventDefault();
    const nikEl=$('nik'), loginBtn=$('login-btn');
    const nik=nikEl.value.trim(), pass=passEl.value;
    let valid=true;
    if(!nik)  { $('nik-error').textContent='NIK tidak boleh kosong.'; nikEl.classList.add('has-error'); valid=false; }
    if(!pass) { $('pass-error').textContent='Password tidak boleh kosong.'; passEl.classList.add('has-error'); valid=false; }
    if(!valid) return;
    setButtonLoading(loginBtn,true);
    await delay(650);
    const user=USERS.find(u=>u.nik===nik&&u.password===pass);
    if(!user){
      setButtonLoading(loginBtn,false);
      $('login-error').textContent='NIK atau password salah.';
      nikEl.classList.add('has-error'); passEl.classList.add('has-error'); passEl.value='';
      return;
    }
    currentUser=user;
    setButtonLoading(loginBtn,false);
    buildAppShell(user);
  });

  $('notif-close')?.addEventListener('click',hideNotif);

  console.log('%cBuMi v4.1 — Building Maintenance Monitoring Integration','color:#3B82F6;font-weight:800;font-size:14px;');
  if(IS_DEMO){
    console.log('%c[DEMO MODE] Akun tersedia:','color:#10B981;font-size:12px;font-weight:700;');
    console.log('%c  Teknisi IPAL    : K001 / ipal123','color:#64748B;font-size:11px;');
    console.log('%c  Teknisi AC      : K002 / ac123','color:#64748B;font-size:11px;');
    console.log('%c  Supervisor IPAL : K003 / spvipal123','color:#64748B;font-size:11px;');
    console.log('%c  Supervisor AC   : K004 / spvac123','color:#64748B;font-size:11px;');
    console.log('%cGanti GAS_URL di script.js untuk produksi.','color:#F59E0B;font-size:11px;');
  }
});
