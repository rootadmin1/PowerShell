# PowerShell Scripts for ForensiT Tools

A collection of PowerShell scripts to automate user profile migration using [ForensiT's Profwiz](https://www.forensit.com/move-computer.html) (`Profwiz.exe`).

## Overview

These scripts help IT administrators migrate Windows user profiles — for example, when joining a machine to a new domain, switching from local accounts to Azure AD accounts, or moving between domains. They wrap `Profwiz.exe` with automation logic including SID filtering, flag file idempotency, and optional CSV-based user name lookup.

## Prerequisites

- Windows PowerShell 5.1 or later
- `Profwiz.exe` and `Profwiz.config` from [ForensiT](https://www.forensit.com/move-computer.html) present in the same directory as the scripts
- Administrator privileges (required for profile and registry operations)
- **`Save-AzureADUser.ps1` only:** The [AzureAD PowerShell module](https://docs.microsoft.com/en-us/powershell/module/azuread/) (the script offers to install it automatically)

## Scripts

### `Migrate-All.ps1`

Migrates all user profiles on a machine in a single operation using the `Profwiz.config` configuration file.

**What it does:**
1. Checks for a flag file (`ForensiTMigrated`) to prevent duplicate runs.
2. Copies `Profwiz.exe`, `Profwiz.config`, and any referenced lookup files to `C:\ProgramData\ForensiT\Migrate`.
3. Updates file paths in the config to use local copies.
4. Launches `Profwiz.exe /REBOOTDELAY 30` and waits for it to complete.
5. Writes the flag file on success, then cleans up the temporary folder.

**Configuration (edit at the top of the script):**

| Variable | Default | Description |
|---|---|---|
| `$MachineFlagName` | `"ForensiTMigrated"` | Name of the flag file written after a successful run. |
| `$Debug` | `$true` | When `$true`, prompts to delete the flag file instead of silently exiting. |

**Usage:**
```powershell
# Run from the directory containing Profwiz.exe and Profwiz.config
.\Migrate-All.ps1
```

---

### `Migrate-BySid.ps1`

Iterates over user profiles found in the registry and migrates each one individually. Supports filtering by SID type (local, domain, or Azure AD).

**What it does:**
1. Validates that `$Filter` has been set before running.
2. Enumerates profiles from `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\ProfileList`.
3. Skips system accounts, service accounts, and the built-in Administrator (SID ending in `-500`).
4. Filters profiles by the selected SID type.
5. Optionally resolves a new username from a CSV lookup file.
6. Calls `Profwiz.exe /SOURCEPROFILE ... /TARGETACCOUNT ... /NOREBOOT` for each profile.
7. Reboots the machine after all profiles have been processed (if any migration succeeded).

**Configuration (edit at the top of the script):**

| Variable | Default | Description |
|---|---|---|
| `$Filter` | `$null` (must be set) | Filter to apply. One of: `"LocalSids"`, `"DomainSids"`, `"AzureSids"`. |
| `$DomainRID` | `$null` | Required when `$Filter = "DomainSids"`. The SID prefix for your domain, e.g. `"S-1-5-21-2010793018-3992016981"`. |
| `$PassByFolderName` | `$true` | Pass the profile folder name to Profwiz. Currently `$false` (pass SID) is not supported. |
| `$LookupFile` | `$null` | Path to an optional CSV mapping old usernames to new ones (see format below). |

**Lookup file format (`Users.csv`):**
```csv
OldName,NewName
jsmith,john.smith@contoso.com
ajonas,alice.jonas@contoso.com
```

**Usage:**
```powershell
# Edit the script to set $Filter (and optionally $DomainRID / $LookupFile), then run:
.\Migrate-BySid.ps1
```

**Filter examples:**
```powershell
# Migrate local accounts only
$Filter = "LocalSids"

# Migrate domain accounts only (also set $DomainRID)
$Filter = "DomainSids"
$DomainRID = "S-1-5-21-XXXXXXXXXX-XXXXXXXXXX"

# Migrate Azure AD accounts only (SIDs starting with S-1-12-)
$Filter = "AzureSids"
```

---

### `Migrate-LastLoggedOnUser.ps1`

Migrates only the last user who logged on to the machine.

**What it does:**
1. Checks for a flag file (`ForensiTMigrated`) to prevent duplicate runs.
2. Reads `LastLoggedOnSAMUser` from `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Authentication\LogonUI`.
3. Normalises local accounts (e.g. `.\Username` → `COMPUTERNAME\Username`).
4. Calls `Profwiz.exe /LOCALACCOUNT <username>` and waits for it to complete.
5. Writes the flag file on success.

**Configuration (edit at the top of the script):**

| Variable | Default | Description |
|---|---|---|
| `$MachineFlagName` | `"ForensiTMigrated"` | Name of the flag file written after a successful run. |
| `$Debug` | `$true` | When `$true`, prompts to delete the flag file instead of silently exiting. |

**Usage:**
```powershell
.\Migrate-LastLoggedOnUser.ps1
```

---

### `Save-AzureADUser.ps1`

Exports all Azure AD users from your tenant to a `ForensiTAzureID.xml` file. This XML file can be referenced in `Profwiz.config` as the `AzureObjectIDFile` to enable Azure AD profile migrations.

**What it does:**
1. Checks whether the `AzureAD` PowerShell module is installed; offers to install it if not.
2. Queries all Azure AD users (`Get-AzureADUser -All:$true`), prompting for credentials if not already connected.
3. Writes a `ForensiTAzureID.xml` file in the current directory containing each user's `UserPrincipalName`, `ObjectId`, and `DisplayName`, plus tenant details as root attributes.

**Output file location:** `<current directory>\ForensiTAzureID.xml`

**Usage:**
```powershell
# Run once from the directory where you want the XML file created
.\Save-AzureADUser.ps1
```

---

## Typical Workflow

1. **Prepare Profwiz:** Place `Profwiz.exe` and a configured `Profwiz.config` in your deployment directory.
2. *(Optional)* **Export Azure AD users:** Run `Save-AzureADUser.ps1` and reference the output XML in `Profwiz.config` under `<AzureObjectIDFile>`.
3. *(Optional)* **Create a user lookup CSV:** Map old usernames to new ones if accounts are being renamed.
4. **Choose a migration script:**
   - Use `Migrate-All.ps1` to let Profwiz handle enumeration itself via the config.
   - Use `Migrate-BySid.ps1` to enumerate profiles in PowerShell and filter by SID type.
   - Use `Migrate-LastLoggedOnUser.ps1` to migrate only the last logged-on user.
5. **Deploy and run** the chosen script as Administrator.

## Notes

- All migration scripts use a flag file to prevent accidental re-runs. Delete the flag file (located in `%APPDATA%`) if you need to run again.
- Set `$Debug = $false` in production deployments to suppress interactive prompts.
- `Migrate-BySid.ps1` **requires** that `$Filter` be set before running; it will exit with a warning otherwise.
