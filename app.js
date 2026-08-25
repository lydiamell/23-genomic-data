import { msVariants } from "./data/ms-variants.js?v=20260825simpleupload";

const CHROMOSOME_ORDER = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "X",
  "Y",
  "MT",
];

const CHROMOSOME_LENGTHS = {
  1: 249250621,
  2: 243199373,
  3: 198022430,
  4: 191154276,
  5: 180915260,
  6: 171115067,
  7: 159138663,
  8: 146364022,
  9: 141213431,
  10: 135534747,
  11: 135006516,
  12: 133851895,
  13: 115169878,
  14: 107349540,
  15: 102531392,
  16: 90354753,
  17: 81195210,
  18: 78077248,
  19: 59128983,
  20: 63025520,
  21: 48129895,
  22: 51304566,
  X: 155270560,
  Y: 59373566,
  MT: 16569,
};

const FEATURED_MARKER_ORDER = ["rs3135388", "rs10191329"];

const CATEGORY_ORDER = [
  "HLA Region",
  "CNS Resilience / Severity",
  "Immune Signaling",
  "Immune Activation",
  "Vitamin D Pathway",
  "Other Susceptibility Loci",
];

const CATEGORY_COPY = {
  "HLA Region": {
    displayName: "Immune recognition",
    blurb: "Helps immune cells decide what to recognise. This is the best-studied group here.",
    shortLabel: "the HLA region",
  },
  "CNS Resilience / Severity": {
    displayName: "Brain and nerve resilience",
    blurb: "Studied for how nerve tissue may respond to injury and disease severity.",
    shortLabel: "CNS resilience and severity biology",
  },
  "Immune Signaling": {
    displayName: "Immune-cell messaging",
    blurb: "Helps immune cells send, receive, and respond to messages.",
    shortLabel: "immune-system messaging genes",
  },
  "Immune Activation": {
    displayName: "Immune-cell activation",
    blurb: "Helps immune cells switch on, meet, and work together.",
    shortLabel: "immune-system activation genes",
  },
  "Vitamin D Pathway": {
    displayName: "Vitamin D biology",
    blurb: "Helps the body use vitamin D, a recurring topic in MS research.",
    shortLabel: "vitamin D genes",
  },
  "Other Susceptibility Loci": {
    displayName: "Other research markers",
    blurb: "Repeatedly studied markers whose exact biological role is less clear.",
    shortLabel: "other repeated research signals",
  },
};

const COMPACT_GENE_COPY = {
  "HLA-DRB1": {
    role: "Presents peptide fragments to T-cells.",
    ms: "Strongest common MS risk signal in the HLA region.",
  },
  "DYSF-ZNF638": {
    role: "Region studied for tissue resilience and response to injury.",
    ms: "More linked to MS severity biology than first-pass susceptibility.",
  },
  EVI5: {
    role: "Region involved in broader cell and immune regulation.",
    ms: "Repeatedly appears as a common MS susceptibility signal.",
  },
  CD58: {
    role: "Helps immune cells bind and communicate.",
    ms: "Often included as an immune-activation MS locus.",
  },
  IL7R: {
    role: "Helps immune cells receive growth and survival signals.",
    ms: "One of the better-known MS immune-signaling genes.",
  },
  OLIG3: {
    role: "Marks a replicated susceptibility region.",
    ms: "Used as part of the broader MS risk map.",
  },
  IL2RA: {
    role: "Regulates T-cell activation through the IL-2 receptor.",
    ms: "Classic autoimmune and MS immune-signaling locus.",
  },
  ZMIZ1: {
    role: "Influences gene regulation and immune-cell behavior.",
    ms: "Repeatedly picked up as a common MS susceptibility region.",
  },
  MTHFR: {
    role: "Helps process folate and homocysteine.",
    ms: "A more mixed, less-established MS research marker.",
  },
  CD6: {
    role: "Helps immune cells interact and activate.",
    ms: "Included because many MS signals sit in activation genes.",
  },
  TNFRSF1A: {
    role: "Part of tumor necrosis factor inflammatory signaling.",
    ms: "Inflammatory signaling is a recurring MS research theme.",
  },
  CYP27B1: {
    role: "Activates vitamin D into its useful form.",
    ms: "Represents the vitamin D pathway often discussed in MS research.",
  },
  IRF8: {
    role: "Helps control immune-cell gene activity.",
    ms: "Relevant because many MS signals affect immune programming.",
  },
  STAT3: {
    role: "Helps immune cells respond to cytokine messages.",
    ms: "Frequently discussed in autoimmune signaling, including MS.",
  },
  CD40: {
    role: "Coordinates immune-cell activation and communication.",
    ms: "Commonly cited in MS immune-activation research.",
  },
  FOXP3: {
    role: "Helps regulatory T cells calm immune responses.",
    ms: "Studied because immune regulation is important in MS research.",
  },
};

const statusRank = {
  match: 0,
  partial_match: 1,
  no_call: 2,
  no_match: 3,
  missing_from_file: 4,
};

