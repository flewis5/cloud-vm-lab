// ---- xlab.js ----
// How the guide plugs into the shared add-ons: XV lists the videos, XH the handbooks and XT the troubleshooting lab,
// each for Azure, Google Cloud and AWS. The explainers, handbooks and cases are the Cloud VM Lab's own.
const VM_AREAS = { basics: 'VM basics', build: 'The create wizard', size: 'Sizes, GPUs and quotas', net: 'Networking and access', disk: 'Disks and backups', cost: 'Costs and billing', ops: 'Policy and operations' };
const VM_CLOUDS = [['azure', 'Azure'], ['gcp', 'Google Cloud'], ['aws', 'AWS']];
const vmName = p => ({ azure: 'Azure', gcp: 'Google Cloud', aws: 'AWS' })[p] || p;
const xPick = (k, def) => (S.xs && S.xs[k]) || def;
const xSet = (k, v) => { (S.xs || (S.xs = {}))[k] = v; save(); };
const GUIDE_CASES = VM_CASES.map(c => Object.assign({}, c, { mods: [] }));

// ---------- videos ----------
const XV = {
  areas: VM_AREAS,
  scopes: [['all', 'All clouds']].concat(VM_CLOUDS),
  scopeLabel: 'Cloud',
  scope: () => xPick('vid', 'all'),
  setScope: k => xSet('vid', k),
  explainers: () => VM_EXPLAINERS,
  walks: () => GUIDE_WALKS,
  tickets: () => [],
  walkText: n => n === 1 ? 'a walkthrough of the create wizard' : 'a walkthrough of the create wizard in each cloud\'s console',
  fixText: () => 'fix-it videos for the troubleshooting cases',
  explainEnd: () => 'Next, open the guide and follow the steps for your cloud, ticking each one off as you go.',
  modLabel: () => 'Open the guide',
  tryWalk: p => { go('guide'); pickCloud(p); },
  openTicket: () => go('trouble'),
  openModule: () => go('guide')
};

// ---------- handbook ----------
const XH = {
  checked: '23 December 2026',
  scopes: VM_CLOUDS, scopeLabel: 'Cloud',
  scope: () => xPick('hb', 'azure'),
  setScope: k => xSet('hb', k),
  secs: c => VM_HB[c] || VM_HB.azure,
  title: c => vmName(c) + ' VM handbook',
  sub: c => 'The reference to keep open while you build and run ' + vmName(c) + ' VMs: consoles, commands, sizes, ports, disks, what you pay for, error messages, limits and playbooks.',
  docTitle: c => 'Cloud VM Lab: the ' + vmName(c) + ' VM handbook',
  file: c => ({ azure: 'azure-vm-handbook.md', gcp: 'google-cloud-vm-handbook.md', aws: 'aws-vm-handbook.md' })[c],
  placeholder: 'Search: an error code, a command, a port, a size, a term...',
  related: q => {
    const c = XH.scope(); const parts = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); const hit = txt => { const t = String(loc(txt)).toLowerCase(); return parts.every(p => t.includes(p)); };
    return [{ h: 'Troubleshooting cases', items: GUIDE_CASES.filter(x => x.track === c && hit([x.title, x.ticket, x.brief, x.why, x.learn].join(' '))).map(x => ({ small: vmName(x.track) + ', ' + x.level, title: x.title, text: x.ticket, a: 'trOpen', data: { c: x.id }, btn: 'Open the case' })) }];
  }
};

// ---------- troubleshooting lab ----------
const XT = {
  scopes: VM_CLOUDS, scopeLabel: 'Cloud',
  scope: () => xPick('trb', 'azure'),
  setScope: k => xSet('trb', k),
  name: c => vmName(c),
  areaName: k => VM_AREAS[k] || k,
  levels: ['Starter', 'Intermediate', 'Advanced'],
  intro: c => 'Work real ' + vmName(c) + ' VM faults the way you would on shift: read the logs, the VM\'s settings, the network rules and who has access, find the evidence, name the cause and fix it. Nothing connects to a real cloud.',
  env: VM_TRB_ENV, logs: VM_TRB_LOGS, fill: VM_TRB_FILL, def: VM_TRB_DEF, where: VM_TRB_WHERE,
  cases: GUIDE_CASES,
  module: () => null,
  openModule: () => go('guide'),
  vidArea: x => x.prov,
  cliTitle: 'On the command line'
};
