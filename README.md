# Cloud VM Lab

An interactive, beginner-friendly guide to deploying your first virtual machine on **Microsoft Azure**, **Google Cloud** and **AWS**.

**Live:** [flewis5.github.io/cloud-vm-lab](https://flewis5.github.io/cloud-vm-lab/)

It is written for people moving into infrastructure or cloud roles who don't get much hands-on time: service desk, 2nd/3rd line, or anyone curious. Every step has a plain-English explanation and the matching CLI command you would actually use day to day.

## What's inside

- Step-by-step checklists for Azure, Google Cloud and AWS, with progress saved in your browser
- Copyable CLI commands (`az`, `gcloud`, `aws`) for every step
- A side-by-side table of what each provider calls the same thing
- Flashcards and a short quiz to check you've understood it
- Cost and security habits built in: budgets, locked-down ports, and clean-up
- **Troubleshooting:** eighteen real faults, six for each cloud. Read the logs, the VM's settings, the network rules and who has access, pin the evidence, name the cause, then choose the fixes and watch the VM prove them
- **Videos** that play in the page, with chapters, captions, a transcript and an optional voice-over: eight explainers, a walkthrough of the create wizard in each cloud's console, and a fix-it video for every troubleshooting case
- **Handbook** for each cloud: consoles, commands, sizes, ports, disks, what you pay for, error messages, limits and playbooks, all searchable, to copy or download

## Full step-by-step guides

Want more detail? Each guide has 10 steps covering both the console and the CLI, from setup and networking to secure access, troubleshooting and clean-up.

- [Deploy a VM in Azure: Step by Step](azure-vm-step-by-step.md)
- [Deploy a VM in AWS: Step by Step](aws-vm-step-by-step.md)
- [Deploy a VM in Google Cloud: Step by Step](gcp-vm-step-by-step.md)

## How to use it

Open `index.html` in any browser. No install needed.

Or use it online at [flewis5.github.io/cloud-vm-lab](https://flewis5.github.io/cloud-vm-lab/).

## Change it

Edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`. The guide's steps, flashcards and quiz are in `src/app.js`. The troubleshooting cases, videos and handbooks come from the [Cloud VM Lab](https://github.com/flewis5/multicloud-vm-lab), and the video, handbook and troubleshooting engines are shared by the 8/24 Elite labs.

## Keep costs at zero

Use the smallest size or free tier, set a budget alert before you build anything, and delete everything at the end of each session.

## Author

Built by [Francis Lewis](https://github.com/flewis5), Modern Workplace engineer, to make IT simple and hands-on for everyone.
