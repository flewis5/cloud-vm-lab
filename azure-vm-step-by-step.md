# Deploy a Virtual Machine in Azure: Step by Step

A hands-on walkthrough for deploying a VM in Microsoft Azure, the way you would do it at work. Each stage shows the **Azure portal** route (clicking) and the **Azure CLI** route (commands), so you learn both.

**Time:** about 30 minutes
**Cost:** pennies if you follow the clean-up step
**You need:** an Azure account (a free account works) and, for the CLI route, the Azure CLI installed or Cloud Shell (the `>_` icon at the top of the portal)

---

## Step 1: Sign in and check your subscription

Everything you build is billed to a **subscription**, so make sure you're in the right one before you create anything.

**Portal**
1. Go to [portal.azure.com](https://portal.azure.com) and sign in.
2. Click the **settings cog** (top right), then **Directories + subscriptions**, and check the right directory is selected.
3. Search for **Subscriptions** and note the one you'll use.

**CLI**
```bash
az login
az account list --output table
az account set --subscription "<subscription name or ID>"
```

> **Why it matters:** at work you may have dev, test and production subscriptions. Building in the wrong one is a common, costly mistake.

---

## Step 2: Set a budget alert

Do this before you build anything.

**Portal**
1. Search for **Cost Management + Billing**, then open **Budgets**.
2. Click **+ Add**, name it `vmlab-budget`, set the amount (say £10 a month).
3. Add an alert at **80%** of actual spend, with your email address.
4. Click **Create**.

---

## Step 3: Create a resource group

A **resource group** is a folder that holds everything related to one workload. When you're done, deleting the group deletes everything inside it.

**Portal**
1. Search for **Resource groups**, then click **+ Create**.
2. Name: `rg-vmlab-uks`
3. Region: **UK South** (or **East US** if you're in the US).
4. **Tags** tab: add `owner = <your name>` and `env = lab`.
5. Click **Review + create**, then **Create**.

**CLI**
```bash
az group create \
  --name rg-vmlab-uks \
  --location uksouth \
  --tags owner=<your-name> env=lab
```

> **Naming tip:** a pattern like `type-workload-region` (for example `rg-vmlab-uks`, `vm-web01-uks`) makes resources easy to find later. This follows Microsoft's Cloud Adoption Framework naming guidance.

---

## Step 4: Create the virtual network

Azure can create a network for you during VM setup, but building it yourself teaches you how it fits together.

**Portal**
1. Search for **Virtual networks**, then **+ Create**.
2. Resource group: `rg-vmlab-uks`. Name: `vnet-vmlab-uks`. Region: UK South.
3. **IP addresses** tab: keep `10.0.0.0/16`, and set the default subnet to `snet-vms` with `10.0.1.0/24`.
4. **Review + create**, then **Create**.

**CLI**
```bash
az network vnet create \
  --resource-group rg-vmlab-uks \
  --name vnet-vmlab-uks \
  --address-prefix 10.0.0.0/16 \
  --subnet-name snet-vms \
  --subnet-prefix 10.0.1.0/24
```

> **In plain English:** the VNet is your private network in Azure. The subnet is a slice of it where your VMs sit. `/24` gives you about 250 usable addresses.

---

## Step 5: Create the VM

**Portal**
1. Search for **Virtual machines**, then **+ Create**, then **Azure virtual machine**.
2. **Basics** tab:
   - Resource group: `rg-vmlab-uks`
   - Virtual machine name: `vm-lab01-uks`
   - Region: UK South
   - Availability options: **No infrastructure redundancy required** (fine for a lab)
   - Security type: **Trusted launch**
   - Image: **Ubuntu Server 22.04 LTS** or **Windows Server 2022 Datacenter**
   - Size: click **See all sizes** and pick **B1s** (Linux) or **B2s** (Windows needs more memory)
   - Authentication: **SSH public key** for Linux, or a strong username and password for Windows
   - Public inbound ports: **None** (we'll open access safely in Step 6)
3. **Disks** tab: OS disk type **Standard SSD** (cheaper than Premium, fine for a lab).
4. **Networking** tab:
   - Virtual network: `vnet-vmlab-uks`, subnet: `snet-vms`
   - Public IP: leave the new one if you'll connect directly, or set to **None** if you'll use Bastion
   - NIC network security group: **Basic**
   - Tick **Delete public IP and NIC when VM is deleted**
5. **Management** tab: turn on **Auto-shutdown**, set a time (say 19:00) and your time zone. This is your safety net against forgotten VMs.
6. **Tags** tab: `owner` and `env = lab`.
7. Click **Review + create**, check the price shown, then **Create**. For Linux with a new SSH key, download the private key when asked: you won't get another chance.

**CLI (Linux)**
```bash
az vm create \
  --resource-group rg-vmlab-uks \
  --name vm-lab01-uks \
  --image Ubuntu2204 \
  --size Standard_B1s \
  --vnet-name vnet-vmlab-uks \
  --subnet snet-vms \
  --admin-username azureuser \
  --generate-ssh-keys \
  --public-ip-sku Standard \
  --nsg-rule NONE \
  --tags owner=<your-name> env=lab

az vm auto-shutdown \
  --resource-group rg-vmlab-uks \
  --name vm-lab01-uks \
  --time 1900
```
(`--time` is in UTC.)

**CLI (Windows)**
```bash
az vm create \
  --resource-group rg-vmlab-uks \
  --name vm-lab02-uks \
  --image Win2022Datacenter \
  --size Standard_B2s \
  --vnet-name vnet-vmlab-uks \
  --subnet snet-vms \
  --admin-username labadmin \
  --admin-password '<a strong password>' \
  --nsg-rule NONE
```

---

## Step 6: Allow access, safely

Your VM currently accepts no inbound connections. Open only what you need, only from your own IP address.

Find your public IP by searching "what is my IP" in a browser.

**Portal**
1. Open the VM, then **Networking** (or **Network settings**).
2. Click **Create port rule**, then **Inbound port rule**.
3. Source: **IP Addresses**, and enter your public IP.
4. Destination port: **22** (SSH for Linux) or **3389** (RDP for Windows).
5. Protocol: TCP. Action: Allow. Name: `Allow-SSH-MyIP`. Click **Add**.

**CLI**
```bash
az network nsg rule create \
  --resource-group rg-vmlab-uks \
  --nsg-name vm-lab01-uksNSG \
  --name Allow-SSH-MyIP \
  --priority 1000 \
  --source-address-prefixes <your-public-ip>/32 \
  --destination-port-ranges 22 \
  --access Allow \
  --protocol Tcp
```
(Check the NSG name with `az network nsg list -g rg-vmlab-uks -o table`.)

> **Never** open 22 or 3389 to "Any". Bots scan the whole internet for these ports and will start guessing passwords within minutes. In production, use **Azure Bastion** or **Just-in-time VM access** (Defender for Cloud) instead of open ports.

---

## Step 7: Connect to the VM

**Portal**
1. Open the VM and click **Connect**.
2. Linux: copy the SSH command shown. Windows: download the **RDP file** and open it.

**CLI / terminal (Linux)**
```bash
az vm show -d -g rg-vmlab-uks -n vm-lab01-uks --query publicIps -o tsv
ssh -i ~/.ssh/id_rsa azureuser@<public-ip>
```

Once in, try a few commands to prove it works:
```bash
hostname
uname -a
sudo apt update && sudo apt upgrade -y
```

For Windows, sign in over RDP with the username and password you set, then open **Server Manager**.

---

## Step 8: Check it's healthy

Worth knowing for day-to-day support:

- **Overview** page: status (Running), public and private IP, size.
- **Boot diagnostics**: a screenshot of the VM's console. Very useful when you can't connect.
- **Monitoring** tab: CPU, network and disk graphs.
- **Run command** (under Operations): run a script on the VM without connecting, handy when RDP or SSH is broken.
- **Reset password** (under Help): for when someone's locked out.

```bash
az vm get-instance-view -g rg-vmlab-uks -n vm-lab01-uks \
  --query "instanceView.statuses[].displayStatus" -o tsv
```

---

## Step 9: Stop it properly

**Portal:** open the VM and click **Stop**. The status should say **Stopped (deallocated)**.

**CLI**
```bash
az vm deallocate --resource-group rg-vmlab-uks --name vm-lab01-uks
```

> **Common gotcha:** shutting down from inside Windows or Linux leaves the VM **Stopped** but still allocated, so you **keep paying for compute**. Always stop it from Azure so it shows *deallocated*. The disk still costs a small amount while stopped.

Start it again with **Start** or `az vm start -g rg-vmlab-uks -n vm-lab01-uks`.

---

## Step 10: Clean up

Delete the whole resource group. This removes the VM, disk, network card, public IP, NSG and VNet in one go.

**Portal**
1. Open **Resource groups**, then `rg-vmlab-uks`.
2. Click **Delete resource group**, type the name to confirm, and click **Delete**.

**CLI**
```bash
az group delete --name rg-vmlab-uks --yes --no-wait
```

Check a few minutes later that it's gone:
```bash
az group list -o table
```

---

## What you've learnt

- Subscriptions, resource groups, tags and naming conventions
- Virtual networks, subnets and network security groups
- Picking an image, a size and a disk type
- Locking down remote access
- Connecting, checking health and troubleshooting tools
- Stopping properly to control cost, and cleaning up

## Next steps

- Deploy the same VM with **Azure Bastion** and no public IP
- Put two VMs behind a **load balancer** across availability zones
- Write the deployment as code with **Bicep** or an **ARM template**
- Join a Windows VM to **Entra ID** and manage it with **Intune**

Back to the [interactive Cloud VM Lab](index.html).
