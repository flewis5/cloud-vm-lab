// ---- app.js ----
// The Cloud VM Lab page: the step-by-step guide, plus the troubleshooting lab, videos and handbook shared by the
// 8/24 Elite labs (xvideos.js, xhandbook.js, xtrouble.js). This file gives those add-ons the few helpers they use:
// a state object S saved in this browser, VIEWS and ACT for the tabs and buttons, render(), go() and icon().
const LSK = 'vmlab-x';
const TABS = [['guide', 'Guide'], ['trouble', 'Troubleshooting'], ['videos', 'Videos'], ['handbook', 'Handbook']];
let S = (() => { let o = null; try { o = JSON.parse(localStorage.getItem(LSK)); } catch (e) { } if (!o || typeof o !== 'object') o = {}; if (!TABS.some(t => t[0] === o.tab)) o.tab = 'guide'; if (!o.done || typeof o.done !== 'object') o.done = {}; return o; })();
const VIEWS = {}, ACT = {}, after = [], ON_CHANGE = [], ON_INPUT = [], ON_KEY = [];
function save() { try { localStorage.setItem(LSK, JSON.stringify(S)); } catch (e) { } }
const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICONS = {
  start: 'M4 11l8-7 8 7v9H4z M10 20v-6h4v6',
  basics: 'M12 3l9 4.5-9 4.5-9-4.5z M3 12l9 4.5 9-4.5 M3 16.5l9 4.5 9-4.5',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  plan: 'M9 4h6 M9 4a2 2 0 0 0-2 2v0h10v0a2 2 0 0 0-2-2 M7 6H5v15h14V6h-2 M9 11h6 M9 15h4',
  portal: 'M3 4h18v14H3z M3 8h18 M7 12h4 M7 15h7 M15 12h2',
  script: 'M3 5h18v14H3z M7 10l3 2-3 2 M12 15h5',
  costs: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M15 8.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.3 0 3 6 1.7 6 4.6 0 1.4-1.3 2.4-3 2.4-1.4 0-2.6-.6-3.2-1.6 M12 5.5V7 M12 17v1.5',
  missions: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  academy: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 21V5 M8 7h7',
  interview: 'M4 4h16v12H8l-4 4z M8 9h8 M8 12h5',
  web: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9 M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9',
  dev: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
  biz: 'M4 8h16v12H4z M9 8V5h6v3 M4 13h16 M11 13v2h2v-2',
  desk: 'M3 4h18v12H3z M8 20h8 M12 16v4',
  design: 'M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2s-1-1.6-1-2.6 1-1.4 2-1.4h2a4 4 0 0 0 4-4C21 6.7 17 3 12 3z M7.5 11h.01 M10 7h.01 M15 7.5h.01',
  airun: 'M4 5h16v11H9l-5 4z M9 10.5h.01 M12.5 10.5h.01 M16 10.5h.01',
  aitrain: 'M7 7h10v10H7z M10 10h4v4h-4z M9 3v4 M15 3v4 M9 17v4 M15 17v4 M3 9h4 M3 15h4 M17 9h4 M17 15h4',
  laptop: 'M5 6h14v9H5z M3 18h18',
  user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  cloud: 'M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.3 9.3 4.4 4.4 0 0 0 7 18z',
  shield: 'M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z',
  server: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01 M12 7h4 M12 17h4',
  disk: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6',
  lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4',
  copy: 'M8 8h12v12H8z M4 16V4h12',
  check: 'M5 12l5 5 9-10'
};
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k] || ''}"/></svg>`;
// The add-ons' words for places follow the guide: London regions.
const CTRY = () => ({ key: 'uk', label: 'United Kingdom' });
const LOC = { rg: 'uks', tz: 'London time', azRegion: 'uksouth', azName: 'UK South', gcpRegion: 'europe-west2', gcpZone: 'europe-west2-b', awsRegion: 'eu-west-2', awsIp: '18.130.' };
function loc(s) {
  if (s == null || String(s).indexOf('{') < 0) return s;
  return String(s).replace(/\{(\w+)(?::(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?))?\}/g, (all, k, uk) => (k === 'm' && uk ? '£' + uk : LOC[k] != null ? LOC[k] : all));
}
let toastT = null;
function toast(text) { const t = document.getElementById('toast'); if (!t) return; t.textContent = text; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied'); return; } catch (e) { }
  try { const a = document.createElement('textarea'); a.value = text; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'Copied' : 'Select the text and copy it yourself'); } catch (e) { toast('Select the text and copy it yourself'); }
}

