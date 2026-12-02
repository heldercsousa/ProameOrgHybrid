# Findings index: prototype v3 deep review

One row per wave file. Review subagents read this index before they start, so they don't repeat or contradict earlier findings.

| Wave | File | Critical | Major | Minor | Decisions/conflicts | Status |
|---|---|---|---|---|---|---|
| W1 Visual identity | `W1-visual-identity.md` | 0 | 1 | 18 | D1–D9 | fixed: W1-01, 05–09, 14–18 merged a14fdec; D1–D9 open for Helder |
| W2 IA and navigation | `W2-ia-navigation.md` | 0 | 1 | 7 | D10 | fixed: W2-01, 04, 05 merged 567cef8 (DESIGN §5.9); W2-02 spec updated (§2.4); W2-03, 07 closed (no action); W2-08 accepted |
| W3 Flows and interaction | `W3-flows-interaction.md` | 1 | 1 | 4 | D11 | fixed: W3-01, 04, 05, 06 merged 956fcd6 (DESIGN §5.10); W3-03 closed (probe artefact); W3-04 toast-replacement warning deferred to W8 |
| W4 Parity | `W4-parity.md` | 0 | 1 | 5 | D12, D13 | spec: W4-01, 02, 05, 06 (DESIGN §2.4, §4); fixed: W4-03, 04 merged b889eae |
| W5 Forms | `W5-forms.md` | 0 | 2 | 5 | — | spec: DESIGN §5.11; fixed: W5-01..07 merged bb30485; bulk-insert note deferred to W8 |
| W6 Layout and critique | `W6-layout-critique.md` | 0 | 0 | 12 | D14, D15, D16 | spec: DESIGN §5.12; fixed: W6-04..08, 10, 11, 12 (rail) merged 4f55701; W6-01, 02 → D14; W6-03 → D16; W6-09 and W6-12 underline not reproduced |
| W7 Copy (pt-BR) | `W7-copy.md` | 0 | 3 | 11 | D17–D20 | spec: DESIGN §5.13; fixed: W7-01, 02, 04, 05, 07–13 merged 66bb525; W7-03 → D17; W7-06 → D18; W7-14 → D19; W7-12 rule → D20 |
| W8 Accessibility | `W8-accessibility.md` | 0 | 2 | 7 | — | spec: DESIGN §5.14; fixed: W8-01..09 merged 2c860ce |
| W9 Specs and process | `W9-specs-process.md` | 0 | 4 | 14 | D21–D24 | spec+docs: W9-01..05, 07–09, 11, 12, 15, 16 (DESIGN, HANDOFF §0, sln); W9-06 fixed 75ffdcb; W9-10, 13, 17, 18 → D22–D24 |

Decisions D1–D24: all decided by Helder on 2026-12-02 (recommended options), applied in item `prototype-v3-decisions-d1-d24-applied`.

Baseline screenshot set: `S/review/shots/<route>_<width>_<mode>.png` and `S/review/shots/accent/<route>_<width>_<accent>.png`, where S is the session scratchpad.