const state = {
  searchText: "",
  filter: "carrier",
  parsedGenome: null,
  results: [],
  activeFileName: "",
};

const fileInput = document.querySelector("#genome-file");
const dropzone = document.querySelector("#dropzone");
const summaryGrid = document.querySelector("#summary-grid");
const geneGroups = document.querySelector("#gene-groups");
const resultExplanation = document.querySelector("#result-explanation");
const dnaSnapshots = document.querySelector("#dna-snapshots");
const resultsBody = document.querySelector("#results-body");
const chromosomeView = document.querySelector("#chromosome-view");
const searchInput = document.querySelector("#search-input");
const filterRow = document.querySelector("#filter-row");
const uploadPanel = document.querySelector("#upload-panel");
const uploadHeading = document.querySelector("#upload-heading");
const uploadPrompt = document.querySelector("#upload-prompt");
const statusText = document.querySelector("#status-text");
const statusDetail = document.querySelector("#status-detail");
const loadingMask = document.querySelector("#loading-mask");
const loadingText = document.querySelector("#loading-text");

renderApp();
bindEvents();

function bindEvents() {
  fileInput.addEventListener("change", async (event) => {
    const [file] = event.target.files ?? [];
    if (file) {
      await loadGenomeFile(file);
    }
  });

  searchInput.addEventListener("input", (event) => {
    state.searchText = event.target.value.trim().toLowerCase();
    renderResultsTable();
  });

  filterRow.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button || !state.parsedGenome) {
      return;
    }

    state.filter = button.dataset.filter;
    for (const chip of filterRow.querySelectorAll("[data-filter]")) {
      chip.classList.toggle("active", chip === button);
    }
    renderResultsTable();
  });

  dropzone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", async (event) => {
    event.preventDefault();
    dropzone.classList.remove("dragover");
    const [file] = event.dataTransfer?.files ?? [];
    if (file) {
      await loadGenomeFile(file);
    }
  });
}

async function loadGenomeFile(file) {
  setUploadState("reading");
  setLoading(true, `Reading ${file.name}…`);
  state.activeFileName = file.name;
  statusText.textContent = `Reading ${file.name}`;
  statusDetail.textContent = "Reading the markers in your selected file.";

  try {
    await waitForPaint();
    const text = await file.text();
    setLoading(true, "Checking the markers in your file…");
    await waitForPaint();

    state.parsedGenome = parseGenomeText(text);
    state.results = buildVariantResults(state.parsedGenome.records);
    state.filter = "carrier";
    state.searchText = "";
    searchInput.value = "";
    syncFilterChipState();
    renderApp();

    const presentCount = state.results.filter((result) => result.status !== "missing_from_file").length;
    statusText.textContent = `Uploaded ${file.name}`;
    statusDetail.textContent = `Read ${formatNumber(state.parsedGenome.totalRows)} rows and compared ${presentCount} of ${msVariants.length} markers from the research list.`;
    setUploadState("uploaded");
  } catch (error) {
    console.error(error);
    state.parsedGenome = null;
    state.results = [];
    renderApp();
    statusText.textContent = "That file could not be read.";
    statusDetail.textContent =
      "Use the raw 23andMe export in the standard tab-separated .txt format.";
    setUploadState("error");
  } finally {
    setLoading(false);
  }
}

function setUploadState(status) {
  uploadPanel.classList.toggle("is-uploaded", status === "uploaded");
  uploadPanel.classList.toggle("is-reading", status === "reading");

  if (status === "uploaded") {
    uploadHeading.textContent = "File uploaded";
    uploadPrompt.textContent = "Your file is ready to explore";
  } else if (status === "reading") {
    uploadHeading.textContent = "Reading your file…";
    uploadPrompt.textContent = "Please wait a moment";
  } else {
    uploadHeading.textContent = "Upload your 23andMe file";
    uploadPrompt.textContent = "Drop your file or click to browse";
  }
}

function parseGenomeText(text) {
  const lines = text.split(/\r?\n/);
  const records = new Map();
  let totalRows = 0;
  let noCalls = 0;

  for (const line of lines) {
    if (!line || line.startsWith("#")) {
      continue;
    }

    const [rsid, chromosome, positionText, genotypeText = "--"] = line.split("\t");
    if (!rsid || !chromosome || !positionText) {
      continue;
    }

    const genotype = genotypeText.trim().toUpperCase();
    const position = Number(positionText);
    totalRows += 1;

    if (genotype === "--") {
      noCalls += 1;
    }

    records.set(rsid, {
      rsid,
      chromosome,
      position,
      genotype,
    });
  }

  return { records, totalRows, noCalls };
}

