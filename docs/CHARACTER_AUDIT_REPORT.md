# ANTORALE — Character Suitability, Continuity & Licence Review Report

## Summary
- **Total Reference Assets Audited:** 16 (`REF-001` – `REF-016`)
- **Active APPROVED:** 9 (1 User-supplied Detective cutout + 2 existing original noir portraits + 6 newly generated original Bengali noir portraits)
- **Archived / Replaced (NOT rendered in-game):** 7 (5 `REPLACEMENT REQUIRED`, 1 `LICENCE UNVERIFIED`, 1 `NEEDS REFINEMENT`)
- **Online Stock Download Limitation:** Direct third-party downloading from Sketchfab/Unsplash/Wikimedia was skipped to guarantee zero unverified copyright risk; 100% original watermark-free photorealistic Bengali assets were generated and verified locally inside `/src/assets/images/`.

## Active Approved Cast Registry

| Ref ID | Asset Key | Role Archetype | Gender / Age | Score | Source | Licence | Status |
|---|---|---|---|---:|---|---|---|
| REF-001 | `detectiveSanket` | সংকেত ঘোড়াই — Lead Detective | M / 27–30 | 96 | User-supplied PNG cutout | Authorized by user | APPROVED |
| REF-009 | `femaleNoir` | Mystery Woman / Artist / Suspect | F / 28–36 | 91 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-010 | `maleYoung` | Partner / Nephew / Young Suspect | M / 28–38 | 88 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-011 | `maleSenior` | Professor / Doctor / Archivist | M / 56–65 | 95 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-012 | `maleStern` | Businessman / Inspector / Lawyer | M / 44–52 | 96 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-013 | `maleWorking` | Guard / Clerk / Porter / Boatman | M / 38–46 | 94 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-014 | `femaleMature` | Wife / Matriarch / House Mistress | F / 42–52 | 95 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-015 | `femaleYoung` | Journalist / Researcher / Nurse | F / 23–30 | 94 | Original AI-generated | Commercial/YouTube safe | APPROVED |
| REF-016 | `femaleElderly` | Elderly Caretaker / Key Witness | F / 58–68 | 97 | Original AI-generated | Commercial/YouTube safe | APPROVED |

## Replaced / Archived User References (Excluded From Gameplay)

| Ref ID | File | Score | Reason | Status | Replaced By |
|---|---|---:|---|---|---|
| REF-002 | `ff5dece1...jpg` | 52 | Watercolor fashion illustration on white paper clashes with dark noir | REPLACEMENT REQUIRED | REF-014 |
| REF-003 | `3a7a08ca...jpg` | 28 | 3D Pixar-style cartoon breaks murder-mystery realism | REPLACEMENT REQUIRED | REF-013 |
| REF-004 | `641076c4...jpg` | 34 | Anime style + visible `"Günelisa Ai ♡"` signature/watermark | LICENCE UNVERIFIED | REF-015 |
| REF-005 | `8960efef...jpg` | 26 | 3D cartoon style unsuitable for dramatic interrogations | REPLACEMENT REQUIRED | REF-012 |
| REF-006 | `fc932cd7...jpg` | 24 | 3D cartoon + non-Bengali appearance + bottom-right watermark | REPLACEMENT REQUIRED | REF-011 |
| REF-007 | `7fd0defa...jpg` | 62 | 2D anime aesthetic inconsistent with photorealistic cast | NEEDS REFINEMENT | REF-012 |
| REF-008 | `7ff149e1...jpg` | 32 | Anime style + bright park setting clashes with nocturnal noir | REPLACEMENT REQUIRED | REF-015 |

## Android Performance Notes
- All suspect portraits render with `loading="lazy"` and `decoding="async"` so all 400 suspect appearances across 100 cases load smoothly on mobile without startup bloat.
- Note: `InShot_20261001_072804949_98ce0eca.png` is 1.5 MB (1672×1920 alpha PNG); converting it to WebP locally is recommended before final Play Store APK packaging.
