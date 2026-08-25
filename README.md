# MS SNP Viewer

Small, dependency-free web app for exploring a curated set of multiple-sclerosis-associated SNPs from a 23andMe raw genotype export.

## What it does

- Reads a 23andMe raw data `.txt` file entirely in the browser
- Parses genotype rows into SNP records
- Compares the uploaded file against a fixed MS variant dataset
- Shows summary cards, a chromosome-track view, and a filterable variant table

## Important limitations

- This is a research and education tool, not a medical device
- 23andMe raw data is SNP-array output, not whole-genome sequencing
- The app does not diagnose MS or estimate disease probability
- Published risk alleles can be reported with different strand conventions across studies

## Run locally

Because this app uses JavaScript modules, serve the folder over a simple local web server:

```bash
cd /Users/lydiamellata/Documents/test-side-project
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser and load the genome file.

## Files

- `index.html`: app shell
- `styles.css`: visual system and layout
- `app.js`: browser parser, matching logic, and rendering
- `data/ms-variants.js`: curated MS SNP dataset