function buildVariantResults(records) {
  return msVariants
    .map((variant) => {
      const genomeRecord = records.get(variant.rsid);

      if (!genomeRecord) {
        return {
          ...variant,
          genomeChromosome: variant.chromosome,
          genomePosition: variant.position,
          userGenotype: "Not in file",
          alleleCount: null,
          status: "missing_from_file",
        };
      }

      if (genomeRecord.genotype === "--") {
        return {
          ...variant,
          genomeChromosome: genomeRecord.chromosome,
          genomePosition: genomeRecord.position,
          userGenotype: genomeRecord.genotype,
          alleleCount: null,
          status: "no_call",
        };
      }

      const alleleCount = countRiskAlleles(genomeRecord.genotype, variant.riskAllele);
      return {
        ...variant,
        genomeChromosome: genomeRecord.chromosome,
        genomePosition: genomeRecord.position,
        userGenotype: genomeRecord.genotype,
        alleleCount,
        status: alleleCount === 2 ? "match" : alleleCount === 1 ? "partial_match" : "no_match",
      };
    })
    .sort(sortResults);
}

function countRiskAlleles(genotype, riskAllele) {
  if (!/^[ACGT]{2}$/.test(genotype) || !/^[ACGT]$/.test(riskAllele)) {
    return null;
  }

  let count = 0;
  for (const allele of genotype) {
    if (allele === riskAllele) {
      count += 1;
    }
  }
  return count;
}

function sortResults(a, b) {
  const featuredA = FEATURED_MARKER_ORDER.indexOf(a.rsid);
  const featuredB = FEATURED_MARKER_ORDER.indexOf(b.rsid);
  if (featuredA !== -1 || featuredB !== -1) {
    if (featuredA === -1) {
      return 1;
    }

    if (featuredB === -1) {
      return -1;
    }

    return featuredA - featuredB;
  }

  const byStatus = statusRank[a.status] - statusRank[b.status];
  if (byStatus !== 0) {
    return byStatus;
  }

  const byChromosome =
    CHROMOSOME_ORDER.indexOf(a.genomeChromosome) - CHROMOSOME_ORDER.indexOf(b.genomeChromosome);
  if (byChromosome !== 0) {
    return byChromosome;
  }

  return a.genomePosition - b.genomePosition;
}

function renderApp() {
  renderSummary();
  renderGeneGuide();
  renderResultExplanation();
  renderDnaSnapshots();
  renderResultsTable();
  renderChromosomeView();
  renderTableControlsState();
}

function renderTableControlsState() {
  const hasGenome = Boolean(state.parsedGenome);
  searchInput.disabled = !hasGenome;
  filterRow.classList.toggle("is-disabled", !hasGenome);
}

function syncFilterChipState() {
  for (const chip of filterRow.querySelectorAll("[data-filter]")) {
    chip.classList.toggle("active", chip.dataset.filter === state.filter);
  }
}

function renderSummary() {
  if (!state.parsedGenome) {
    summaryGrid.innerHTML = `
      ${renderSummaryCard("Research list", String(msVariants.length), "A short selection from a much larger MS research literature, including the HLA-DRB1*15:01 proxy.", "accent")}
      ${renderSummaryCard("What you will see", "DNA letters", "Your two DNA letters are compared with the research-associated letter for each marker.", "teal")}
      ${renderSummaryCard("Reading style", "Plain words", "The first explanation avoids heavy biology language.", "gold")}
      ${renderSummaryCard("Marker groups", "Pathways", "The same markers are also grouped by the biological pathway researchers study.", "")}
    `;
    return;
  }

  const presentCount = state.results.filter((result) => result.status !== "missing_from_file").length;
  const foundCount = state.results.filter((result) => isCarrierStatus(result.status)).length;
  const noCallCount = state.results.filter((result) => result.status === "no_call").length;

  summaryGrid.innerHTML = `
    ${renderSummaryCard("Rows read", formatNumber(state.parsedGenome.totalRows), `${formatNumber(state.parsedGenome.noCalls)} rows in the raw file were no-calls.`, "accent")}
    ${renderSummaryCard("Markers compared", `${presentCount} / ${msVariants.length}`, "Markers from the research list that were present in this file.", "teal")}
    ${renderSummaryCard("Markers found", String(foundCount), "Markers where the research version appeared at least once.", "gold")}
    ${renderSummaryCard("Not readable", String(noCallCount), "Markers present in the file but not clearly read by 23andMe.", "")}
  `;
}

function renderSummaryCard(label, value, detail, tone) {
  const toneClass = tone ? `summary-card ${tone}` : "summary-card";
  return `
    <article class="${toneClass}">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <p>${escapeHtml(detail)}</p>
    </article>
  `;
}