// ---------- the tabs ----------
function grabFocus() { const a = document.activeElement; return a && a.id && a !== document.body ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null; }
function putFocus(f) { if (!f) return; const el = document.getElementById(f.id); if (!el || el === document.activeElement) return; try { el.focus({ preventScroll: true }); if (f.s != null && el.setSelectionRange && /text|search/.test(el.type || 'text')) el.setSelectionRange(f.s, f.e); } catch (e) { } }
function render() {
  const f = grabFocus();
  document.querySelectorAll('#topnav [data-t]').forEach(b => { const on = b.dataset.t === S.tab; b.setAttribute('aria-selected', String(on)); b.classList.toggle('on', on); });
  const g = document.getElementById('guide'), xv = document.getElementById('xview');
  if (S.tab === 'guide' || !VIEWS[S.tab]) { g.hidden = false; xv.hidden = true; xv.innerHTML = ''; }
  else { g.hidden = true; xv.hidden = false; xv.innerHTML = VIEWS[S.tab](); }
  while (after.length) { try { after.shift()(); } catch (e) { console.error(e); } }
  putFocus(f); save();
}
function go(tab) {
  if (!TABS.some(t => t[0] === tab)) tab = 'guide';
  const moved = tab !== S.tab; S.tab = tab; save();
  try { if (location.hash.slice(1) !== tab) history.replaceState(null, '', '#' + tab); } catch (e) { }
  render(); if (moved) window.scrollTo({ top: 0 });
}
ACT.tab = el => go(el.dataset.t);
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; const fn = ACT[el.dataset.a]; if (fn) { e.preventDefault(); fn(el, e); } });
document.addEventListener('change', e => { ON_CHANGE.some(f => f(e.target, e)); });
document.addEventListener('input', e => { ON_INPUT.some(f => f(e.target, e)); });
document.addEventListener('keydown', e => { ON_KEY.some(f => f(e)); });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== S.tab) go(h); });

