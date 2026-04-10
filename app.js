/* =============================================
   THE NEW BUILD ADVANTAGE™ — App Engine
   Tab 1: New Build vs Resale Calculator
   Tab 2: Build Quality Showdown
   PDF Generation via jsPDF
   ============================================= */

// ===== TAB NAVIGATION =====
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    document.querySelectorAll('.tab-content').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
  });
});

// ===== UTILITY FUNCTIONS =====
const $ = id => document.getElementById(id);
const num = id => parseFloat($(id)?.value) || 0;
const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
const fmtSigned = n => (n >= 0 ? '+' : '') + fmt(n);
const pct = n => n.toFixed(1) + '%';

// Robust PDF save that works in iframes and all browsers
function savePDF(doc, filename) {
  try {
    // Try opening in new tab first (most reliable in iframes)
    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    const newWin = window.open(blobUrl, '_blank');
    if (newWin) {
      // Also trigger download
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, 500);
      return;
    }
  } catch(e) { /* fall through */ }
  // Fallback: standard anchor download
  try {
    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    }, 1000);
  } catch(e2) {
    // Last resort: jsPDF built-in save
    doc.save(filename);
  }
}

function calcMonthlyPayment(principal, annualRate, years = 30) {
  if (principal <= 0 || annualRate <= 0) return 0;
  const r = annualRate / 100 / 12;
  const n = years * 12;
  return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

// ===== BUILD QUALITY SHOWDOWN CATEGORIES =====
const SHOWDOWN_CATEGORIES = [
  {
    name: 'Exterior Shell',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
    features: [
      { id: 'roofing', name: 'Roofing Material', costImpact: { low: 18000, mid: 8000, high: 0 }, desc: '25-yr shingle / 30-yr / 50-yr' },
      { id: 'exterior', name: 'Exterior Cladding', costImpact: { low: 12000, mid: 5000, high: 0 }, desc: 'Vinyl / fiber cement / brick' },
      { id: 'windows', name: 'Windows', costImpact: { low: 6000, mid: 2500, high: 0 }, desc: 'Double pane / Low-E / Triple pane' },
      { id: 'extDoors', name: 'Exterior Doors', costImpact: { low: 3000, mid: 1200, high: 0 }, desc: 'Hollow / solid / fiberglass insulated' },
      { id: 'gutters', name: 'Gutters & Drainage', costImpact: { low: 2000, mid: 800, high: 0 }, desc: 'Standard / seamless / guards included' },
    ]
  },
  {
    name: 'Structure & Framing',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    features: [
      { id: 'framing', name: 'Framing Lumber', costImpact: { low: 3000, mid: 1500, high: 0 }, desc: 'Standard / engineered (LVL)' },
      { id: 'floorSys', name: 'Floor System', costImpact: { low: 4000, mid: 1500, high: 0 }, desc: 'Traditional joist / engineered I-joist' },
      { id: 'wallThick', name: 'Wall Thickness', costImpact: { low: 5000, mid: 2000, high: 0 }, desc: '2x4 / 2x6 framing' },
      { id: 'subfloor', name: 'Subfloor', costImpact: { low: 2500, mid: 1000, high: 0 }, desc: 'Plywood / AdvanTech / glued & screwed' },
    ]
  },
  {
    name: 'Insulation & Energy',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z"/></svg>',
    features: [
      { id: 'wallInsR', name: 'Wall Insulation R-Value', costImpact: { low: 4800, mid: 2400, high: 0 }, desc: 'R-13 / R-19 / R-21+' },
      { id: 'atticInsR', name: 'Attic Insulation R-Value', costImpact: { low: 6000, mid: 3000, high: 0 }, desc: 'R-30 / R-38 / R-49+' },
      { id: 'insType', name: 'Insulation Type', costImpact: { low: 5500, mid: 2200, high: 0 }, desc: 'Blown fiberglass / spray foam' },
      { id: 'airSeal', name: 'Air Sealing', costImpact: { low: 4000, mid: 1800, high: 0 }, desc: 'Standard / enhanced / blower-door tested' },
      { id: 'energyCert', name: 'Energy Certification', costImpact: { low: 3600, mid: 1500, high: 0 }, desc: 'None / Energy Star / HERS rated' },
      { id: 'crawlEnc', name: 'Crawl Space Encapsulation', costImpact: { low: 3500, mid: 1500, high: 0 }, desc: 'Open / vented / fully encapsulated' },
    ]
  },
  {
    name: 'Mechanical Systems',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>',
    features: [
      { id: 'hvacTier', name: 'HVAC Brand Tier', costImpact: { low: 10000, mid: 4000, high: 0 }, desc: 'Builder-grade / mid / premium' },
      { id: 'hvacSeer', name: 'HVAC SEER Rating', costImpact: { low: 7200, mid: 3600, high: 0 }, desc: '14 SEER / 16 / 18+ SEER' },
      { id: 'hvacWarr', name: 'HVAC Warranty', costImpact: { low: 4000, mid: 2000, high: 0 }, desc: '5yr / 10yr parts / 10yr labor' },
      { id: 'waterHeat', name: 'Water Heater Type', costImpact: { low: 4500, mid: 2000, high: 0 }, desc: 'Standard tank / tankless / hybrid' },
      { id: 'elecPanel', name: 'Electrical Panel', costImpact: { low: 3000, mid: 1200, high: 0 }, desc: '100A / 200A / EV-ready' },
      { id: 'plumbing', name: 'Plumbing Material', costImpact: { low: 3500, mid: 1500, high: 0 }, desc: 'PVC / PEX / copper' },
    ]
  },
  {
    name: 'Kitchen & Interior Finishes',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><rect x="14" y="3" width="7" height="7" rx="1"/></svg>',
    features: [
      { id: 'cabinets', name: 'Cabinet Construction', costImpact: { low: 8000, mid: 3500, high: 0 }, desc: 'Thermofoil / MDF / solid wood' },
      { id: 'counters', name: 'Countertop Material', costImpact: { low: 6000, mid: 2500, high: 0 }, desc: 'Laminate / granite / quartz' },
      { id: 'appliances', name: 'Appliance Brand Tier', costImpact: { low: 5000, mid: 2000, high: 0 }, desc: 'Builder-grade / mid / premium' },
      { id: 'flooring', name: 'Flooring Type', costImpact: { low: 7000, mid: 3000, high: 0 }, desc: 'LVP / engineered / solid hardwood' },
      { id: 'intDoors', name: 'Interior Doors', costImpact: { low: 2500, mid: 1000, high: 0 }, desc: 'Hollow core / solid core' },
      { id: 'trim', name: 'Trim & Millwork', costImpact: { low: 2000, mid: 800, high: 0 }, desc: 'Finger-joint / MDF / solid wood' },
    ]
  },
  {
    name: 'Bathrooms',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16a1 1 0 011 1v3a4 4 0 01-4 4H7a4 4 0 01-4-4v-3a1 1 0 011-1z"/><path d="M6 12V5a2 2 0 012-2h3v2.25"/></svg>',
    features: [
      { id: 'bathTile', name: 'Tile Work', costImpact: { low: 4000, mid: 1500, high: 0 }, desc: 'Prefab surround / standard tile / custom' },
      { id: 'fixtures', name: 'Fixture Brand Tier', costImpact: { low: 3000, mid: 1200, high: 0 }, desc: 'Builder-grade / Moen / Kohler premium' },
      { id: 'exhaust', name: 'Exhaust Fans', costImpact: { low: 1500, mid: 600, high: 0 }, desc: 'Basic / humidity-sensing / Panasonic' },
    ]
  },
  {
    name: 'Warranty & Builder',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    features: [
      { id: 'warr1yr', name: '1-Year Workmanship Warranty', costImpact: { low: 2500, mid: 1000, high: 0 }, desc: 'No / limited / full' },
      { id: 'warr2yr', name: '2-Year Systems Warranty', costImpact: { low: 3500, mid: 1500, high: 0 }, desc: 'No / partial / full' },
      { id: 'warr10yr', name: '10-Year Structural Warranty', costImpact: { low: 12000, mid: 5000, high: 0 }, desc: 'No / builder-backed / 3rd party' },
      { id: 'bldrReputation', name: 'Builder Years in Market', costImpact: { low: 2000, mid: 800, high: 0 }, desc: '<5 yrs / 5-15 yrs / 15+ yrs' },
    ]
  },
  {
    name: 'Lot & Community',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    features: [
      { id: 'lotSize', name: 'Lot Size', costImpact: { low: 0, mid: 0, high: 0 }, desc: 'Below avg / average / above avg' },
      { id: 'landscaping', name: 'Landscaping Included', costImpact: { low: 5000, mid: 2500, high: 0 }, desc: 'None / basic seed / sod & irrigation' },
      { id: 'amenities', name: 'Community Amenities', costImpact: { low: 0, mid: 0, high: 0 }, desc: 'None / basic / pool, clubhouse, trails' },
    ]
  }
];

// ===== RENDER SHOWDOWN SCORING FORM =====
function renderScoringForm() {
  const container = $('scoringCategories');
  let html = '';
  SHOWDOWN_CATEGORIES.forEach(cat => {
    html += `<div class="scoring-category">
      <div class="scoring-category-title">${cat.icon} ${cat.name}</div>
      <div class="scoring-row-header"><span>Feature</span><span>Home A</span><span>Home B</span></div>`;
    cat.features.forEach(f => {
      html += `<div class="scoring-row">
        <span class="scoring-feature-name" title="${f.desc}">${f.name}</span>
        <select id="sd_a_${f.id}">
          <option value="0">—</option>
          <option value="1">1 - Basic</option>
          <option value="2">2 - Mid</option>
          <option value="3">3 - Premium</option>
        </select>
        <select id="sd_b_${f.id}">
          <option value="0">—</option>
          <option value="1">1 - Basic</option>
          <option value="2">2 - Mid</option>
          <option value="3">3 - Premium</option>
        </select>
      </div>`;
    });
    html += '</div>';
  });
  container.innerHTML = html;
}

renderScoringForm();

// ===== TAB 1: VS RESALE CALCULATION =====
$('vsResaleForm').addEventListener('submit', function(e) {
  e.preventDefault();
  calculateVsResale();
});

function calculateVsResale() {
  // Gather inputs
  const newPrice = num('newPrice');
  const resalePrice = num('resalePrice');
  const newSqft = num('newSqft') || 2200;
  const resaleSqft = num('resaleSqft') || 2000;
  const resaleYear = num('resaleYear') || 2005;
  const downPct = num('downPayment') / 100;
  const marketRate = num('marketRate');
  const closingCredit = num('closingCostCredit');
  const upgradeVal = num('upgradeValue');
  const lotWaiver = num('lotWaiver');
  const newHOA = num('newHOA');
  const resaleHOA = num('resaleHOA');
  const newTaxes = num('newTaxes') || Math.round(newPrice * 0.0108);
  const resaleTaxes = num('resaleTaxes') || Math.round(resalePrice * 0.0108);
  const resaleRepairs = num('resaleRepairs');
  const years = parseInt($('comparisonYears').value);
  const buydownType = $('rateBuydownType').value;
  const permPts = num('permanentBuydownPts');
  const warrantyType = $('warrantyType').value;
  const roofAge = $('roofAge').value;
  const hvacAge = $('hvacAge').value;

  // Loan calcs
  const newDown = newPrice * downPct;
  const resaleDown = resalePrice * downPct;
  const newLoan = newPrice - newDown;
  const resaleLoan = resalePrice - resaleDown;

  // Rate buydown year 1
  let newRateYr1 = marketRate;
  let newRateYr2 = marketRate;
  let newRateYr3 = marketRate;
  let buydownSavingsDesc = '';

  if (buydownType === '2-1') {
    newRateYr1 = marketRate - 2;
    newRateYr2 = marketRate - 1;
    buydownSavingsDesc = '2/1 Temporary Buydown';
  } else if (buydownType === '1-0') {
    newRateYr1 = marketRate - 1;
    buydownSavingsDesc = '1/0 Temporary Buydown';
  } else if (buydownType === '3-2-1') {
    newRateYr1 = marketRate - 3;
    newRateYr2 = marketRate - 2;
    newRateYr3 = marketRate - 1;
    buydownSavingsDesc = '3/2/1 Temporary Buydown';
  } else if (buydownType === 'permanent') {
    newRateYr1 = marketRate - permPts;
    newRateYr2 = newRateYr1;
    newRateYr3 = newRateYr1;
    buydownSavingsDesc = `Permanent ${permPts}pt Buydown`;
  }

  // Monthly payments by year
  const newPayYr1 = calcMonthlyPayment(newLoan, Math.max(newRateYr1, 0.5));
  const newPayYr2 = calcMonthlyPayment(newLoan, Math.max(newRateYr2, 0.5));
  const newPayYr3 = calcMonthlyPayment(newLoan, Math.max(newRateYr3, 0.5));
  const newPayFull = calcMonthlyPayment(newLoan, marketRate);
  const resalePay = calcMonthlyPayment(resaleLoan, marketRate);

  const monthlySavingsYr1 = resalePay - newPayYr1;

  // Total mortgage payments over comparison period
  let newTotalMortgage = 0;
  for (let yr = 1; yr <= years; yr++) {
    if (buydownType === '3-2-1') {
      if (yr === 1) newTotalMortgage += newPayYr1 * 12;
      else if (yr === 2) newTotalMortgage += newPayYr2 * 12;
      else if (yr === 3) newTotalMortgage += newPayYr3 * 12;
      else newTotalMortgage += newPayFull * 12;
    } else if (buydownType === '2-1') {
      if (yr === 1) newTotalMortgage += newPayYr1 * 12;
      else if (yr === 2) newTotalMortgage += newPayYr2 * 12;
      else newTotalMortgage += newPayFull * 12;
    } else if (buydownType === '1-0') {
      if (yr === 1) newTotalMortgage += newPayYr1 * 12;
      else newTotalMortgage += newPayFull * 12;
    } else if (buydownType === 'permanent') {
      newTotalMortgage += newPayYr1 * 12;
    } else {
      newTotalMortgage += newPayFull * 12;
    }
  }
  const resaleTotalMortgage = resalePay * 12 * years;

  // Maintenance/repair estimates (resale based on age)
  const currentYear = new Date().getFullYear();
  const homeAge = currentYear - resaleYear;
  let maintenancePerSqftPerYear;
  if (resaleYear < 2000) maintenancePerSqftPerYear = 1.50;
  else if (resaleYear < 2015) maintenancePerSqftPerYear = 1.00;
  else maintenancePerSqftPerYear = 0.50;

  const resaleAnnualMaint = resaleSqft * maintenancePerSqftPerYear;
  const newAnnualMaint = 0; // Warranty years
  let resaleTotalMaint = 0;
  let newTotalMaint = 0;
  for (let yr = 1; yr <= years; yr++) {
    resaleTotalMaint += resaleAnnualMaint;
    // New construction: $0 yr 1-2, then minimal
    if (yr > 2) newTotalMaint += newSqft * 0.25;
  }
  resaleTotalMaint += resaleRepairs; // Year 1 known repairs

  // Energy savings estimate
  let energyPctHigher;
  if (resaleYear < 2000) energyPctHigher = 0.35;
  else if (resaleYear < 2012) energyPctHigher = 0.20;
  else energyPctHigher = 0.08;

  const baseMonthlyUtility = 140 * (newSqft / 2000);
  const resaleMonthlyUtility = baseMonthlyUtility * (1 + energyPctHigher);
  const monthlyEnergySavings = resaleMonthlyUtility - baseMonthlyUtility;
  const totalEnergySavings = monthlyEnergySavings * 12 * years;

  // Warranty value
  let warrantyValue = 0;
  let warrantyBreakdown = {};
  if (warrantyType === 'standard') {
    warrantyBreakdown = { '1-Year Workmanship': 2500, '2-Year Systems': 3500, '10-Year Structural': 10000 };
    warrantyValue = 16000;
  } else if (warrantyType === 'enhanced') {
    warrantyBreakdown = { '2-Year Workmanship': 4000, '5-Year Systems': 6000, '10-Year Structural': 12000 };
    warrantyValue = 22000;
  } else if (warrantyType === 'limited') {
    warrantyBreakdown = { '1-Year Workmanship': 2500 };
    warrantyValue = 2500;
  }

  // Hidden costs for resale
  const hiddenCosts = [];
  // Roof
  const roofCosts = { new: 0, mid: 4000, old: 10000, critical: 18000 };
  if (roofCosts[roofAge] > 0) hiddenCosts.push({ label: 'Roof Repair/Replacement Risk', value: roofCosts[roofAge] });
  // HVAC
  const hvacCosts = { new: 0, mid: 2000, old: 6000, critical: 12000 };
  if (hvacCosts[hvacAge] > 0) hiddenCosts.push({ label: 'HVAC Repair/Replacement Risk', value: hvacCosts[hvacAge] });
  // General based on age
  if (homeAge > 15) hiddenCosts.push({ label: 'Plumbing/Electrical Updates', value: Math.round(homeAge * 200) });
  if (homeAge > 10) hiddenCosts.push({ label: 'Window Seals & Weatherization', value: Math.round(homeAge * 100) });

  const totalHiddenCosts = hiddenCosts.reduce((s, c) => s + c.value, 0);

  // HOA totals
  const newTotalHOA = newHOA * 12 * years;
  const resaleTotalHOA = resaleHOA * 12 * years;

  // Tax totals
  const newTotalTax = newTaxes * years;
  const resaleTotalTax = resaleTaxes * years;

  // Incentive stack
  const incentives = [];
  if (buydownType !== 'none') {
    const buydownDollarSavings = resaleTotalMortgage - newTotalMortgage;
    if (buydownDollarSavings > 0) incentives.push({ label: buydownSavingsDesc + ' (Interest Savings)', value: Math.round(buydownDollarSavings) });
  }
  if (closingCredit > 0) incentives.push({ label: 'Closing Cost Credit', value: closingCredit });
  if (upgradeVal > 0) incentives.push({ label: 'Upgrade Package Value', value: upgradeVal });
  if (lotWaiver > 0) incentives.push({ label: 'Lot Premium Waiver', value: lotWaiver });
  if (warrantyValue > 0) incentives.push({ label: 'Builder Warranty Value', value: warrantyValue });
  const totalIncentives = incentives.reduce((s, i) => s + i.value, 0);

  // TRUE COST CALCULATION
  const newTrueCost = newTotalMortgage + newTotalMaint + (baseMonthlyUtility * 12 * years) + newTotalHOA + newTotalTax + (newDown - closingCredit);
  const resaleTrueCost = resaleTotalMortgage + resaleTotalMaint + (resaleMonthlyUtility * 12 * years) + resaleTotalHOA + resaleTotalTax + resaleDown + totalHiddenCosts;
  const trueCostDiff = resaleTrueCost - newTrueCost;

  // ===== RENDER RESULTS =====
  $('vsResaleResults').style.display = 'block';
  $('vsResaleResults').scrollIntoView({ behavior: 'smooth', block: 'start' });

  const community = $('builderCommunity').value || 'New Construction';
  $('resultsSubhead').textContent = community + ' vs. Comparable Resale';
  $('heroMonthlySavings').textContent = fmt(monthlySavingsYr1) + '/mo';
  $('heroTrueCost').textContent = fmt(Math.abs(trueCostDiff));
  $('heroTrueCost').parentElement.querySelector('.hero-label').textContent =
    trueCostDiff >= 0 ? 'New Build Saves You' : 'Resale Saves You';
  $('heroTrueCostPeriod').textContent = 'Over ' + years + ' Years';
  $('heroIncentiveValue').textContent = fmt(totalIncentives);

  // Comparison table
  const tbody = $('comparisonBody');
  tbody.innerHTML = '';

  const rows = [
    { section: 'Monthly Costs' },
    { label: 'Mortgage Payment (Year 1)', newVal: fmt(newPayYr1), resaleVal: fmt(resalePay), diff: monthlySavingsYr1, perMonth: true },
    { label: 'Monthly HOA', newVal: fmt(newHOA), resaleVal: fmt(resaleHOA), diff: resaleHOA - newHOA, perMonth: true },
    { label: 'Est. Monthly Utilities', newVal: fmt(baseMonthlyUtility), resaleVal: fmt(resaleMonthlyUtility), diff: monthlyEnergySavings, perMonth: true },
    { section: years + '-Year Totals' },
    { label: 'Total Mortgage Payments', newVal: fmt(newTotalMortgage), resaleVal: fmt(resaleTotalMortgage), diff: resaleTotalMortgage - newTotalMortgage },
    { label: 'Total Maintenance & Repairs', newVal: fmt(newTotalMaint), resaleVal: fmt(resaleTotalMaint), diff: resaleTotalMaint - newTotalMaint },
    { label: 'Total Energy Costs', newVal: fmt(baseMonthlyUtility * 12 * years), resaleVal: fmt(resaleMonthlyUtility * 12 * years), diff: totalEnergySavings },
    { label: 'Total Property Taxes', newVal: fmt(newTotalTax), resaleVal: fmt(resaleTotalTax), diff: resaleTotalTax - newTotalTax },
    { label: 'Hidden Cost Exposure', newVal: '$0', resaleVal: fmt(totalHiddenCosts), diff: totalHiddenCosts },
    { section: 'Bottom Line' },
    { label: 'TRUE TOTAL COST', newVal: fmt(newTrueCost), resaleVal: fmt(resaleTrueCost), diff: trueCostDiff, bold: true },
  ];

  rows.forEach(row => {
    const tr = document.createElement('tr');
    if (row.section) {
      tr.className = 'section-header';
      tr.innerHTML = `<td colspan="4">${row.section}</td>`;
    } else {
      const diffClass = row.diff > 0 ? 'positive' : row.diff < 0 ? 'negative' : '';
      const diffText = row.diff === 0 ? '—' : (row.diff > 0 ? 'Save ' : '-') + fmt(Math.abs(row.diff)) + (row.perMonth ? '/mo' : '');
      const style = row.bold ? 'font-weight:700;' : '';
      tr.innerHTML = `<td style="${style}">${row.label}</td><td style="${style}">${row.newVal}</td><td style="${style}">${row.resaleVal}</td><td class="${diffClass}" style="${style}">${diffText}</td>`;
    }
    tbody.appendChild(tr);
  });

  // Hidden costs
  const hcGrid = $('hiddenCostsGrid');
  hcGrid.innerHTML = '';
  if (hiddenCosts.length > 0) {
    $('hiddenCostsSection').style.display = 'block';
    hiddenCosts.forEach(c => {
      hcGrid.innerHTML += `<div class="cost-item"><span class="cost-item-label">${c.label}</span><span class="cost-item-value">${fmt(c.value)}</span></div>`;
    });
    // Add maintenance
    hcGrid.innerHTML += `<div class="cost-item"><span class="cost-item-label">Ongoing Maintenance (${years}yr)</span><span class="cost-item-value">${fmt(resaleTotalMaint)}</span></div>`;
  }

  // Incentives
  const incList = $('incentiveList');
  incList.innerHTML = '';
  incentives.forEach(i => {
    incList.innerHTML += `<div class="incentive-item"><span class="incentive-item-label">${i.label}</span><span class="incentive-item-value">${fmt(i.value)}</span></div>`;
  });
  $('incentiveTotalValue').textContent = fmt(totalIncentives);

  // Store for PDF
  window._tab1Data = {
    agentName: $('agentName').value,
    agentPhone: $('agentPhone').value,
    agentEmail: $('agentEmail').value,
    community,
    buyerNote: $('buyerNote').value,
    monthlySavingsYr1, trueCostDiff, totalIncentives, years,
    newPrice, resalePrice, newPayYr1, resalePay,
    newTotalMortgage, resaleTotalMortgage,
    newTotalMaint, resaleTotalMaint,
    totalEnergySavings, baseMonthlyUtility, resaleMonthlyUtility,
    newTotalTax, resaleTotalTax,
    totalHiddenCosts, hiddenCosts,
    warrantyValue, warrantyBreakdown, warrantyType,
    incentives, totalIncentives,
    newTrueCost, resaleTrueCost,
    newHOA, resaleHOA, newTotalHOA, resaleTotalHOA,
    rows
  };
}

// ===== TAB 2: BUILD QUALITY SHOWDOWN =====
$('showdownForm').addEventListener('submit', function(e) {
  e.preventDefault();
  calculateShowdown();
});

function calculateShowdown() {
  const homeAName = $('homeAName').value || 'Home A';
  const homeBName = $('homeBName').value || 'Home B';
  const homeAPrice = num('homeAPrice');
  const homeBPrice = num('homeBPrice');

  let totalMaxPoints = 0;
  let homeATotal = 0;
  let homeBTotal = 0;
  let homeACost10yr = 0;
  let homeBCost10yr = 0;
  const categoryResults = [];

  SHOWDOWN_CATEGORIES.forEach(cat => {
    let catAScore = 0;
    let catBScore = 0;
    let catMaxPts = 0;
    let catACost = 0;
    let catBCost = 0;
    const featureResults = [];

    cat.features.forEach(f => {
      const aVal = parseInt($('sd_a_' + f.id)?.value) || 0;
      const bVal = parseInt($('sd_b_' + f.id)?.value) || 0;
      if (aVal > 0 || bVal > 0) {
        catMaxPts += 3;
        catAScore += aVal;
        catBScore += bVal;
        // Cost impact over 10 years
        const aCost = aVal === 1 ? f.costImpact.low : aVal === 2 ? f.costImpact.mid : f.costImpact.high;
        const bCost = bVal === 1 ? f.costImpact.low : bVal === 2 ? f.costImpact.mid : f.costImpact.high;
        catACost += aCost;
        catBCost += bCost;
        featureResults.push({ name: f.name, aScore: aVal, bScore: bVal });
      }
    });

    if (catMaxPts > 0) {
      totalMaxPoints += catMaxPts;
      homeATotal += catAScore;
      homeBTotal += catBScore;
      homeACost10yr += catACost;
      homeBCost10yr += catBCost;
      categoryResults.push({
        name: cat.name,
        icon: cat.icon,
        aScore: catAScore,
        bScore: catBScore,
        maxPts: catMaxPts,
        features: featureResults
      });
    }
  });

  // Normalize to 100-point scale
  const maxPossible = totalMaxPoints || 1;
  const homeAScoreNorm = Math.round((homeATotal / maxPossible) * 100);
  const homeBScoreNorm = Math.round((homeBTotal / maxPossible) * 100);

  // Price per quality point
  const homeAPPQP = homeAScoreNorm > 0 ? Math.round(homeAPrice / homeAScoreNorm) : 0;
  const homeBPPQP = homeBScoreNorm > 0 ? Math.round(homeBPrice / homeBScoreNorm) : 0;

  // Determine winner by price per quality point (lower is better)
  let winner = '';
  let winnerSub = '';
  if (homeAPPQP > 0 && homeBPPQP > 0) {
    if (homeAPPQP < homeBPPQP) {
      winner = homeAName;
      winnerSub = fmt(homeAPPQP) + ' per quality point';
    } else if (homeBPPQP < homeAPPQP) {
      winner = homeBName;
      winnerSub = fmt(homeBPPQP) + ' per quality point';
    } else {
      winner = 'TIE';
      winnerSub = 'Equal value per dollar';
    }
  }

  // 10-year cost difference
  const costDiff10yr = homeACost10yr - homeBCost10yr;
  const priceDiff = Math.abs(homeAPrice - homeBPrice);
  // Break-even year
  let breakevenYear = null;
  if (costDiff10yr !== 0 && priceDiff > 0) {
    const annualSavings = Math.abs(costDiff10yr) / 10;
    if (annualSavings > 0) {
      breakevenYear = Math.ceil(priceDiff / annualSavings);
      if (breakevenYear > 30) breakevenYear = null;
    }
  }

  // ===== RENDER SHOWDOWN RESULTS =====
  $('showdownResults').style.display = 'block';
  $('showdownResults').scrollIntoView({ behavior: 'smooth', block: 'start' });

  $('sdResultsSubhead').textContent = homeAName + ' vs. ' + homeBName;
  $('heroHomeALabel').textContent = homeAName;
  $('heroHomeBLabel').textContent = homeBName;
  $('heroHomeAScore').textContent = homeAScoreNorm + '/100';
  $('heroHomeBScore').textContent = homeBScoreNorm + '/100';
  $('heroHomeAPPQP').textContent = fmt(homeAPPQP) + ' per quality point';
  $('heroHomeBPPQP').textContent = fmt(homeBPPQP) + ' per quality point';
  $('heroWinner').textContent = winner;
  $('heroWinnerSub').textContent = winnerSub;

  // Category breakdown
  const breakdown = $('showdownBreakdown');
  breakdown.innerHTML = '<h3 style="font-family:var(--font-display);font-size:22px;letter-spacing:1.5px;margin-bottom:16px;">Category Breakdown</h3>';

  categoryResults.forEach((cat, idx) => {
    const catWinner = cat.aScore > cat.bScore ? 'a-wins' : cat.bScore > cat.aScore ? 'b-wins' : 'tie';
    const catWinnerText = cat.aScore > cat.bScore ? 'A Wins' : cat.bScore > cat.aScore ? 'B Wins' : 'Tie';

    let html = `<div class="showdown-category">
      <div class="showdown-cat-header" onclick="this.nextElementSibling.classList.toggle('open')">
        <span class="showdown-cat-title">${cat.name}</span>
        <span class="showdown-cat-scores">
          <span class="score-a">${homeAName}: ${cat.aScore}/${cat.maxPts}</span>
          <span class="score-b">${homeBName}: ${cat.bScore}/${cat.maxPts}</span>
          <span class="winner-badge ${catWinner}">${catWinnerText}</span>
        </span>
      </div>
      <div class="showdown-cat-details${idx === 0 ? ' open' : ''}">`;

    cat.features.forEach(f => {
      const aClass = f.aScore >= 3 ? 'high' : f.aScore <= 1 ? 'low' : 'mid';
      const bClass = f.bScore >= 3 ? 'high' : f.bScore <= 1 ? 'low' : 'mid';
      html += `<div class="showdown-feature-row">
        <span class="feature-name">${f.name}</span>
        <span class="feature-score ${aClass}">${f.aScore}/3</span>
        <span class="feature-score ${bClass}">${f.bScore}/3</span>
      </div>`;
    });
    html += '</div></div>';
    breakdown.innerHTML += html;
  });

  // 10-Year projection
  $('projectionSection').style.display = 'block';
  const projGrid = $('projectionGrid');
  projGrid.innerHTML = '';

  projGrid.innerHTML += `<div class="projection-item"><span class="projection-item-label">${homeAName} Est. 10-Yr Maintenance</span><span class="projection-item-value">${fmt(homeACost10yr)}</span></div>`;
  projGrid.innerHTML += `<div class="projection-item"><span class="projection-item-label">${homeBName} Est. 10-Yr Maintenance</span><span class="projection-item-value">${fmt(homeBCost10yr)}</span></div>`;

  const savingsAmt = Math.abs(costDiff10yr);
  const savingsHome = costDiff10yr > 0 ? homeBName : homeAName;
  projGrid.innerHTML += `<div class="projection-item savings"><span class="projection-item-label">${savingsHome} Saves You Over 10 Years</span><span class="projection-item-value">${fmt(savingsAmt)}</span></div>`;

  $('projectionSavings').textContent = fmt(savingsAmt) + ' (' + savingsHome + ')';

  if (breakevenYear && breakevenYear <= 20) {
    $('breakevenText').textContent = `The higher-quality home's superior build is projected to pay for its price premium by Year ${breakevenYear}, making the price difference effectively disappear.`;
  } else {
    $('breakevenText').textContent = '';
  }

  // Store for PDF
  window._tab2Data = {
    agentName: $('sd_agentName').value,
    agentPhone: $('sd_agentPhone').value,
    agentEmail: $('sd_agentEmail').value,
    homeAName, homeBName, homeAPrice, homeBPrice,
    homeAScoreNorm, homeBScoreNorm,
    homeAPPQP, homeBPPQP,
    winner, winnerSub,
    categoryResults,
    homeACost10yr, homeBCost10yr,
    costDiff10yr, breakevenYear,
    savingsAmt, savingsHome
  };
}


// ===== PDF GENERATION =====
function getGradeFromScore(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function getGradeColor(grade) {
  const colors = { A: [46,125,50], B: [85,139,47], C: [249,168,37], D: [230,81,0], F: [198,40,40] };
  return colors[grade] || [100,100,100];
}

$('downloadPdfTab1')?.addEventListener('click', generateTab1PDF);
$('downloadPdfTab2')?.addEventListener('click', generateTab2PDF);

function generateTab1PDF() {
  const d = window._tab1Data;
  if (!d) return alert('Please calculate results first.');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'letter');
  const W = 215.9;
  const gold = [197, 169, 94];
  const black = [0, 0, 0];
  const white = [255, 255, 255];
  const gray = [100, 100, 100];
  const darkGray = [50, 50, 50];
  const lightGray = [240, 240, 237];
  let y = 0;

  // ===== PAGE 1: EXECUTIVE SUMMARY =====
  // Header bar
  doc.setFillColor(...black);
  doc.rect(0, 0, W, 30, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 30, W, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...white);
  doc.text('THE NEW BUILD ADVANTAGE', 15, 14);
  doc.setFontSize(9);
  doc.setTextColor(...gold);
  doc.text('REALTY ONE GROUP RESULTS', 15, 22);

  // Report date
  doc.setFontSize(8);
  doc.setTextColor(...white);
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.text(today, W - 15, 14, { align: 'right' });

  // Agent info
  if (d.agentName) {
    doc.setFontSize(8);
    doc.text('Prepared by: ' + d.agentName, W - 15, 20, { align: 'right' });
    const contactParts = [d.agentPhone, d.agentEmail].filter(Boolean);
    if (contactParts.length) doc.text(contactParts.join(' | '), W - 15, 25, { align: 'right' });
  }

  y = 42;
  // Title
  doc.setFontSize(16);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text(d.community + ' vs. The Resale Market', W / 2, y, { align: 'center' });
  y += 10;

  // Buyer note
  if (d.buyerNote) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(...gray);
    doc.text('"' + d.buyerNote + '"', W / 2, y, { align: 'center' });
    y += 8;
  }

  // Three hero boxes
  const boxW = 55;
  const boxH = 30;
  const boxGap = 8;
  const boxStartX = (W - (boxW * 3 + boxGap * 2)) / 2;

  // Box 1 - Monthly Savings
  doc.setFillColor(...lightGray);
  doc.roundedRect(boxStartX, y, boxW, boxH, 3, 3, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.setFont('helvetica', 'normal');
  doc.text('MONTHLY PAYMENT SAVINGS', boxStartX + boxW/2, y + 8, { align: 'center' });
  doc.setFontSize(16);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text(fmt(d.monthlySavingsYr1) + '/mo', boxStartX + boxW/2, y + 20, { align: 'center' });

  // Box 2 - True Cost (gold accent)
  const box2X = boxStartX + boxW + boxGap;
  doc.setFillColor(...black);
  doc.roundedRect(box2X, y, boxW, boxH, 3, 3, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gold);
  doc.setFont('helvetica', 'normal');
  doc.text(d.trueCostDiff >= 0 ? 'NEW BUILD SAVES YOU' : 'RESALE SAVES YOU', box2X + boxW/2, y + 8, { align: 'center' });
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(fmt(Math.abs(d.trueCostDiff)), box2X + boxW/2, y + 20, { align: 'center' });
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Over ' + d.years + ' Years', box2X + boxW/2, y + 27, { align: 'center' });

  // Box 3 - Incentive Value
  const box3X = box2X + boxW + boxGap;
  doc.setFillColor(...lightGray);
  doc.roundedRect(box3X, y, boxW, boxH, 3, 3, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.setFont('helvetica', 'normal');
  doc.text('TOTAL INCENTIVE VALUE', box3X + boxW/2, y + 8, { align: 'center' });
  doc.setFontSize(16);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text(fmt(d.totalIncentives), box3X + boxW/2, y + 20, { align: 'center' });

  y += boxH + 12;

  // ===== COMPARISON TABLE =====
  doc.setFontSize(11);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text('Side-by-Side Comparison', 15, y);
  y += 6;

  // Table header
  doc.setFillColor(...black);
  doc.rect(15, y, W - 30, 7, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...white);
  doc.setFont('helvetica', 'bold');
  doc.text('CATEGORY', 18, y + 5);
  doc.setTextColor(...gold);
  doc.text('NEW CONSTRUCTION', 90, y + 5);
  doc.setTextColor(...white);
  doc.text('RESALE HOME', 135, y + 5);
  doc.text('DIFFERENCE', 175, y + 5);
  y += 7;

  doc.setFontSize(7);
  d.rows.forEach(row => {
    if (y > 255) {
      doc.addPage();
      y = 20;
    }
    if (row.section) {
      doc.setFillColor(253, 249, 235);
      doc.rect(15, y, W - 30, 6, 'F');
      doc.setTextColor(...gold);
      doc.setFont('helvetica', 'bold');
      doc.text(row.section.toUpperCase(), 18, y + 4.2);
      y += 6;
    } else {
      if (d.rows.indexOf(row) % 2 === 0) {
        doc.setFillColor(248, 248, 246);
        doc.rect(15, y, W - 30, 6, 'F');
      }
      doc.setFont('helvetica', row.bold ? 'bold' : 'normal');
      doc.setTextColor(...darkGray);
      doc.text(row.label, 18, y + 4.2);
      doc.text(row.newVal, 95, y + 4.2);
      doc.text(row.resaleVal, 140, y + 4.2);
      const diffText = row.diff === 0 ? '—' : (row.diff > 0 ? 'Save ' : '-') + fmt(Math.abs(row.diff)) + (row.perMonth ? '/mo' : '');
      doc.setTextColor(row.diff > 0 ? 46 : row.diff < 0 ? 198 : 100, row.diff > 0 ? 125 : row.diff < 0 ? 40 : 100, row.diff > 0 ? 50 : row.diff < 0 ? 40 : 100);
      doc.text(diffText, 178, y + 4.2);
      y += 6;
    }
  });

  y += 8;

  // ===== PAGE 2: HIDDEN COSTS + INCENTIVES =====
  if (y > 200) { doc.addPage(); y = 20; }

  if (d.hiddenCosts.length > 0) {
    doc.setFontSize(11);
    doc.setTextColor(...black);
    doc.setFont('helvetica', 'bold');
    doc.text('Hidden Cost Deep Dive', 15, y);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...gray);
    y += 5;
    doc.text('Estimated costs in a resale home that do not exist in new construction.', 15, y);
    y += 6;

    d.hiddenCosts.forEach(c => {
      doc.setFillColor(255, 235, 235);
      doc.roundedRect(15, y, W - 30, 7, 2, 2, 'F');
      doc.setDrawColor(198, 40, 40);
      doc.line(15, y, 15, y + 7);
      doc.setTextColor(...darkGray);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(c.label, 20, y + 5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(198, 40, 40);
      doc.text(fmt(c.value), W - 20, y + 5, { align: 'right' });
      y += 9;
    });
    y += 6;
  }

  // Incentive Stack
  if (d.incentives.length > 0) {
    if (y > 220) { doc.addPage(); y = 20; }
    doc.setFontSize(11);
    doc.setTextColor(...black);
    doc.setFont('helvetica', 'bold');
    doc.text('Builder Incentive Stack', 15, y);
    y += 8;

    d.incentives.forEach(i => {
      doc.setFillColor(253, 249, 235);
      doc.roundedRect(15, y, W - 30, 7, 2, 2, 'F');
      doc.setDrawColor(...gold);
      doc.line(15, y, 15, y + 7);
      doc.setTextColor(...darkGray);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(i.label, 20, y + 5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...gold);
      doc.text(fmt(i.value), W - 20, y + 5, { align: 'right' });
      y += 9;
    });

    // Total bar
    y += 2;
    doc.setFillColor(...black);
    doc.roundedRect(15, y, W - 30, 10, 3, 3, 'F');
    doc.setFontSize(10);
    doc.setTextColor(...gold);
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL INCENTIVE VALUE', 22, y + 7);
    doc.text(fmt(d.totalIncentives), W - 22, y + 7, { align: 'right' });
    y += 16;
  }

  // Warranty
  if (d.warrantyValue > 0 && d.warrantyBreakdown) {
    if (y > 230) { doc.addPage(); y = 20; }
    doc.setFontSize(11);
    doc.setTextColor(...black);
    doc.setFont('helvetica', 'bold');
    doc.text('Warranty Protection Value', 15, y);
    y += 8;

    Object.entries(d.warrantyBreakdown).forEach(([label, val]) => {
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...darkGray);
      doc.text('• ' + label, 20, y);
      doc.setFont('helvetica', 'bold');
      doc.text(fmt(val), W - 20, y, { align: 'right' });
      y += 6;
    });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...gold);
    doc.text('Total warranty value: ' + fmt(d.warrantyValue), 20, y + 2);
    y += 10;
  }

  // Footer on last page
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFillColor(...black);
    doc.rect(0, 272 - 3, W, 10, 'F');
    doc.setFillColor(...gold);
    doc.rect(0, 272 - 3, W, 1.5, 'F');
    doc.setFontSize(7);
    doc.setTextColor(...gold);
    doc.text('The New Build Advantage™ | Realty ONE Group Results', W / 2, 276, { align: 'center' });
    doc.setTextColor(150, 150, 150);
    doc.text('Page ' + i + ' of ' + pageCount, W - 15, 276, { align: 'right' });
    doc.setFontSize(5.5);
    doc.setTextColor(150, 150, 150);
    doc.text('Estimates for educational purposes only. Consult a licensed professional for specific financial advice.', W / 2, 272 - 5, { align: 'center' });
  }

  const filename = 'New-Build-Advantage_' + (d.community || 'Report').replace(/\s+/g, '-') + '.pdf';
  savePDF(doc, filename);
}