function renderGeneGuide() {
  geneGroups.innerHTML = CATEGORY_ORDER.map((category) => {
    const genes = getGenesForCategory(category);
    const cards = genes
      .map((gene) => {
        const markerResults = state.parsedGenome
          ? state.results.filter((result) => result.gene === gene.gene)
          : [];
        const detected = markerResults.filter((result) => isCarrierStatus(result.status));
        const resultSchema = state.parsedGenome
          ? renderPathwayResultSchema(markerResults, detected)
          : "";

        return `
          <article class="gene-card ${detected.length ? "has-detected-marker" : ""}">
            <div class="gene-card-top">
              <div>
                <h3>${escapeHtml(gene.gene)}</h3>
                <p class="gene-card-meta">
                  ${
                    gene.proxyFor
                      ? `Shown here with proxy marker <span class="mono">${escapeHtml(gene.rsid)}</span> for ${escapeHtml(gene.proxyFor)}.`
                      : `<span class="mono">${escapeHtml(gene.rsid)}</span> on chromosome ${escapeHtml(gene.chromosome)}.`
                  }
                </p>
              </div>
              ${
                gene.proxyFor
                  ? `<span class="gene-proxy-pill">${escapeHtml(gene.proxyFor)}</span>`
                  : ""
              }
            </div>
            <div class="pathway-chain" aria-label="Simple pathway explanation">
              <span>${escapeHtml(gene.proxyFor ?? gene.gene)}</span>
              <i aria-hidden="true">→</i>
              <span>${escapeHtml(CATEGORY_COPY[category].displayName)}</span>
              <i aria-hidden="true">→</i>
              <span>studied in MS research</span>
            </div>
            <p class="gene-role"><strong>In simple words:</strong> ${escapeHtml(getCompactGeneRole(gene))}</p>
            ${resultSchema}
            <details class="gene-details">
              <summary>More detail</summary>
              <p>${escapeHtml(getCompactGeneMs(gene))}</p>
              <div class="source-meta"><span class="source-caption">Reference</span>${renderSourceLink(gene)}</div>
            </details>
          </article>
        `;
      })
      .join("");

    const cardGridClass = genes.length === 1 ? "gene-cards is-solo" : "gene-cards";

    return `
      <section class="gene-group">
        <div class="gene-group-head">
          <div>
            <p class="result-card-label">${escapeHtml(category)}</p>
            <h3>${escapeHtml(CATEGORY_COPY[category].displayName)}</h3>
            <p class="gene-group-copy">${escapeHtml(CATEGORY_COPY[category].blurb)}</p>
          </div>
          <span class="gene-group-count">${genes.length} ${pluralize(genes.length, "gene")}</span>
        </div>
        <div class="${cardGridClass}">${cards}</div>
      </section>
    `;
  }).join("");
}

function renderPathwayResultSchema(markerResults, detected) {
  if (!markerResults.length) {
    return `
      <div class="pathway-result-schema is-unavailable">
        <span class="gene-card-kicker">Your marker in this pathway</span>
        <strong>Not available in this file</strong>
        <p>This export does not include the selected marker for this gene or region.</p>
      </div>
    `;
  }

  const result = detected[0] ?? markerResults[0];
  const hasAssociatedLetter = isCarrierStatus(result.status);
  const copyText = result.alleleCount === null
    ? "not readable"
    : `${result.alleleCount} ${pluralize(result.alleleCount, "copy", "copies")}`;

  return `
    <div class="pathway-result-schema ${hasAssociatedLetter ? "is-detected" : "is-not-detected"}">
      <span class="gene-card-kicker">Your marker in this pathway</span>
      <strong>${hasAssociatedLetter ? "Research-associated letter detected" : "Research-associated letter not detected"}</strong>
      <dl>
        <div><dt>Marker</dt><dd class="mono">${escapeHtml(result.rsid)}</dd></div>
        <div><dt>Your DNA</dt><dd class="mono">${escapeHtml(result.userGenotype)}</dd></div>
        <div><dt>Research letter</dt><dd class="mono">${escapeHtml(result.riskAllele)}</dd></div>
        <div><dt>Copies</dt><dd>${escapeHtml(copyText)}</dd></div>
      </dl>
    </div>
  `;
}