// ---------- the guide ----------
const DATA = {
azure:{name:"Azure",colour:"#3b8beb",steps:[
{t:"Sign in and pick a subscription",d:"Go to portal.azure.com. Everything you create is billed to a subscription, so check you are in the right one (top right, Directory + subscription).",cli:"az login\naz account show --output table"},
{t:"Set a budget alert",d:"Search for Cost Management, then Budgets. Create a small monthly budget (say £10) with an email alert at 80%.",cli:null},
{t:"Create a resource group",d:"A resource group is a folder for everything this lab creates. Deleting it later removes the lot in one go.",cli:"az group create --name rg-vmlab --location uksouth"},
{t:"Create the VM",d:"Virtual machines, then Create. Pick Ubuntu Server or Windows Server, size B1s (cheap), and an admin username. For Linux use an SSH key, not a password.",cli:"az vm create \\\n  --resource-group rg-vmlab \\\n  --name vm-lab01 \\\n  --image Ubuntu2204 \\\n  --size Standard_B1s \\\n  --admin-username azureuser \\\n  --generate-ssh-keys"},
{t:"Lock down the network",d:"On the Networking tab, only allow SSH (22) or RDP (3389) from your own IP address, never from Any. Better still, use Azure Bastion and expose no ports at all.",cli:"az vm open-port --resource-group rg-vmlab --name vm-lab01 --port 22"},
{t:"Connect to it",d:"Copy the public IP from the VM overview page and connect. Windows VMs use the Connect button to download an RDP file.",cli:"ssh azureuser@<public-ip>"},
{t:"Stop it when not in use",d:"Use Stop in the portal so it shows Stopped (deallocated). Shutting down from inside the OS alone keeps billing the compute.",cli:"az vm deallocate --resource-group rg-vmlab --name vm-lab01"},
{t:"Clean up",d:"Delete the resource group. This removes the VM, disk, network and public IP together.",cli:"az group delete --name rg-vmlab --yes --no-wait"}]},
gcp:{name:"Google Cloud",colour:"#34a853",steps:[
{t:"Sign in and create a project",d:"Go to console.cloud.google.com and create a new project for this lab. Projects keep billing and permissions separate.",cli:"gcloud auth login\ngcloud projects create vmlab-<unique-id>\ngcloud config set project vmlab-<unique-id>"},
{t:"Link billing and set a budget",d:"Billing, then Budgets and alerts. Set a small budget with alerts at 50%, 90% and 100%.",cli:null},
{t:"Enable the Compute Engine API",d:"New projects have Compute Engine switched off. Enable it once (this takes a minute).",cli:"gcloud services enable compute.googleapis.com"},
{t:"Create the VM",d:"Compute Engine, VM instances, Create instance. Pick region europe-west2 (London), machine type e2-micro, and a Debian or Ubuntu boot disk.",cli:"gcloud compute instances create vm-lab01 \\\n  --zone=europe-west2-a \\\n  --machine-type=e2-micro \\\n  --image-family=debian-12 \\\n  --image-project=debian-cloud"},
{t:"Check the firewall",d:"The default network allows SSH from anywhere. Tighten it to your IP, or use Identity-Aware Proxy so no public SSH is needed.",cli:"gcloud compute firewall-rules list"},
{t:"Connect to it",d:"Click SSH next to the instance to open a browser terminal, or use gcloud, which handles the keys for you.",cli:"gcloud compute ssh vm-lab01 --zone=europe-west2-a"},
{t:"Stop it when not in use",d:"A stopped instance does not charge for CPU and memory, but the disk still costs a little.",cli:"gcloud compute instances stop vm-lab01 --zone=europe-west2-a"},
{t:"Clean up",d:"Delete the instance, or shut down the whole project to remove everything at once.",cli:"gcloud compute instances delete vm-lab01 --zone=europe-west2-a --quiet"}]},
aws:{name:"AWS",colour:"#ff9900",steps:[
{t:"Sign in safely",d:"Sign in at console.aws.amazon.com. Do not work as the root user day to day: create an IAM Identity Center or IAM user with MFA.",cli:"aws configure sso\naws sts get-caller-identity"},
{t:"Set a budget",d:"Billing and Cost Management, then Budgets. Create a zero-spend or small monthly budget with email alerts.",cli:null},
{t:"Pick your region",d:"Top right of the console. Use eu-west-2 (London) for the UK or us-east-1 for the US. Resources only show in the region they live in.",cli:"aws configure set region eu-west-2"},
{t:"Create a key pair",d:"EC2, Key pairs, Create. Download the .pem file once and keep it safe: AWS will not show it again.",cli:"aws ec2 create-key-pair --key-name vmlab-key \\\n  --query KeyMaterial --output text > vmlab-key.pem\nchmod 400 vmlab-key.pem"},
{t:"Launch the instance",d:"EC2, Launch instance. Choose Amazon Linux or Ubuntu, type t3.micro (or t2.micro on the free tier), your key pair, and a security group allowing SSH from My IP only.",cli:"aws ec2 run-instances \\\n  --image-id <ami-id> \\\n  --instance-type t3.micro \\\n  --key-name vmlab-key \\\n  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=vm-lab01}]'"},
{t:"Connect to it",d:"Use EC2 Instance Connect from the console, Session Manager, or SSH with your key.",cli:"ssh -i vmlab-key.pem ec2-user@<public-ip>"},
{t:"Stop it when not in use",d:"Instance state, Stop. EBS storage and any Elastic IP not attached to a running instance still cost money.",cli:"aws ec2 stop-instances --instance-ids <instance-id>"},
{t:"Clean up",d:"Terminate the instance, then check Volumes, Elastic IPs and Security groups for anything left behind.",cli:"aws ec2 terminate-instances --instance-ids <instance-id>"}]}
};
const CARDS=[
["Region vs zone?","A region is a geographic area (e.g. UK South). Zones are separate data centres inside it. Spread VMs across zones to survive one failing."],
["Why use SSH keys over passwords?","Keys cannot be guessed by bots scanning the internet. Passwords on open SSH ports get attacked within minutes."],
["Stopped vs deallocated?","In Azure, stopping from inside the OS keeps the hardware reserved and billed. Deallocate releases it."],
["What is a public IP for?","It lets the internet reach the VM. No public IP plus a bastion or proxy is the safer default."],
["Why tag resources?","Tags like owner, env and cost-centre make bills readable and clean-up easy."],
["What is an image?","A template disk with an OS already installed, e.g. Ubuntu 22.04 or Windows Server 2022."]
];
const QUIZ=[
{q:"You finished for the day. What stops the compute charges on an Azure VM?",o:["Shut down from inside Windows","Stop (deallocate) in the portal","Close the RDP window"],a:1},
{q:"Which inbound rule is safest for SSH on a lab VM?",o:["Port 22 from Any","Port 22 from My IP","All ports from Any"],a:1},
{q:"What is the quickest way to remove everything from the Azure lab?",o:["Delete the VM only","Delete the resource group","Stop the VM"],a:1},
{q:"In AWS you cannot see your instance. Most likely reason?",o:["You are looking in a different region","It was deleted automatically","The key pair expired"],a:0}
];
let cur = 'azure';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const done = store.get('vmlab-progress');
function renderGuide() {
  const c = DATA[cur]; document.documentElement.style.setProperty('--acc', c.colour);
  document.querySelectorAll('#guide .tab').forEach(x => x.setAttribute('aria-selected', String(x.dataset.c === cur)));
  document.getElementById('pname').textContent = c.name;
  document.getElementById('stepsTitle').textContent = 'Steps: ' + c.name;
  document.getElementById('steps').innerHTML = c.steps.map((s, i) => {
    const id = cur + i, chk = done[id] ? 'checked' : '';
    return `<div class="card step ${chk ? 'done' : ''}"><input type="checkbox" data-id="${id}" ${chk} aria-label="Mark step ${i + 1} done"><div style="flex:1;min-width:0"><h3>${i + 1}. ${s.t}</h3><p class="mute" style="margin:0">${s.d}</p>${s.cli ? `<details><summary>Show the command</summary><pre><button class="copy">Copy</button><code>${esc(s.cli)}</code></pre></details>` : ''}</div></div>`;
  }).join('');
  guideProgress();
}
function guideProgress() { const n = DATA[cur].steps.length, d = DATA[cur].steps.filter((_, i) => done[cur + i]).length; document.getElementById('ptext').textContent = d + ' of ' + n + ' steps'; document.getElementById('bar').style.width = (d / n * 100) + '%'; }
function pickCloud(c) { if (DATA[c]) { cur = c; renderGuide(); } }
document.querySelectorAll('#guide .tab').forEach(b => { b.onclick = () => pickCloud(b.dataset.c); });
document.getElementById('steps').addEventListener('change', e => { if (e.target.dataset.id) { done[e.target.dataset.id] = e.target.checked; store.set('vmlab-progress', done); e.target.closest('.step').classList.toggle('done', e.target.checked); guideProgress(); } });
document.getElementById('steps').addEventListener('click', e => { if (e.target.classList.contains('copy')) { const b = e.target; copyText(b.nextElementSibling.textContent); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1200); } });
document.getElementById('cards').innerHTML = CARDS.map(c => `<div class="card flip" tabindex="0"><div class="q"><strong>${c[0]}</strong></div><div class="a">${c[1]}</div></div>`).join('');
document.querySelectorAll('#guide .flip').forEach(f => { f.onclick = () => f.classList.toggle('open'); f.onkeydown = e => { if (e.key === 'Enter') f.classList.toggle('open'); }; });
document.getElementById('quiz').innerHTML = QUIZ.map((q, i) => `<div class="card quiz"><h3>${i + 1}. ${q.q}</h3>${q.o.map((o, j) => `<button data-q="${i}" data-o="${j}">${o}</button>`).join('')}</div>`).join('');
document.getElementById('quiz').addEventListener('click', e => { const b = e.target; if (b.dataset.q === undefined) return; const q = QUIZ[b.dataset.q]; b.parentElement.querySelectorAll('button').forEach((x, j) => { x.classList.remove('right', 'wrong'); if (j === q.a) x.classList.add('right'); }); if (+b.dataset.o !== q.a) b.classList.add('wrong'); });
