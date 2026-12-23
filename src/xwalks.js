// ---- xwalks.js ----
// Walkthrough videos: creating a VM in each cloud's console, from its defaults to the safe answer for a lab. Each
// field has its default, the safe answer and a check that explains what is wrong with a value; the video engine
// (xvideos.js) draws the screen and fills it in step by step.
function xWalk(d) {
  const clone = x => JSON.parse(JSON.stringify(x == null ? null : x));
  const def = {}, rec = {}; d.fields.forEach(x => { def[x.k] = clone(x.def); rec[x.k] = clone(x.rec); });
  const desc = (x, v) => {
    if (x.type === 'chk') return { type: 'chk', on: !!v, l: x.l || x.label };
    if (x.type === 'radio') return { type: 'radio', opts: x.opts.map(o => [o[1], String(v) === String(o[0])]) };
    if (x.type === 'sel') return { type: 'sel', text: (x.opts.find(o => String(o[0]) === String(v)) || ['', ''])[1] };
    return { type: 'text', text: v == null ? '' : String(v) };
  };
  const say = (x, v) => {
    const D = desc(x, v);
    if (D.type === 'chk') return (D.on ? 'Tick ' : 'Untick ') + D.l + '.';
    if (D.type === 'radio') { const o = D.opts.find(y => y[1]); return 'Choose ' + (o ? o[0] : 'the right option') + '.'; }
    if (D.type === 'sel') return 'Choose ' + D.text + '.';
    return D.text !== '' ? 'Type ' + D.text + '.' : 'Leave it empty.';
  };
  const issues = f => { const o = {}; d.fields.forEach(x => { const r = x.chk && x.chk(f); if (r) o[x.k] = { lvl: r[0], msg: r[1] }; }); return o; };
  return {
    id: d.id, scope: d.scope, area: d.area, level: d.level, dot: d.scope, title: d.title, desc: d.desc, brief: d.brief,
    portal: d.portal, verb: d.verb, done: d.done, ruleTitle: 'Lab checks', crumb: d.crumb, secs: d.secs, def, rec,
    endCap: 'Now do it for real with the guide: the same steps, ticked off as you go, with the commands to copy.',
    fields: (sec, f) => { const iss = issues(f); return d.fields.filter(x => x.sec === sec).map(x => Object.assign(desc(x, f[x.k]), { k: x.k, label: x.label, issue: iss[x.k] || null })); },
    steps: () => {
      const out = []; const f = clone(def);
      d.secs.forEach(([sec]) => d.fields.filter(x => x.sec === sec).forEach(x => {
        if (JSON.stringify(f[x.k]) === JSON.stringify(rec[x.k])) return;
        const iss = issues(f)[x.k]; const set = say(x, rec[x.k]);
        out.push({ k: x.k, sec, label: x.label, keys: [x.k], set: iss ? set : x.label + ': ' + set.replace(/^./, c => c.toLowerCase()), why: x.why || '', issue: iss ? iss.msg : '' });
        f[x.k] = clone(rec[x.k]);
      }));
      return out;
    },
    review: f => d.rule(f), created: f => d.created(f), tests: f => d.tests(f)
  };
}
const open22 = (ok, how) => ok ? { lvl: 'ok', title: 'Closed to the internet', lines: ['Port 22 does not answer from outside', how] } : { lvl: 'bad', title: 'Open to everyone', lines: ['Port 22 answers from anywhere', 'Bots start guessing within minutes'] };
const GUIDE_WALKS = [
  xWalk({ id: 'azure', scope: 'azure', area: 'build', level: 'Starter', title: 'Create a VM in the Azure portal', desc: 'The create wizard, tab by tab: region, size, SSH key, ports, disk and auto-shutdown.',
    brief: 'Create a small Linux VM to learn on. It must be cheap, closed to the internet, and impossible to forget about overnight. You are in London.',
    portal: { name: 'Microsoft Azure', url: 'portal.azure.com', short: 'Azure portal' }, verb: 'Create', done: 'Your deployment is complete', crumb: 'Virtual machines > Create > Azure virtual machine',
    secs: [['basics', 'Basics'], ['disks', 'Disks'], ['net', 'Networking'], ['mgmt', 'Management'], ['review', 'Review + create']],
    fields: [
      { k: 'rg', sec: 'basics', label: 'Resource group', type: 'text', def: '', rec: 'rg-vmlab', why: 'A folder for everything this lab creates: delete it and the lot goes.', chk: f => !f.rg ? ['bad', 'A resource group is required'] : null },
      { k: 'name', sec: 'basics', label: 'Virtual machine name', type: 'text', def: '', rec: 'vm-lab01', chk: f => !f.name ? ['bad', 'A name is required'] : null },
      { k: 'region', sec: 'basics', label: 'Region', type: 'sel', opts: [['eastus', '(US) East US'], ['uksouth', '(Europe) UK South']], def: 'eastus', rec: 'uksouth', why: 'UK South is London: nearest to you, and your data stays in the UK.', chk: f => f.region !== 'uksouth' ? ['warn', 'Pick the region nearest you'] : null },
      { k: 'image', sec: 'basics', label: 'Image', type: 'sel', opts: [['win', 'Windows Server 2022 Datacenter'], ['ubuntu', 'Ubuntu Server 22.04 LTS']], def: 'win', rec: 'ubuntu', why: 'Ubuntu runs happily on the smallest size, and there is no Windows licence on the bill.', chk: f => f.image === 'win' && f.size === 'b1s' ? ['warn', 'Windows Server struggles in 1 GiB of memory'] : null },
      { k: 'size', sec: 'basics', label: 'Size', type: 'sel', opts: [['d2s', 'Standard_D2s_v5: 2 vCPUs, 8 GiB'], ['b1s', 'Standard_B1s: 1 vCPU, 1 GiB']], def: 'd2s', rec: 'b1s', why: 'The smallest burstable size is plenty for a lab and costs a fraction of the default.', chk: f => f.size !== 'b1s' ? ['warn', 'Far bigger, and dearer, than a lab needs'] : null },
      { k: 'auth', sec: 'basics', label: 'Authentication type', type: 'radio', opts: [['pw', 'Password'], ['ssh', 'SSH public key']], def: 'pw', rec: 'ssh', why: 'Keys cannot be guessed by bots scanning the internet.', chk: f => f.auth !== 'ssh' ? ['warn', 'Passwords get guessed'] : null },
      { k: 'ports', sec: 'basics', label: 'Public inbound ports', type: 'radio', opts: [['ssh', 'Allow selected ports: SSH (22)'], ['none', 'None']], def: 'ssh', rec: 'none', why: 'Open nothing to the internet. Connect with Azure Bastion, or add a rule for your own IP address only.', chk: f => f.ports !== 'none' ? ['bad', 'SSH would be open to the whole internet'] : null },
      { k: 'disk', sec: 'disks', label: 'OS disk type', type: 'sel', opts: [['premium', 'Premium SSD'], ['standard', 'Standard SSD']], def: 'premium', rec: 'standard', why: 'Standard SSD is fast enough for a lab and costs less.', chk: f => f.disk !== 'standard' ? ['warn', 'Premium SSD costs more than a lab needs'] : null },
      { k: 'clean', sec: 'net', label: 'Clean up', type: 'chk', l: 'Delete public IP and NIC when VM is deleted', def: false, rec: true, why: 'Nothing is left behind, still charging, when you delete the VM.', chk: f => !f.clean ? ['warn', 'The public IP would stay, and keep billing'] : null },
      { k: 'shut', sec: 'mgmt', label: 'Auto-shutdown', type: 'chk', l: 'Enable auto-shutdown at 19:00, London time', def: false, rec: true, why: 'It shuts down every evening, even when you forget.', chk: f => !f.shut ? ['warn', 'It runs, and bills, all night if you forget'] : null }],
    rule: f => [['Region near you', f.region === 'uksouth'], ['Smallest size', f.size === 'b1s'], ['SSH key, not a password', f.auth === 'ssh'], ['Nothing open to the internet', f.ports === 'none'], ['Standard SSD', f.disk === 'standard'], ['Shuts down by itself', !!f.shut], ['Nothing left behind', !!f.clean]],
    created: f => ['Deployment in progress: ' + (f.name || 'vm-lab01') + ' in ' + (f.rg || 'rg-vmlab'), 'Created the virtual network, network interface, public IP and disk', 'Your deployment is complete'],
    tests: f => [{ label: 'Scan port 22 from the internet', res: open22(f.ports === 'none', 'Connect with Azure Bastion instead') },
      { label: 'Forget about it overnight', res: f.shut ? { lvl: 'ok', title: 'Shut down at 19:00', lines: ['Compute stops billing overnight', 'Only the disk is charged'] } : { lvl: 'warn', title: 'Ran all night', lines: ['Billed for every hour', 'Set auto-shutdown, or deallocate it'] } }] }),

  xWalk({ id: 'gcp', scope: 'gcp', area: 'build', level: 'Starter', title: 'Create a VM instance in the Google Cloud console', desc: 'Region, machine type, disk, SSH through IAP, Secure Boot and labels.',
    brief: 'Create a small Debian VM to learn on. It must be cheap, reachable only through Google\'s Identity-Aware Proxy, and easy to find on the bill. You are in London.',
    portal: { name: 'Google Cloud', url: 'console.cloud.google.com', short: 'Google Cloud console' }, verb: 'Create', done: 'VM instance created', crumb: 'Compute Engine > VM instances > Create instance',
    secs: [['machine', 'Machine configuration'], ['os', 'OS and storage'], ['net', 'Networking'], ['sec', 'Security'], ['review', 'Create']],
    fields: [
      { k: 'name', sec: 'machine', label: 'Name', type: 'text', def: 'instance-1', rec: 'vm-lab01' },
      { k: 'region', sec: 'machine', label: 'Region', type: 'sel', opts: [['us-central1', 'us-central1 (Iowa)'], ['europe-west2', 'europe-west2 (London)']], def: 'us-central1', rec: 'europe-west2', why: 'europe-west2 is London: nearest to you, with your data in the UK.', chk: f => f.region !== 'europe-west2' ? ['warn', 'Pick the region nearest you'] : null },
      { k: 'type', sec: 'machine', label: 'Machine type', type: 'sel', opts: [['e2-medium', 'e2-medium: 2 vCPUs, 4 GB'], ['e2-micro', 'e2-micro: 2 shared vCPUs, 1 GB']], def: 'e2-medium', rec: 'e2-micro', why: 'The smallest type is plenty for a lab, at a fraction of the price.', chk: f => f.type !== 'e2-micro' ? ['warn', 'Bigger, and dearer, than a lab needs'] : null },
      { k: 'disk', sec: 'os', label: 'Boot disk type', type: 'sel', opts: [['balanced', 'Balanced persistent disk'], ['standard', 'Standard persistent disk']], def: 'balanced', rec: 'standard', why: 'Standard is the cheapest disk, and fine for a lab.', chk: f => f.disk !== 'standard' ? ['warn', 'Costs more than a lab needs'] : null },
      { k: 'ssh', sec: 'net', label: 'SSH firewall rule', type: 'radio', opts: [['any', 'default-allow-ssh: from 0.0.0.0/0'], ['iap', 'From the IAP range only: 35.235.240.0/20']], def: 'any', rec: 'iap', why: 'Identity-Aware Proxy lets you SSH in from the console or gcloud with no SSH open to the internet. 35.235.240.0/20 is the range it connects from.', chk: f => f.ssh !== 'iap' ? ['bad', 'The default network lets the whole internet reach SSH'] : null },
      { k: 'boot', sec: 'sec', label: 'Shielded VM', type: 'chk', l: 'Turn on Secure Boot', def: false, rec: true, why: 'It checks the boot software is signed, at no extra cost.', chk: f => !f.boot ? ['warn', 'Secure Boot is off'] : null },
      { k: 'labels', sec: 'sec', label: 'Labels', type: 'chk', l: 'env: lab, owner: you', def: false, rec: true, why: 'Labels make the bill readable and the clean-up easy.', chk: f => !f.labels ? ['warn', 'Hard to find on the bill later'] : null }],
    rule: f => [['Region near you', f.region === 'europe-west2'], ['Smallest machine type', f.type === 'e2-micro'], ['Cheapest disk', f.disk === 'standard'], ['SSH only through IAP', f.ssh === 'iap'], ['Secure Boot on', !!f.boot], ['Labelled', !!f.labels]],
    created: f => ['Creating VM instance ' + (f.name || 'vm-lab01') + ' in europe-west2-a', 'Firewall rule allow-ssh-from-iap: TCP 22 from 35.235.240.0/20', 'VM instance created'],
    tests: f => [{ label: 'Scan port 22 from the internet', res: open22(f.ssh === 'iap', 'Only the IAP range can reach it') },
      { label: 'Connect through IAP', res: f.ssh === 'iap' ? { lvl: 'ok', title: 'Connected', lines: ['gcloud compute ssh vm-lab01 --zone=europe-west2-a --tunnel-through-iap', 'Signed in with your Google account'] } : { lvl: 'warn', title: 'Connected, but exposed', lines: ['It works, and so does every bot on the internet', 'Limit SSH to the IAP range'] } }] }),

  xWalk({ id: 'aws', scope: 'aws', area: 'build', level: 'Starter', title: 'Launch an EC2 instance in the AWS console', desc: 'Region, key pair, the security group, an encrypted disk and Session Manager.',
    brief: 'Launch a small Amazon Linux instance to learn on. SSH only from your own address, the disk encrypted, and a way in that needs no open port at all. You are in London.',
    portal: { name: 'AWS Management Console', url: 'console.aws.amazon.com', short: 'AWS console' }, verb: 'Launch instance', done: 'Success: instance launched', crumb: 'EC2 > Instances > Launch an instance',
    secs: [['name', 'Name and region'], ['key', 'Key pair'], ['net', 'Network settings'], ['adv', 'Storage and advanced details'], ['review', 'Summary']],
    fields: [
      { k: 'region', sec: 'name', label: 'Region (top right)', type: 'sel', opts: [['us-east-1', 'US East (N. Virginia)'], ['eu-west-2', 'Europe (London)']], def: 'us-east-1', rec: 'eu-west-2', why: 'eu-west-2 is London. Instances only show in the region they live in, so remember which you used.', chk: f => f.region !== 'eu-west-2' ? ['warn', 'Pick the region nearest you'] : null },
      { k: 'name', sec: 'name', label: 'Name', type: 'text', def: '', rec: 'vm-lab01', chk: f => !f.name ? ['warn', 'Unnamed instances are hard to find later'] : null },
      { k: 'key', sec: 'key', label: 'Key pair (login)', type: 'sel', opts: [['none', 'Proceed without a key pair (not recommended)'], ['vmlab', 'vmlab-key']], def: 'none', rec: 'vmlab', why: 'The key pair is how you sign in with SSH. Download the .pem once and keep it safe.', chk: f => f.key !== 'vmlab' ? ['bad', 'No way to sign in with SSH'] : null },
      { k: 'sg', sec: 'net', label: 'Allow SSH traffic from', type: 'radio', opts: [['any', 'Anywhere: 0.0.0.0/0'], ['me', 'My IP']], def: 'any', rec: 'me', why: 'Only your own address can reach port 22.', chk: f => f.sg !== 'me' ? ['bad', 'SSH open to the whole internet'] : null },
      { k: 'enc', sec: 'adv', label: 'Storage', type: 'chk', l: 'Encrypt the EBS volume', def: false, rec: true, why: 'Encryption at rest costs nothing extra.', chk: f => !f.enc ? ['warn', 'The disk is not encrypted'] : null },
      { k: 'role', sec: 'adv', label: 'IAM instance profile', type: 'sel', opts: [['none', 'None'], ['ssm', 'vmlab-ssm (AmazonSSMManagedInstanceCore)']], def: 'none', rec: 'ssm', why: 'Session Manager lets you connect from the console with no SSH port open at all.', chk: f => f.role !== 'ssm' ? ['warn', 'No Session Manager: SSH is the only way in'] : null }],
    rule: f => [['Region near you', f.region === 'eu-west-2'], ['Named', !!f.name], ['Key pair to sign in', f.key === 'vmlab'], ['SSH from your IP only', f.sg === 'me'], ['Disk encrypted', !!f.enc], ['Session Manager ready', f.role === 'ssm']],
    created: f => ['Launching ' + (f.name || 'vm-lab01') + ' in eu-west-2', 'Security group launch-wizard-1: SSH from your IP only', 'Success: instance launched'],
    tests: f => [{ label: 'Scan port 22 from the internet', res: open22(f.sg === 'me', 'Only your own address can reach it') },
      { label: 'Connect with Session Manager', res: f.role === 'ssm' ? { lvl: 'ok', title: 'Connected', lines: ['aws ssm start-session --target <instance-id>', 'No inbound port needed'] } : { lvl: 'warn', title: 'Not available', lines: ['The instance has no role for Session Manager', 'Attach AmazonSSMManagedInstanceCore'] } }] })
];
