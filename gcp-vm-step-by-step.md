# Deploy a Virtual Machine in Google Cloud: Step by Step

A hands-on walkthrough for deploying a Compute Engine VM, the way you would do it at work. Each stage shows the **Google Cloud console** route (clicking) and the **gcloud CLI** route (commands).

**Time:** about 30 minutes
**Cost:** free tier eligible (e2-micro in selected US regions), or pennies if you follow the clean-up step
**You need:** a Google account with billing set up and, for the CLI route, the Google Cloud CLI installed or **Cloud Shell** (the `>_` icon at the top of the console)

---

## Step 1: Sign in and create a project

In Google Cloud, everything lives in a **project**. A project has its own billing, permissions and APIs, so a new one keeps your lab separate.

**Console**
1. Go to [console.cloud.google.com](https://console.cloud.google.com).
2. Click the **project picker** (top left), then **New project**.
3. Name: `vmlab`. Note the **Project ID** shown underneath (it must be globally unique, e.g. `vmlab-482913`).
4. Click **Create**, then select the new project.

**CLI**
```bash
gcloud auth login
gcloud projects create vmlab-<unique-number> --name="vmlab"
gcloud config set project vmlab-<unique-number>
```

---

## Step 2: Link billing and set a budget

**Console**
1. Search for **Billing**. If the project isn't linked to a billing account, click **Link a billing account**.
2. Open **Budgets & alerts**, then **Create budget**.
3. Scope it to the `vmlab` project, set an amount (say £10), and keep the alerts at **50%, 90% and 100%**.
4. Click **Finish**.

**CLI**
```bash
gcloud billing accounts list
gcloud billing projects link vmlab-<unique-number> --billing-account=<ACCOUNT_ID>
```

> **Good to know:** budgets send alerts, they don't stop spending. The clean-up step is what actually keeps the cost at zero.

---

## Step 3: Enable the Compute Engine API

New projects have most services switched off. You switch on what you need.

**Console:** search for **Compute Engine** and click **Enable**. It takes a minute or two.

**CLI**
```bash
gcloud services enable compute.googleapis.com
```

---

## Step 4: Pick a region and zone

A **region** is a geographic area; a **zone** is a separate data centre inside it.

- UK: **europe-west2** (London), zone **europe-west2-a**
- US free tier: **us-central1**, **us-east1** or **us-west1**

**CLI**
```bash
gcloud config set compute/region europe-west2
gcloud config set compute/zone europe-west2-a
```

---

## Step 5: Understand the network (VPC)

Your project comes with a **default** VPC network with a subnet in every region, plus some firewall rules already in place.

**Console:** search for **VPC networks**. Then open **Firewall** and look at the default rules: `default-allow-ssh` and `default-allow-rdp` allow access **from anywhere** (`0.0.0.0/0`).

**CLI**
```bash
gcloud compute firewall-rules list
```

> **In plain English:** unlike Azure and AWS, a Google Cloud VPC is **global**: one network spans every region, with a subnet per region. Firewall rules belong to the network and are applied to VMs using **network tags**.

---

## Step 6: Lock down the firewall

The default SSH and RDP rules are too open. Replace them with a rule that only allows your own IP address, applied by tag.

Find your public IP by searching "what is my IP" in a browser.

**Console**
1. **VPC network**, **Firewall**. Select `default-allow-ssh` and `default-allow-rdp`, then **Delete**.
2. Click **Create firewall rule**:
   - Name: `allow-ssh-myip`
   - Network: `default`, Direction: **Ingress**, Action: **Allow**
   - Targets: **Specified target tags**, tag: `vmlab`
   - Source IPv4 ranges: `<your-public-ip>/32`
   - Protocols and ports: **TCP 22** (add **3389** for Windows)
3. Click **Create**.

**CLI**
```bash
gcloud compute firewall-rules delete default-allow-ssh default-allow-rdp --quiet

gcloud compute firewall-rules create allow-ssh-myip \
  --network=default \
  --direction=INGRESS \
  --action=ALLOW \
  --rules=tcp:22 \
  --source-ranges=<your-public-ip>/32 \
  --target-tags=vmlab
```

> **Better still:** use **Identity-Aware Proxy (IAP)** for SSH. Allow source range `35.235.240.0/20` on port 22 instead of your IP, and the VM doesn't need a public IP at all.

---

## Step 7: Create the VM

**Console**
1. **Compute Engine**, **VM instances**, **Create instance**.
2. **Machine configuration:**
   - Name: `vm-lab01`
   - Region / zone: `europe-west2` / `europe-west2-a`
   - Series **E2**, machine type **e2-micro** (Linux) or **e2-medium** (Windows needs more memory)
3. **OS and storage:** click **Change**. Choose **Debian 12** or **Ubuntu 22.04 LTS**, disk type **Standard persistent disk** or **Balanced**, 10 GB. For Windows, pick **Windows Server 2022 Datacenter** with 50 GB.
4. **Networking:** under **Network tags** add `vmlab`. Keep the default network and an **ephemeral** external IP.
5. **Security:** keep **Shielded VM** options (Secure Boot, vTPM) switched on.
6. **Observability / Advanced:** add labels `owner = <your name>` and `env = lab`.
7. Check the monthly estimate on the right, then click **Create**.

**CLI (Linux)**
```bash
gcloud compute instances create vm-lab01 \
  --zone=europe-west2-a \
  --machine-type=e2-micro \
  --image-family=debian-12 \
  --image-project=debian-cloud \
  --boot-disk-size=10GB \
  --tags=vmlab \
  --labels=owner=<your-name>,env=lab \
  --shielded-secure-boot
```

**CLI (Windows)**
```bash
gcloud compute instances create vm-lab02 \
  --zone=europe-west2-a \
  --machine-type=e2-medium \
  --image-family=windows-2022 \
  --image-project=windows-cloud \
  --boot-disk-size=50GB \
  --tags=vmlab
```

> **Image families** always point to the latest image, so you never pick an outdated one.

---

## Step 8: Connect to the VM

**Console**
- Linux: click **SSH** next to the instance. A browser terminal opens and Google manages the keys for you.
- Windows: click the arrow next to **RDP**, choose **Set Windows password**, copy it, then download the RDP file.

**CLI**
```bash
gcloud compute ssh vm-lab01 --zone=europe-west2-a

# Windows password
gcloud compute reset-windows-password vm-lab02 --zone=europe-west2-a --user=labadmin
```

`gcloud compute ssh` creates and uploads an SSH key for you the first time.

Once in:
```bash
hostname
sudo apt update && sudo apt upgrade -y
```

---

## Step 9: Check it's healthy

Useful for day-to-day support:

- **VM instance details**: status, internal and external IP, machine type.
- **Observability** tab: CPU, network and disk graphs.
- **Logs, Serial port 1 (console)**: the boot log, great when SSH won't connect.
- **Edit, Enable connecting to serial ports**: a last-resort console when networking is broken.

```bash
gcloud compute instances describe vm-lab01 --zone=europe-west2-a \
  --format="value(status)"

gcloud compute instances get-serial-port-output vm-lab01 --zone=europe-west2-a
```

---

## Step 10: Stop it, then clean up

**Stop** (pause, keeps the disk):
```bash
gcloud compute instances stop vm-lab01 --zone=europe-west2-a
```
> A stopped (TERMINATED) VM doesn't charge for CPU and memory, but its **persistent disk** and any **static IP** still cost a little.

**Delete the VM**

Console: tick the instance, then **Delete**.

```bash
gcloud compute instances delete vm-lab01 --zone=europe-west2-a --quiet
gcloud compute firewall-rules delete allow-ssh-myip --quiet
```

**Or remove everything at once** by shutting down the project:

Console: **IAM & Admin**, **Settings**, **Shut down**.

```bash
gcloud projects delete vmlab-<unique-number>
```
The project is held for 30 days in case you change your mind, then deleted for good.

---

## What you've learnt

- Projects, billing accounts, budgets and APIs
- Regions, zones and global VPC networks
- Firewall rules applied with network tags
- Machine types, image families and persistent disks
- Connecting, serial console and troubleshooting tools
- Stopping versus deleting, and shutting down a project

## Next steps

- Connect through **IAP** with no external IP on the VM
- Create an **instance template** and a **managed instance group**
- Put VMs behind a **load balancer**
- Write the deployment as code with **Terraform**

Back to the [interactive Cloud VM Lab](index.html).
