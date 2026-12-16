# AGENTS.md

Instructions for AI agents and humans running infrastructure for DigiBit Market.

Repository: `https://github.com/HosseinHeydarpour/digibit-devops` (private).

## Scope

- This folder, `D:\digibit-market\website\DevOps`, is the only place for infrastructure,
  deployment, server configuration, backups and runbooks. Operational files are not
  created anywhere else in the project.
- Read `server.md` before touching the server. Every server change is recorded in
  `server.md` in the same task.
- Secrets live only in `access.env` and `keys/` (both gitignored), or in a secret store
  once one exists. Never commit, echo or paste them into code, logs, tickets or chat.
- Skipped or deferred work does not stay in chat. Record it with the debt board CLI
  (`owner devops`) at
  `D:\digibit-market\website\tasks and arc\company\memory\technical-debt\debt.mjs`; `server.md`
  keeps server state, not the debt list.

## The rules

**must** = no exceptions · **should** = default, deviation needs a written reason in the
task report.

1. Automate anything done twice. Scripts **must** be idempotent: running them again
   leaves the same state.
2. Test on a non-production target before running on production.
3. Every change **must** be reversible. If it is not, write the rollback plan and get
   approval before touching anything.
4. One-way doors start with the smallest blast radius: one user, then 1%, then everyone.
5. No hand edits on production. If one happens, codify it immediately; production must
   match this folder.
6. Least privilege: one service account per app, only the ports and files it needs.
   Root is for administration, never for running the app.
7. Secure by default: default-deny firewall, TLS required, SSH key-only, credentials
   rotate on a schedule.
8. No port is opened without a service behind it and a firewall rule that allows only
   what is needed.
9. Destructive or high-risk actions (data deletion, production restart, DNS change)
   need a backup or explicit approval first.
10. No service ships without logs, a health signal and an alert.
11. Never retry blindly and never silence an alert to hide a symptom. Find the cause or
    report it.
12. Every significant decision gets a short ADR in `docs/adr/`: problem, options,
    decision, consequences.

## Environments and promotion

| Env | Purpose | Data |
|---|---|---|
| dev | local development | fake data |
| staging | release rehearsal, production-like | anonymised copy |
| prod | real users | real data |

- Build once and promote the same artefact. Production never rebuilds.
- Tag every artefact with the source commit and date (`<sha>-<yyyymmdd>`). `latest` is
  banned.
- Database migrations are forward-only. Back up before every migration.

## Deployment standard

Before:
- [ ] Tests green
- [ ] Database backup taken and its restore verified
- [ ] Previous version identified (rollback point)
- [ ] Health endpoint exists

During:
- [ ] Zero downtime: new version starts, health confirmed, traffic switched
- [ ] Errors watched for the first 10 minutes

After:
- [ ] Smoke test against the real domain
- [ ] Version recorded in the changelog
- [ ] Team notified

Rollback budget: 5 minutes. A release that cannot be rolled back does not ship.

## Server access

- Run commands through `scripts/remote.py` or key-based SSH. Passwords do not go into
  shell history, temp files, screenshots or tickets.
- Share credentials only as a password-protected archive, with the password sent through
  a different channel than the file.
- One SSH key per person. A shared key is a finding, not a shortcut.
- UFW and fail2ban stay enabled. Disabling either needs a recorded reason and a time
  limit.

## Security

- Security patches within 72 hours of release; kernel patches within 7 days with a
  planned restart.
- Review a dependency before adding it: maintained, licensed, size, open CVEs.
- Rate-limit public authentication endpoints.
- Sensitive data is encrypted in transit (TLS) and at rest (disk, backups).
- Logs never contain passwords, tokens or raw personal data.
- Review ports, users, keys and panel access once a year and after any staff change.

## Observability

- Three signals per service: structured logs, metrics (error rate, latency,
  saturation) and alerts.
- SLOs are numbers, not adjectives: 99.5% monthly availability, p95 API latency under
  300 ms. Alert on error-budget burn.
- Every alert points to a runbook. An alert with no action is deleted.
- A user-facing status page exists for incidents.

## Backup and recovery

- Daily backups of the database and user files, 7-day retention. Targets: RPO 24 hours,
  RTO 4 hours.
- Backups live on a machine separate from the server.
- An untested backup is not a backup. Restore monthly and record the result and duration.
- Take an extra snapshot before high-risk changes.

## Incidents

- Severity: S1 whole service down, S2 a major feature degraded, S3 minor.
- First minutes: confirm from the user's side, announce, freeze deployments, roll back
  if the fix is under 5 minutes.
- Within 48 hours: blameless postmortem with a timeline, root cause, and actions with an
  owner and a due date.
- The same incident twice means the first fix was only a symptom.

## Change, review, documentation

- Every change lands with a commit message that explains *why*.
- Work follows the same branch-per-task flow as the app repositories.
- `main` accepts direct pushes. Force pushes and branch deletion are blocked; a pull
  request is optional.
- An infrastructure change to production needs a second pair of eyes. While the team is
  one person, staging plus a recorded result is the review.
- Runbooks in `docs/runbooks/`: how to start, how to read logs, how to roll back.
- Documentation ships in the same change. Stale docs are debt.
- No production deploys during campaign peaks or holiday weekends.

## Cost and capacity

- Every paid resource has a budget alert; spend is reviewed monthly.
- Scale on measurement: name the bottleneck (CPU, RAM, IO, network) before adding
  resources.
- Security and backup costs are not cut to save money.

## Definition of done

A DevOps task is finished only when:

- [ ] Script/config is committed in this folder and reproducible from scratch
- [ ] It ran on staging (or a throwaway target until staging exists)
- [ ] Rollback is tested
- [ ] Logs, metrics and alerts are in place
- [ ] New secrets are in `access.env` or the secret store
- [ ] `server.md` and the affected runbook are updated
- [ ] Cost and capacity checked if resources changed

## Absolute bans

| Never | Instead |
|---|---|
| `curl ... \| bash` | download, read, then run |
| `chmod 777` | fix ownership and use minimum permissions |
| Running the app as root | a dedicated service user |
| `ufw disable` | a precise allow rule |
| The `latest` tag | a pinned version or digest |
| Secrets in code, commits or chat | `access.env` or the secret store |
| Hand-fixing production | script it, then apply |
| `rm -rf` without checking the path | verify the path, take a backup |
| Committing an archive containing secrets | gitignore plus a password-protected zip |
| Disabling an alert or firewall "just to test" | use staging |
| Blind retry after a failure | find the root cause |
| Exposing a database port to the internet | SSH tunnel |

## Folder layout

```
DevOps/
├── AGENTS.md      this file
├── server.md      server facts, security state, remaining work
├── access.env     secrets, gitignored
├── keys/          SSH keys, gitignored
├── scripts/       every repeatable operation
├── docs/          runbooks and ADRs, created with the first one
└── logs/          local command logs, gitignored
```

## Current gaps

Known and accepted for now, to be closed before the first production deploy:

- No staging server. Rehearse on a throwaway target until one exists.
- Backups are not automated and none has been restore-tested yet.
- A single admin SSH key; a second key per person is added when the team grows.

## Where these rules come from

- Google SRE: SLOs, error budgets, blameless postmortems, runbooks.
- AWS Well-Architected: operational excellence, one-way and two-way doors, small
  reversible changes.
- Apple: security and privacy first, staged rollout to the smallest audience.