function renderResultExplanation() {
  if (!state.parsedGenome) {
    resultExplanation.innerHTML = `
      <div class="table-empty">
        <strong>Drop a file to get a simple reading.</strong>
        <p>You will first see a short plain-language summary, then the detailed marker list below.</p>
      </div>
    `;
    return;
  }

  const presentResults = state.results.filter((result) => result.status !== "missing_from_file");
  const matchCount = presentResults.filter((result) => result.status === "match").length;
  const partialCount = presentResults.filter((result) => result.status === "partial_match").length;
  const noMatchCount = presentResults.filter((result) => result.status === "no_match").length;
  const noCallCount = presentResults.filter((result) => result.status === "no_call").length;
  const foundCount = matchCount + partialCount;
  const carrierResults = presentResults.filter((result) => isCarrierStatus(result.status));
  const carrierCategories = uniqueValues(carrierResults.map((result) => CATEGORY_COPY[result.category].shortLabel));
  const noCallGenes = uniqueValues(
    presentResults.filter((result) => result.status === "no_call").map((result) => result.gene),
  );
  const severityMarker = state.results.find((result) => result.rsid === "rs10191329");

  const overviewText =
    foundCount > 0
      ? `We checked ${presentResults.length} of the ${msVariants.length} markers in this small MS research list. The research version appeared at ${foundCount} ${pluralize(foundCount, "marker")}: ${matchCount} on both copies and ${partialCount} on one copy.`
      : `We checked ${presentResults.length} of the ${msVariants.length} markers in this small MS research list. None of the research versions in this panel were found in the markers available from this file.`;

  const patternText = carrierCategories.length
    ? `Most of the found markers in this upload sit near ${joinNaturalLanguage(carrierCategories)}. That fits the broader idea that many MS research signals point back to the immune system rather than to one single “MS gene.”`
    : "This small viewer still focuses mostly on the HLA region, immune-system genes, and vitamin-D-related biology, because those themes come up often in MS genetics research.";

  const noCallText = noCallGenes.length
    ? `Some markers could not be read clearly in this upload, including ${joinNaturalLanguage(noCallGenes)}. Those rows stay uninterpreted here.`
    : "All of the markers from this small list that appeared in the file were readable enough to compare.";
  const severityText = severityMarker
    ? buildSeverityMarkerSummary(severityMarker)
    : "This panel also includes rs10191329, a newer research marker near DYSF-ZNF638 that has been discussed more in relation to MS severity and CNS resilience than classic immune susceptibility.";

  const categoryCards = buildCategorySummaries(presentResults)
    .map((summary) => {
      const title =
        summary.foundCount > 0
          ? `${summary.foundCount} ${pluralize(summary.foundCount, "marker found", "markers found")}`
          : "Nothing found in this group";
      const detail = summary.items.length
        ? `${summary.matchCount} found on both copies, ${summary.partialCount} found on one copy, ${summary.noMatchCount} not found, ${summary.noCallCount} not readable.`
        : "No markers from this group were available in the uploaded file.";
      const genesLine = summary.foundGenes.length
        ? `Found in this group: ${joinNaturalLanguage(summary.foundGenes)}.`
        : "No research version from this group was found in the upload.";

      return `
        <article class="result-card">
          <p class="result-card-label">${escapeHtml(summary.category)}</p>
          <strong>${escapeHtml(title)}</strong>
          <p class="result-copy">${escapeHtml(CATEGORY_COPY[summary.category].blurb)}</p>
          <p class="marker-sub">${escapeHtml(detail)}</p>
          <p class="marker-sub">${escapeHtml(genesLine)}</p>
        </article>
      `;
    })
    .join("");

  resultExplanation.innerHTML = `
    <article class="result-callout">
      <p class="result-kicker">Plain-language reading</p>
      <h3>Your file compared with the MS research list</h3>
      <p>${escapeHtml(overviewText)}</p>
      <p>${escapeHtml(patternText)} ${escapeHtml(severityText)}</p>
      <p>${escapeHtml(noCallText)} This is a research comparison only, not a diagnosis or forecast.</p>
    </article>
    <div class="result-card-grid">${categoryCards}</div>
  `;
}

function renderDnaSnapshots() {
  if (!state.parsedGenome) {
    dnaSnapshots.innerHTML = `
      <div class="table-empty">
        <strong>Upload a file to draw your marker letters.</strong>
        <p>This section will show the exact letters read at the markers that were found in your file.</p>
      </div>
    `;
    return;
  }

  const foundResults = state.results.filter(
    (result) => isCarrierStatus(result.status) && /^[ACGT]{2}$/.test(result.userGenotype),
  );

  if (!foundResults.length) {
    dnaSnapshots.innerHTML = `
      <div class="table-empty">
        <strong>No found marker letters to show.</strong>
        <p>No marker with the research version from this small list was found in the uploaded file.</p>
      </div>
    `;
    return;
  }

  const cards = foundResults.map((result) => renderDnaSnapshotCard(result)).join("");

  dnaSnapshots.innerHTML = `
    <div class="dna-intro">
      <strong>These cards show the exact letters read at each found marker.</strong>
      <p>23andMe raw data gives the letter at the marker itself, not the full nearby gene sequence. Copy 1 and copy 2 are the two reported DNA copies, but this file does not show which parent each one came from.</p>
    </div>
    <div class="dna-card-grid">${cards}</div>
  `;
}

function buildCategorySummaries(results) {
  return CATEGORY_ORDER.map((category) => {
    const items = results.filter((result) => result.category === category);
    return {
      category,
      items,
      foundCount: items.filter((result) => isCarrierStatus(result.status)).length,
      matchCount: items.filter((result) => result.status === "match").length,
      partialCount: items.filter((result) => result.status === "partial_match").length,
      noMatchCount: items.filter((result) => result.status === "no_match").length,
      noCallCount: items.filter((result) => result.status === "no_call").length,
      foundGenes: uniqueValues(
        items.filter((result) => isCarrierStatus(result.status)).map((result) => result.gene),
      ),
    };
  });
}

