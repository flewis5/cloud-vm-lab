# Deploy a Virtual Machine in AWS: Step by Step

A hands-on walkthrough for deploying an EC2 instance (AWS's name for a VM), the way you would do it at work. Each stage shows the **AWS console** route (clicking) and the **AWS CLI** route (commands).

**Time:** about 30 minutes
**Cost:** free tier eligible, or pennies if you follow the clean-up step
**You need:** an AWS account and, for the CLI route, the AWS CLI v2 installed or **CloudShell** (the `>_` icon at the top of the console)

---

## Step 1: Sign in safely

Your **root user** (the email you signed up with) has unlimited power. Don't use it day to day.

**Console**
1. Sign in at [console.aws.amazon.com](https://console.aws.amazon.com) as root, once.
2. Turn on **MFA** for root: click your account name (top right), **Security credentials**, **Assign MFA device**.
3. Search for **IAM Identity Center**, enable it, and create a user for yourself with the **AdministratorAccess** permission set (for a personal lab account).
4. Sign out and sign back in using the Identity Center portal link.

**CLI**
```bash
aws configure sso
aws sts get-caller-identity
```

> **Why it matters:** compromised root credentials are one of the most common causes of huge, unexpected AWS bills.

---

## Step 2: Set a budget

**Console**
1. Search for **Billing and Cost Management**, then **Budgets**, then **Create budget**.
2. Choose the **Zero spend budget** template (alerts you the moment you spend anything) or **Monthly cost budget** with a small amount.
3. Add your email address and click **Create budget**.

---

## Step 3: Pick your region

Everything in EC2 lives in a **region**. If you can't find something later, you're probably looking in the wrong one.

**Console:** use the region selector at the top right. Choose **Europe (London) eu-west-2** in the UK, or **US East (N. Virginia) us-east-1** in the US.

**CLI**
```bash
aws configure set region eu-west-2
```

---

## Step 4: Understand the network (VPC)

Every region comes with a **default VPC**: a private network with a public subnet in each availability zone. It's fine for a lab, so we'll use it.

**Console:** search for **VPC**, then **Your VPCs**. You'll see one marked **Default VPC: Yes**.

**CLI**
```bash
aws ec2 describe-vpcs --filters Name=isDefault,Values=true \
  --query "Vpcs[0].VpcId" --output text
```

> **In plain English:** the VPC is your private network in AWS. Subnets are slices of it, each in one availability zone (a separate data centre). For production you'd build your own VPC with private subnets.

---

## Step 5: Create a key pair (Linux)

A key pair is how you log in to a Linux instance over SSH instead of a password.

**Console**
1. Search for **EC2**, then **Key pairs** (under Network & Security), then **Create key pair**.
2. Name: `vmlab-key`. Type: **ED25519**. Format: **.pem** (Mac/Linux/Windows 10+ OpenSSH) or **.ppk** (PuTTY).
3. Click **Create**. The file downloads once: **AWS won't show it again**, so keep it safe.

**CLI**
```bash
aws ec2 create-key-pair --key-name vmlab-key --key-type ed25519 \
  --query KeyMaterial --output text > vmlab-key.pem
chmod 400 vmlab-key.pem
```

---

## Step 6: Create a security group

A **security group** is a firewall attached to your instance. By default it blocks everything inbound.

Find your public IP by searching "what is my IP" in a browser.

**Console**
1. EC2, **Security Groups**, **Create security group**.
2. Name: `sg-vmlab`. VPC: the default VPC.
3. **Inbound rules**, **Add rule**: Type **SSH** (Linux) or **RDP** (Windows), Source **My IP**.
4. Leave outbound as **All traffic**. Click **Create security group**.

**CLI**
```bash
VPC_ID=$(aws ec2 describe-vpcs --filters Name=isDefault,Values=true --query "Vpcs[0].VpcId" --output text)

SG_ID=$(aws ec2 create-security-group --group-name sg-vmlab \
  --description "VM lab SSH from my IP" --vpc-id $VPC_ID \
  --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $SG_ID \
  --protocol tcp --port 22 --cidr <your-public-ip>/32
```

> **Never** allow SSH or RDP from `0.0.0.0/0` (anywhere). In production, use **Systems Manager Session Manager**, which needs no open ports at all.

---

## Step 7: Launch the instance

**Console**
1. EC2, **Instances**, **Launch instances**.
2. Name: `vm-lab01`. Add tags `owner = <your name>` and `env = lab` via **Add additional tags**.
3. **Application and OS Images (AMI):** **Amazon Linux 2023** or **Ubuntu Server 24.04 LTS** (look for "Free tier eligible"). For Windows, **Microsoft Windows Server 2022 Base**.
4. **Instance type:** **t3.micro** (or **t2.micro**, whichever shows free tier eligible in your region).
5. **Key pair:** `vmlab-key`.
6. **Network settings:** click **Edit**, keep the default VPC, **Auto-assign public IP: Enable**, choose **Select existing security group**, and pick `sg-vmlab`.
7. **Configure storage:** 8 GiB **gp3** for Linux (30 GiB for Windows).
8. Check the **Summary** panel on the right, then **Launch instance**.

**CLI**
```bash
AMI_ID=$(aws ssm get-parameter \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --query Parameter.Value --output text)

aws ec2 run-instances \
  --image-id $AMI_ID \
  --instance-type t3.micro \
  --key-name vmlab-key \
  --security-group-ids $SG_ID \
  --associate-public-ip-address \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=vm-lab01},{Key=env,Value=lab}]' \
  --query "Instances[0].InstanceId" --output text
```

> **Tip:** looking up the AMI through Systems Manager Parameter Store always gives you the latest image, so you never hard-code an old AMI ID.

---

## Step 8: Connect to the instance

Wait until **Instance state** shows **Running** and **Status check** shows **2/2 checks passed**.

**Console:** select the instance, click **Connect**, then:
- **EC2 Instance Connect** to open a terminal in your browser (Amazon Linux and Ubuntu), or
- **SSH client** to copy the SSH command, or
- **RDP client** for Windows: click **Get password**, upload your key file to decrypt the Administrator password, then download the RDP file.

**Terminal**
```bash
aws ec2 describe-instances --filters Name=tag:Name,Values=vm-lab01 \
  --query "Reservations[0].Instances[0].PublicIpAddress" --output text

ssh -i vmlab-key.pem ec2-user@<public-ip>     # Amazon Linux
ssh -i vmlab-key.pem ubuntu@<public-ip>       # Ubuntu
```

Once in:
```bash
hostname
sudo dnf update -y      # Amazon Linux (use apt on Ubuntu)
```

---

## Step 9: Check it's healthy

Useful for day-to-day support:

- **Status checks** tab: *system* checks (AWS hardware) and *instance* checks (your OS).
- **Monitoring** tab: CPU, network and disk graphs from CloudWatch.
- **Actions, Monitor and troubleshoot, Get system log**: the boot log, great when SSH won't connect.
- **Actions, Monitor and troubleshoot, Get instance screenshot**: see the console, useful for Windows.

```bash
aws ec2 describe-instance-status --instance-ids <instance-id> --output table
```

---

## Step 10: Stop it, then clean up

**Stop** (pause, keeps the disk):
```bash
aws ec2 stop-instances --instance-ids <instance-id>
```
> A stopped instance doesn't charge for compute, but its **EBS volume** still costs a small amount, and so does any **public IPv4 address** that stays allocated.

**Terminate** (delete for good):

Console: select the instance, **Instance state**, **Terminate (delete) instance**.

```bash
aws ec2 terminate-instances --instance-ids <instance-id>
```

Then tidy up what terminating leaves behind:
```bash
aws ec2 delete-security-group --group-id $SG_ID
aws ec2 delete-key-pair --key-name vmlab-key
```
In the console, also check **Volumes**, **Elastic IPs** and **Snapshots** for anything left over. AWS has no resource group "delete everything" button like Azure, so tags help you find what's yours.

---

## What you've learnt

- Root user safety, IAM Identity Center and MFA
- Regions, VPCs, subnets and availability zones
- Key pairs and security groups
- AMIs, instance types and EBS storage
- Connecting, status checks and troubleshooting tools
- Stopping versus terminating, and cleaning up

## Next steps

- Connect with **Session Manager** and remove the SSH rule entirely
- Build your own VPC with public and private subnets
- Put instances in an **Auto Scaling group** behind a **load balancer**
- Write the deployment as code with **CloudFormation** or **Terraform**

Back to the [interactive Cloud VM Lab](index.html).
