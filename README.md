# Recruitment Ethics Lab — IS 201 candidate prototype

This is a **candidate**, not the final group-approved simulator. It includes four site pages and a transparent vanilla-JavaScript policy decision model.

## Run

- Open `index.html` directly in a modern browser; no installation, dependencies, server, or external CDN required.
- Or from this directory run `python -m http.server 8000` and visit `http://localhost:8000/`.
- For GitHub Pages, put all site files at the repository root, enable GitHub Pages (branch main / root), and open the published URL.
- `node tests.js` runs tests covering all 64 decision combinations, four interaction pairs, range bounds and determinism.

## Decisions

1. AI-assisted initial triage (on/off).
2. Fairness impact audit (on/off).
3. Protected-group information held separately under controlled access for auditing (yes/no).
4. Structured job-related evaluation (on/off).
5. Reasons and human appeals (on/off).
6. Energy-conscious computing (on/off).

## Indicators

Eight hypothetical 0–100 **policy indices**, not observed rates: equity safeguards, privacy protection, governance oversight, transparency, contestability, validity safeguards, sustainability, process capacity.

## Four interactions

- I1: audit × protected-group data: direct subgroup checks may need sensitive information, but collect it only when authorized and proportionate.
- I2: automated triage × fairness audit: algorithmic processes can magnify the importance of an impact audit.
- I3: structured evaluation × human appeal: documented criteria make reconsideration more inspectable (an explicit design inference).
- I4: automated triage × efficient compute: compute optimization matters more when AI is used.

## Caveat on points

Studies justify the *ethical significance and directional plausibility*, not precise point sizes. The model uses a baseline 50 with transparent additive adjustments. The numerical weights are explicit classroom assumptions. Do not claim they are measured risk reductions or empirically validated, and do not rank real applicants.

## Current submission gaps

- A real YouTube video of 10–12 minutes embedded on Home must be added.
- Group should verify academic sources and validate/revise point values.
- Group member contributions and final AI use declaration need review and approval.

## Research

Bibliographic details, DOIs, and links are on `references.html`. Core studies: Veale & Binns (2017), Raghavan et al. (2020), Levashina et al. (2014), Sackett et al. (2022), Binns et al. (2018), Strubell et al. (2019), Schwartz et al. (2020), and the Philippines NPC IRR (2016).