function generateTab2PDF() {
  const d = window._tab2Data;
  if (!d) return alert('Please run the showdown first.');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'letter');
  const W = 215.9;
  const gold = [197, 169, 94];
  const black = [0, 0, 0];
  const white = [255, 255, 255];
  const gray = [100, 100, 100];
  const darkGray = [50, 50, 50];
  const green = [46, 125, 50];
  const red = [198, 40, 40];
  let y = 0;

  // Header
  doc.setFillColor(...black);
  doc.rect(0, 0, W, 30, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 30, W, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...white);
  doc.text('BUILD QUALITY SHOWDOWN', 15, 14);
  doc.setFontSize(9);
  doc.setTextColor(...gold);
  doc.text('REALTY ONE GROUP RESULTS', 15, 22);

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.setFontSize(8);
  doc.setTextColor(...white);
  doc.text(today, W - 15, 14, { align: 'right' });
  if (d.agentName) {
    doc.text('Prepared by: ' + d.agentName, W - 15, 20, { align: 'right' });
    const contactParts = [d.agentPhone, d.agentEmail].filter(Boolean);
    if (contactParts.length) doc.text(contactParts.join(' | '), W - 15, 25, { align: 'right' });
  }

  y = 42;
  doc.setFontSize(14);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text(d.homeAName + ' vs. ' + d.homeBName, W / 2, y, { align: 'center' });
  y += 12;

  // Score cards
  const cardW = 55;
  const cardH = 34;
  const cardGap = 8;
  const cardStartX = (W - (cardW * 3 + cardGap * 2)) / 2;

  // Card A
  doc.setFillColor(245, 245, 243);
  doc.roundedRect(cardStartX, y, cardW, cardH, 3, 3, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.setFont('helvetica', 'bold');
  const labelA = d.homeAName.length > 18 ? d.homeAName.substring(0, 18) + '...' : d.homeAName;
  doc.text(labelA.toUpperCase(), cardStartX + cardW/2, y + 8, { align: 'center' });
  doc.setFontSize(20);
  doc.setTextColor(...black);
  doc.text(d.homeAScoreNorm + '/100', cardStartX + cardW/2, y + 20, { align: 'center' });
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.setFont('helvetica', 'normal');
  doc.text(fmt(d.homeAPPQP) + ' per quality pt', cardStartX + cardW/2, y + 28, { align: 'center' });

  // Winner card
  const card2X = cardStartX + cardW + cardGap;
  doc.setFillColor(...black);
  doc.roundedRect(card2X, y, cardW, cardH, 3, 3, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gold);
  doc.setFont('helvetica', 'bold');
  doc.text('WINNER', card2X + cardW/2, y + 8, { align: 'center' });
  doc.setFontSize(14);
  const winLabel = d.winner.length > 16 ? d.winner.substring(0, 16) + '...' : d.winner;
  doc.text(winLabel, card2X + cardW/2, y + 19, { align: 'center' });
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.text(d.winnerSub, card2X + cardW/2, y + 27, { align: 'center' });

  // Card B
  const card3X = card2X + cardW + cardGap;
  doc.setFillColor(245, 245, 243);
  doc.roundedRect(card3X, y, cardW, cardH, 3, 3, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.setFont('helvetica', 'bold');
  const labelB = d.homeBName.length > 18 ? d.homeBName.substring(0, 18) + '...' : d.homeBName;
  doc.text(labelB.toUpperCase(), card3X + cardW/2, y + 8, { align: 'center' });
  doc.setFontSize(20);
  doc.setTextColor(...black);
  doc.text(d.homeBScoreNorm + '/100', card3X + cardW/2, y + 20, { align: 'center' });
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.setFont('helvetica', 'normal');
  doc.text(fmt(d.homeBPPQP) + ' per quality pt', card3X + cardW/2, y + 28, { align: 'center' });

  y += cardH + 14;

  // Category table
  doc.setFontSize(11);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text('Category Scorecard', 15, y);
  y += 6;

  // Table header
  doc.setFillColor(...black);
  doc.rect(15, y, W - 30, 7, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...white);
  doc.setFont('helvetica', 'bold');
  doc.text('CATEGORY', 18, y + 5);
  doc.text(labelA.toUpperCase(), 105, y + 5);
  doc.text(labelB.toUpperCase(), 145, y + 5);
  doc.text('WINNER', 180, y + 5);
  y += 7;

  d.categoryResults.forEach((cat, idx) => {
    if (y > 250) { doc.addPage(); y = 20; }
    if (idx % 2 === 0) {
      doc.setFillColor(248, 248, 246);
      doc.rect(15, y, W - 30, 6, 'F');
    }
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkGray);
    doc.text(cat.name, 18, y + 4.3);
    doc.setFont('helvetica', 'normal');
    doc.text(cat.aScore + '/' + cat.maxPts, 110, y + 4.3);
    doc.text(cat.bScore + '/' + cat.maxPts, 150, y + 4.3);
    const catWin = cat.aScore > cat.bScore ? labelA : cat.bScore > cat.aScore ? labelB : 'Tie';
    const winColor = cat.aScore > cat.bScore ? darkGray : cat.bScore > cat.aScore ? gold : gray;
    doc.setTextColor(...winColor);
    doc.setFont('helvetica', 'bold');
    doc.text(catWin, 182, y + 4.3);
    y += 6;

    // Feature details
    cat.features.forEach(f => {
      if (y > 255) { doc.addPage(); y = 20; }
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...gray);
      doc.text('    ' + f.name, 18, y + 4);
      const aColor = f.aScore >= 3 ? green : f.aScore <= 1 ? red : gray;
      const bColor = f.bScore >= 3 ? green : f.bScore <= 1 ? red : gray;
      doc.setTextColor(...aColor);
      doc.text(f.aScore + '/3', 113, y + 4);
      doc.setTextColor(...bColor);
      doc.text(f.bScore + '/3', 153, y + 4);
      y += 5;
    });
    y += 2;
  });

  y += 6;

  // 10-Year Projection
  if (y > 210) { doc.addPage(); y = 20; }
  doc.setFontSize(11);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.text('10-Year Cost Projection', 15, y);
  y += 8;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...darkGray);
  doc.text(d.homeAName + ' Estimated 10-Yr Maintenance:', 20, y);
  doc.setFont('helvetica', 'bold');
  doc.text(fmt(d.homeACost10yr), W - 20, y, { align: 'right' });
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.text(d.homeBName + ' Estimated 10-Yr Maintenance:', 20, y);
  doc.setFont('helvetica', 'bold');
  doc.text(fmt(d.homeBCost10yr), W - 20, y, { align: 'right' });
  y += 8;

  // Savings bar
  doc.setFillColor(...black);
  doc.roundedRect(15, y, W - 30, 10, 3, 3, 'F');
  doc.setFontSize(9);
  doc.setTextColor(...gold);
  doc.setFont('helvetica', 'bold');
  doc.text(d.savingsHome.toUpperCase() + ' SAVES YOU', 22, y + 7);
  doc.text(fmt(d.savingsAmt), W - 22, y + 7, { align: 'right' });
  y += 14;

  if (d.breakevenYear && d.breakevenYear <= 20) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(...gold);
    const beText = 'The superior build quality pays for its price premium by Year ' + d.breakevenYear + '.';
    doc.text(beText, W / 2, y, { align: 'center' });
  }

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFillColor(...black);
    doc.rect(0, 272 - 3, W, 10, 'F');
    doc.setFillColor(...gold);
    doc.rect(0, 272 - 3, W, 1.5, 'F');
    doc.setFontSize(7);
    doc.setTextColor(...gold);
    doc.text('Build Quality Showdown™ | Realty ONE Group Results', W / 2, 276, { align: 'center' });
    doc.setTextColor(150, 150, 150);
    doc.text('Page ' + i + ' of ' + pageCount, W - 15, 276, { align: 'right' });
    doc.setFontSize(5.5);
    doc.text('Estimates for educational purposes only. Consult a licensed professional for specific financial advice.', W / 2, 272 - 5, { align: 'center' });
  }

  const filename = 'Build-Quality-Showdown_' + (d.homeAName + '-vs-' + d.homeBName).replace(/\s+/g, '-') + '.pdf';
  savePDF(doc, filename);
}

// ===== FORM RESET HANDLERS =====
$('vsResaleForm').addEventListener('reset', () => {
  setTimeout(() => { $('vsResaleResults').style.display = 'none'; }, 50);
});
$('showdownForm').addEventListener('reset', () => {
  setTimeout(() => { $('showdownResults').style.display = 'none'; }, 50);
});

// ===== SYNC AGENT INFO BETWEEN TABS =====
['agentName', 'agentPhone', 'agentEmail'].forEach(field => {
  $(field)?.addEventListener('change', () => {
    const val = $(field).value;
    const sdField = $('sd_' + field);
    if (sdField && !sdField.value) sdField.value = val;
  });
  $('sd_' + field)?.addEventListener('change', () => {
    const val = $('sd_' + field).value;
    const mainField = $(field);
    if (mainField && !mainField.value) mainField.value = val;
  });
});
