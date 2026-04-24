# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This repository contains PowerShell scripts for automating [ForensiT User Profile Wizard (Profwiz.exe)](https://www.forensit.com/move-computer.html) — a Windows tool for migrating user profiles between domains or to Azure AD. The scripts are designed for enterprise deployment on Windows machines and require elevated privileges.

**Critical external dependency**: `Profwiz.exe` must be present in the working directory at runtime. It is not included in this repository.

## Scripts and Their Purpose

There are three migration modes (pick one per deployment scenario) plus one utility:

| Script | Migration Mode | Profwiz Arguments Used |
|---|---|---|
| `Migrate-LastLoggedOnUser.ps1` | Migrates only the last logged-on user (simplest) | `/LOCALACCOUNT` |
| `Migrate-BySid.ps1` | Enumerates all profiles and filters by SID type | `/SOURCEPROFILE /TARGETACCOUNT /NOREBOOT` |
| `Migrate-All.ps1` | Full Profwiz.config-driven migration | `/REBOOTDELAY 30` |
| `Save-AzureADUser.ps1` | Utility: exports Azure AD users to XML for use with Migrate-All | (no Profwiz) |

## Key Patterns

### Flag file (idempotency guard)
`Migrate-LastLoggedOnUser.ps1` and `Migrate-All.ps1` write a flag file at `%APPDATA%\ForensiTMigrated` after a successful run (exit code 0 from Profwiz). On the next run they detect this file and exit early to prevent double-migration. When `$Debug=$true`, the user is prompted whether to delete the flag and continue.

### XML path-rewriting in Migrate-All.ps1
`Migrate-All.ps1` reads `Profwiz.config`, rewrites four optional XML element values to bare filenames (`UserLookupFile`, `MachineLookupFile`, `RunAs`, `AzureObjectIDFile`), copies the referenced files to `C:\ProgramData\ForensiT\Migrate\`, then writes the modified config alongside them. The custom `Get-XMLAttributeValue` / `Set-XMLAttributeValue` functions do simple string-based XML element manipulation (not `System.Xml`) — they find `<Tag>` and `</Tag>` by index and splice the value between them.

### CSV lookup file format
`Migrate-BySid.ps1` and `Migrate-All.ps1` (via Profwiz config) support optional CSV lookup files for mapping old usernames to new ones. The CSV must have the header `OldName,NewName` (case-sensitive, no spaces).

### SID filtering in Migrate-BySid.ps1
The `$Filter` variable must be set to one of three string values before running:
- `"LocalSids"` — matches SIDs sharing the machine's local RID prefix (derived from the Administrator account SID minus the last 4 chars)
- `"DomainSids"` — matches SIDs starting with the `$DomainRID` value (e.g. `S-1-5-21-2010793018-3992016981`)
- `"AzureSids"` — matches SIDs starting with `S-1-12-`

SIDs of length 8, matching `S-1-5-80-*` (service accounts), or ending in `-500` (Administrator) are always skipped.

### Azure AD XML output (Save-AzureADUser.ps1)
Produces `ForensiTAzureID.xml` in the current directory. This file is used as the `AzureObjectIDFile` value in `Profwiz.config` when running `Migrate-All.ps1` with Azure AD targets. The script requires the `AzureAD` PowerShell module and will prompt to install it if missing (requires admin). A temporary CSV is created and cleaned up during the run.

## Runtime Requirements

- Windows PowerShell 5.x (not PowerShell Core)
- Run as Administrator (required by most scripts for registry access and Profwiz)
- `Profwiz.exe` in the working directory (for all Migrate-* scripts)
- `Profwiz.config` in the working directory (for `Migrate-All.ps1` only)
- `AzureAD` module from PSGallery (for `Save-AzureADUser.ps1` only)
