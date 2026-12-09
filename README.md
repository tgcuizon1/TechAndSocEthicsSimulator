# Recruitment Ethics Simulator — formatted source

A research-informed, static four-page **educational** simulator for IS 201. It uses no applicant data, makes no recruitment decisions for real individuals, and requires no build process.

## Run the website

Open `index.html` or `simulator.html` in a modern browser. The HTML, CSS, and plain JavaScript files can also be hosted on GitHub Pages.

## What it does

- Six recruitment-policy decisions with three options each (**729 combinations**).
- Seven automatically updated ethical indicator indices, from 0–100.
- Five conditional interaction rules, with academic-context links and explanations.
- Expandable policy justifications, 3×3 decision-pair matrices, visible rule cards, stakeholder interpretations, and research references.

The core calculation is `clamp(50 + selected policy effects + active interaction effects, 0, 100)`.

**Research supports the general concerns and directions, but not the exact coefficient values.** The baseline and every positive or negative point adjustment are hypothetical teaching assumptions, not measured research effects, percentages, validated ethics ratings, actual processing time, or emissions.

## Main files

| File | Role |
| --- | --- |
| `index.html`, `simulator.html` | Home and interactive simulation pages |
| `model.html`, `references.html` | Academic explanations and references |
| `model.js` | Six decisions, seven indicators, five pairwise interactions, evaluation engine |
| `app.js` | Interactive controls and result displays |
| `interpretation.js`, `rule_cards.js` | Stakeholder interpretation and triggered-rule descriptions |
| `model_explain.js`, `model_page.js` | Academic decision and interaction explanations |
| `references_page.js` | Renders citations from the shared source registry |
| `style.css` | Responsive UI |
| `tests.js`, `tests_documentation.js` | Behavioral and model-documentation tests |

## Testing

Node.js is needed only for the tests:

```bash
node tests.js
node tests_documentation.js
```

Or run `npm test`. Automated tests include all 729 policy combinations, 4,374 single-choice-change narratives, and 45 interaction-matrix cells.

## Formatting and Prettier

The distributed JavaScript, CSS, and HTML were formatted using offline source-formatting tools and behavior-checked. The project includes `.prettierrc.json`, `.prettierignore`, and `package.json` for standard Prettier use in a development environment with npm access:

```bash
npm install
npm run format
npm run format:check
```

Prettier is optional for development and is not required to open the website. The final Prettier formatting command was **not executed** during this offline cleanup because the npm registry was unavailable.

## Academic review items before final submission

1. The point coefficients remain **uncalibrated**, so do not claim they were measured or expert-validated. Document any real calibration or sensitivity testing before presenting such claims.
2. **X2 currently warns instead of enforcing a strict prerequisite:** subgroup auditing with no group data still receives a base score contribution. Consider a true feasibility gate or explicitly show the audit capability as unavailable, then update the corresponding slides.
3. X4's precise impacts on digital/physical recruitment channels and resource demand require more direct empirical support; current figures are hypothetical.
4. I6 and I7 are illustrative proxies, not measurements of processing time or environmental impacts.
5. Add actual group contributions and the required 10–12 minute video before submission.

Code formatting alone does not resolve these substantive methodological limitations.