function renderDnaSnapshotCard(result) {
  const alleles = [...result.userGenotype];

  return `
    <article class="dna-card ${result.status}">
      <div class="dna-card-top">
        <div>
          <p class="result-card-label">${escapeHtml(result.gene)}</p>
          <h3>${escapeHtml(result.proxyFor ?? result.gene)}</h3>
          <p class="dna-card-meta">
            <span class="mono">${escapeHtml(result.rsid)}</span>
            <span>Chr ${escapeHtml(result.genomeChromosome)}</span>
            <span>${formatNumber(result.genomePosition)}</span>
          </p>
        </div>
        <span class="status-badge ${result.status}">${formatStatus(result.status)}</span>
      </div>
      <div class="dna-chip-row">
        <span class="dna-study-pill">
          Your read: <strong class="mono">${escapeHtml(result.userGenotype)}</strong>
        </span>
        <span class="dna-study-pill">
          Research letter: <strong class="mono">${escapeHtml(result.riskAllele)}</strong>
        </span>
        ${
          result.proxyFor
            ? `<span class="dna-study-pill is-proxy">Proxy for ${escapeHtml(result.proxyFor)}</span>`
            : ""
        }
      </div>
      <div class="dna-copy-grid">
        ${renderDnaCopyRow("DNA copy 1", alleles[0], result.riskAllele)}
        ${renderDnaCopyRow("DNA copy 2", alleles[1], result.riskAllele)}
      </div>
      <p class="dna-card-note">${escapeHtml(buildDnaSnapshotNote(result))}</p>
    </article>
  `;
}

function renderDnaCopyRow(label, allele, riskAllele) {
  const matches = allele === riskAllele;

  return `
    <div class="dna-copy-row ${matches ? "is-match" : "is-other"}">
      <span class="dna-copy-label">${escapeHtml(label)}</span>
      <div class="dna-copy-track" aria-hidden="true">
        <span class="dna-copy-line"></span>
        <span class="dna-copy-base ${matches ? "is-match" : "is-other"} mono">${escapeHtml(allele)}</span>
        <span class="dna-copy-line"></span>
      </div>
      <span class="dna-copy-state">${matches ? "research match" : "other letter"}</span>
    </div>
  `;
}

function renderResultsTable() {
  if (!state.parsedGenome) {
    resultsBody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="table-empty">
            <strong>Load a 23andMe file to populate this table.</strong>
            <p>The detailed marker list appears here after upload.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  const rows = getFilteredResults();
  if (rows.length === 0) {
    resultsBody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="table-empty">
            <strong>No markers match this filter.</strong>
            <p>Try another chip or clear the search box.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  resultsBody.innerHTML = rows
    .map(
      (result) => `
        <tr>
          <td>
            <div class="marker-cell">
              <strong class="mono">${escapeHtml(result.rsid)}</strong>
              <div class="marker-meta">
                <span class="marker-sub">${escapeHtml(result.gene)}</span>
                <span class="category-pill">${escapeHtml(result.category)}</span>
              </div>
            </div>
          </td>
          <td>
            <div class="explanation-cell">
              <strong class="mono">${escapeHtml(result.userGenotype)}</strong>
              <span class="marker-sub">Chr ${escapeHtml(result.genomeChromosome)} • ${formatNumber(result.genomePosition)}</span>
            </div>
          </td>
          <td>
            <div class="explanation-cell">
              <strong class="mono">${escapeHtml(result.riskAllele)}</strong>
              <span class="marker-sub">Research letter used for comparison</span>
              <span class="allele-example">Two matching copies would read <strong class="mono">${escapeHtml(result.riskAllele.repeat(2))}</strong>.</span>
            </div>
          </td>
          <td>
            <div class="explanation-cell">
              <span class="status-badge ${result.status}">${formatStatus(result.status)}</span>
              <span class="marker-sub">${escapeHtml(formatCopySummary(result))}</span>
            </div>
          </td>
          <td>
            <div class="explanation-cell">
              <strong>${escapeHtml(buildCategorySentence(result))}</strong>
              <span class="marker-sub">${escapeHtml(buildRowResultText(result))}</span>
              <div class="source-meta">
                <span class="source-caption">Reference</span>
                ${renderSourceLink(result)}
              </div>
            </div>
          </td>
        </tr>
      `,
    )
    .join("");
}

function getFilteredResults() {
  return state.results.filter((result) => {
    const matchesFilter =
      state.filter === "all" ||
      (state.filter === "carrier" && isCarrierStatus(result.status)) ||
      (state.filter === "no_match" && result.status === "no_match") ||
      (state.filter === "no_call" && result.status === "no_call") ||
      (state.filter === "missing" && result.status === "missing_from_file");

    if (!matchesFilter) {
      return false;
    }

    if (!state.searchText) {
      return true;
    }

    const haystack = [
      result.rsid,
      result.gene,
      result.category,
      result.geneRole,
      result.msRelevance,
      result.evidenceNote,
      result.source,
      result.sourceUrl,
      result.genomeChromosome,
      result.userGenotype,
      result.riskAllele,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(state.searchText);
  });
}

function renderChromosomeView() {
  if (!state.parsedGenome) {
    chromosomeView.innerHTML = `
      <div class="chromosome-empty">
        <strong>Load a file to draw the graph.</strong>
        <p>The graph appears after upload and places each marker where it sits on a chromosome.</p>
      </div>
    `;
    return;
  }

  const visibleResults = state.results;
  if (!visibleResults.length) {
    chromosomeView.innerHTML = `
      <div class="chromosome-empty">
        <strong>No chromosome graph to show yet.</strong>
        <p>The uploaded file did not include any readable markers from this small research list.</p>
      </div>
    `;
    return;
  }

  const sections = CHROMOSOME_ORDER.map((chromosome) => {
    const items = visibleResults.filter((result) => result.genomeChromosome === chromosome);
    if (!items.length) {
      return null;
    }

    const counts = {
      match: items.filter((result) => result.status === "match").length,
      partial_match: items.filter((result) => result.status === "partial_match").length,
      no_match: items.filter((result) => result.status === "no_match").length,
      no_call: items.filter((result) => result.status === "no_call").length,
      missing_from_file: items.filter((result) => result.status === "missing_from_file").length,
    };

    const chips = [
      renderChromosomeStatusChip("Found on both", counts.match, "match"),
      renderChromosomeStatusChip("Found on one", counts.partial_match, "partial_match"),
      renderChromosomeStatusChip("Not found", counts.no_match, "no_match"),
      renderChromosomeStatusChip("Not readable", counts.no_call, "no_call"),
      renderChromosomeStatusChip("Missing from file", counts.missing_from_file, "missing_from_file"),
    ]
      .filter(Boolean)
      .join("");

    const length = CHROMOSOME_LENGTHS[chromosome] ?? Math.max(...items.map((result) => result.genomePosition));
    const lanes = [0, 1]
      .map((laneIndex) => {
        const dots = items
          .map((result) => {
            const left = getChromosomePositionPercent(result, length);
            const title = `Chr ${chromosome} • ${result.gene} • ${result.rsid} • ${formatStatus(result.status)} • ${formatNumber(result.genomePosition)}`;
            const copyState = getGraphCopyStates(result.status)[laneIndex];

            return `
              <span
                class="chrom-graph-dot ${copyState} status-${result.status}"
                style="left: ${left.toFixed(2)}%;"
                title="${escapeHtml(title)}"
                aria-hidden="true"
              ></span>
            `;
          })
          .join("");

        return `<div class="chrom-graph-track">${dots}</div>`;
      })
      .join("");

    const graph = `
      <article class="chrom-graph-row">
        <div class="chrom-graph-meta">
          <strong>Chr ${escapeHtml(chromosome)}</strong>
          <span>${items.length} ${pluralize(items.length, "marker")}</span>
        </div>
        <div class="chrom-graph-track-wrap">
          <div class="chrom-graph-scale">
            <span>start</span>
            <span>${formatMegabases(length)}</span>
          </div>
          <div class="chrom-graph-lanes">${lanes}</div>
        </div>
        <div class="chrom-graph-summary">${chips}</div>
      </article>
    `;
    return { graph };
  })
    .filter(Boolean);

  const graphRows = sections.map((section) => section.graph).join("");

  chromosomeView.innerHTML = `
    <div class="chromosome-stack">
      <div class="chromosome-graph-panel">
        <div class="chromosome-note">
          <strong>Position graph</strong>
          <p>Each chromosome is drawn as two horizontal lines for the two copies. The marker-by-marker view below holds the full detail, so this graph stays compact.</p>
        </div>
        <div class="chromosome-graph">${graphRows}</div>
      </div>
    </div>
  `;
}

function renderChromosomeStatusChip(label, count, status) {
  if (!count) {
    return "";
  }

  return `
    <span class="chrom-stat-pill ${status}">
      <i aria-hidden="true"></i>
      ${escapeHtml(label)}: ${count}
    </span>
  `;
}

function getGenesForCategory(category) {
  const genes = [];
  const seen = new Set();

  for (const variant of msVariants) {
    if (variant.category !== category || seen.has(variant.gene)) {
      continue;
    }

    seen.add(variant.gene);
    genes.push(variant);
  }

  return genes;
}

function buildCategorySentence(result) {
  if (result.proxyFor) {
    return `${result.gene} is shown here through a proxy marker for ${result.proxyFor}.`;
  }

  return `${result.gene} sits in the ${CATEGORY_COPY[result.category].shortLabel} group.`;
}

function getCompactGeneRole(gene) {
  return COMPACT_GENE_COPY[gene.gene]?.role ?? gene.geneRole;
}

function getCompactGeneMs(gene) {
  return COMPACT_GENE_COPY[gene.gene]?.ms ?? gene.msRelevance;
}

function buildDnaSnapshotNote(result) {
  if (result.proxyFor) {
    return `This marker is used here as a stand-in for ${result.proxyFor}, not as direct HLA typing.`;
  }

  if (result.rsid === "rs10191329") {
    return "This marker is followed more for severity and CNS-resilience research than for classic first-pass MS susceptibility alone.";
  }

  return "The highlighted copy or copies are the ones that match the research version at this marker.";
}

function renderSourceLink(item) {
  if (!item.source && !item.sourceUrl) {
    return "";
  }

  if (!item.sourceUrl) {
    return `<span class="source-tag">${escapeHtml(item.source)}</span>`;
  }

  return `<a class="source-link" href="${escapeHtml(
    item.sourceUrl,
  )}" target="_blank" rel="noreferrer noopener">${escapeHtml(item.source)}</a>`;
}

function buildRowResultText(result) {
  if (result.proxyFor) {
    switch (result.status) {
      case "match":
        return `This proxy marker shows the research version associated with ${result.proxyFor}. It is a stand-in for HLA typing, not a direct HLA allele call.`;
      case "partial_match":
        return `This proxy marker shows one copy of the research version associated with ${result.proxyFor}. It is a stand-in for HLA typing, not a direct HLA allele call.`;
      case "no_match":
        return `This proxy marker does not show the research version used as a stand-in for ${result.proxyFor}. This is still not the same as direct HLA typing.`;
      case "no_call":
        return `23andMe did not read this proxy marker clearly, so this viewer cannot estimate the ${result.proxyFor} signal here.`;
      case "missing_from_file":
        return `This export does not include the proxy marker used here for ${result.proxyFor}.`;
      default:
        return "";
    }
  }

  if (result.rsid === "rs10191329") {
    switch (result.status) {
      case "match":
        return "The A version appears on both copies at this severity-linked marker. In the main discovery paper, that pattern was associated on average with faster disability accrual, but later studies have not all agreed.";
      case "partial_match":
        return "One A copy appears at this severity-linked marker. This keeps it in the CNS-resilience category, but the strongest severity signal in the main paper was discussed for A-homozygous carriers.";
      case "no_match":
        return "This file does not show the A version highlighted in the main rs10191329 severity paper.";
      case "no_call":
        return "23andMe did not read this severity-linked marker clearly in this file, so it cannot be interpreted here.";
      case "missing_from_file":
        return "This export does not include rs10191329, so the viewer cannot compare this severity-linked marker.";
      default:
        return "";
    }
  }

  switch (result.status) {
    case "match":
      return "The research version appears on both copies at this marker. That makes it a stronger match inside this small list, but it still does not diagnose MS.";
    case "partial_match":
      return "The research version appears on one of the two copies at this marker. That is still a common kind of partial match in consumer DNA data.";
    case "no_match":
      return "This marker is present in your file, but not with the research version used for comparison.";
    case "no_call":
      return "23andMe did not read this marker clearly in this file, so there is nothing to compare here.";
    case "missing_from_file":
      return "This export does not include this marker, so the viewer cannot compare it.";
    default:
      return "";
  }
}

function formatStatus(status) {
  switch (status) {
    case "match":
      return "Found on both";
    case "partial_match":
      return "Found on one";
    case "no_match":
      return "Not found";
    case "no_call":
      return "Not readable";
    case "missing_from_file":
      return "Missing from file";
    default:
      return status;
  }
}

function formatCopySummary(result) {
  switch (result.status) {
    case "match":
      return "2 copies found in your file.";
    case "partial_match":
      return "1 copy found in your file.";
    case "no_match":
      return "0 copies found in your file.";
    case "no_call":
      return "The marker was present but not called.";
    case "missing_from_file":
      return "The marker was not included in this export.";
    default:
      return "—";
  }
}

function isCarrierStatus(status) {
  return status === "match" || status === "partial_match";
}

function uniqueValues(values) {
  return [...new Set(values)];
}

function joinNaturalLanguage(items) {
  if (items.length === 0) {
    return "";
  }

  if (items.length === 1) {
    return items[0];
  }

  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }

  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatMegabases(value) {
  return `${(value / 1000000).toFixed(1)} Mb`;
}

function buildSeverityMarkerSummary(result) {
  switch (result.status) {
    case "match":
      return "At rs10191329 near DYSF-ZNF638, the A version was found on both copies. This marker is followed more for MS severity and tissue resilience than for basic susceptibility.";
    case "partial_match":
      return "At rs10191329 near DYSF-ZNF638, one copy of the A version was found. It stays in the severity/CNS-resilience group, but it is still only one research signal.";
    case "no_match":
      return "At rs10191329 near DYSF-ZNF638, the A version from the main severity paper was not found in this file.";
    case "no_call":
      return "At rs10191329 near DYSF-ZNF638, the file did not read the marker clearly enough to compare.";
    case "missing_from_file":
      return "This file does not include rs10191329, a newer research marker that has been discussed more for MS severity and CNS resilience than for simple susceptibility.";
    default:
      return "";
  }
}

function getGraphCopyStates(status) {
  switch (status) {
    case "match":
      return ["found-strong", "found-strong"];
    case "partial_match":
      return ["found-soft", "copy-empty"];
    case "no_match":
      return ["copy-empty", "copy-empty"];
    case "no_call":
      return ["copy-unknown", "copy-unknown"];
    case "missing_from_file":
      return ["copy-missing", "copy-missing"];
    default:
      return ["copy-empty", "copy-empty"];
  }
}

function getChromosomePositionPercent(result, length) {
  if (!length) {
    return 50;
  }

  const raw = (result.genomePosition / length) * 100;
  return Math.min(98, Math.max(2, raw));
}

function setLoading(isLoading, message = "Parsing genome file…") {
  loadingText.textContent = message;
  loadingMask.hidden = !isLoading;
}

function waitForPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
