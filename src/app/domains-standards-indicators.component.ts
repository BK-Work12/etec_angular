import { Component, AfterViewInit } from '@angular/core';
import { Chart, registerables, ChartConfiguration } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

@Component({
  selector: 'app-domains-standards-indicators',
  templateUrl: './domains-standards-indicators.component.html',
  styleUrls: ['./domains-standards-indicators.component.css']
})
export class DomainsStandardsIndicatorsComponent implements AfterViewInit {
  // Keep references to all your charts here
  chartsRefs: { [key: string]: Chart } = {};

  // Track which group is currently active (default: group1)
  activeGroup: string = 'group1';

  constructor() {
    // Register all Chart.js features + the DataLabels plugin
    Chart.register(...registerables, ChartDataLabels);
  }

  ngAfterViewInit(): void {
    // 1) Populate your dropdowns
    this.populateRegionDropdown();
    this.populateGenderDropdown();
    // If you have stage or anything else, do similarly…

    // 2) region => level
    const regionSelect = document.getElementById('region') as HTMLSelectElement;
    if (regionSelect) {
      regionSelect.addEventListener('change', () => {
        this.populateLevelDropdown(regionSelect.value);
        this.handleFilterChange(); // re-fetch charts
      });
    }

    // If you have level, gender => re-fetch on change
    const levelSelect = document.getElementById('level') as HTMLSelectElement;
    if (levelSelect) {
      levelSelect.addEventListener('change', () => this.handleFilterChange());
    }
    const genderSelect = document.getElementById('gender') as HTMLSelectElement;
    if (genderSelect) {
      genderSelect.addEventListener('change', () => this.handleFilterChange());
    }

    // 3) On page load => load data once
    this.handleFilterChange();
  }

  // --------------------------------------------------
  // =============== DROPDOWN LOGIC ====================
  // --------------------------------------------------
  private populateRegionDropdown(): void {
    const regionSel = document.getElementById('region') as HTMLSelectElement;
    if (!regionSel) return;

    fetch('https://crimsonlingua.com/etec/admin_region.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
      .then(res => res.json())
      .then((data: string[]) => {
        regionSel.innerHTML = '';
        const allOpt = document.createElement('option');
        allOpt.value = 'الكل';
        allOpt.textContent = 'الكل';
        regionSel.appendChild(allOpt);

        data.forEach(r => {
          const opt = document.createElement('option');
          opt.value = r;
          opt.textContent = r;
          regionSel.appendChild(opt);
        });
        // Optionally set default
        this.populateLevelDropdown('الكل');
      })
      .catch(err => console.error('Error populating region list:', err));
  }

  private populateLevelDropdown(region: string): void {
    const levelSel = document.getElementById('level') as HTMLSelectElement;
    if (!levelSel) return;

    const url = `https://crimsonlingua.com/etec/admin_edu_regions.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}`;
    fetch(url)
      .then(res => res.json())
      .then((data: string[]) => {
        levelSel.innerHTML = '';
        const allOpt = document.createElement('option');
        allOpt.value = 'الكل';
        allOpt.textContent = 'الكل';
        levelSel.appendChild(allOpt);

        data.forEach(l => {
          const opt = document.createElement('option');
          opt.value = l;
          opt.textContent = l;
          levelSel.appendChild(opt);
        });
      })
      .catch(err => console.error('Error populating level list:', err));
  }

  private populateGenderDropdown(): void {
    const genderSel = document.getElementById('gender') as HTMLSelectElement;
    if (!genderSel) return;

    fetch('https://crimsonlingua.com/etec/general_gender_list.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
      .then(res => res.json())
      .then((data: string[]) => {
        genderSel.innerHTML = '';
        const allOpt = document.createElement('option');
        allOpt.value = 'الكل';
        allOpt.textContent = 'الكل';
        genderSel.appendChild(allOpt);

        data.forEach(g => {
          const opt = document.createElement('option');
          opt.value = g;
          opt.textContent = g;
          genderSel.appendChild(opt);
        });
      })
      .catch(err => console.error('Error populating gender list:', err));
  }

  // Called any time region/level/gender changes => re-fetch
  private handleFilterChange(): void {
    const regionVal  = (document.getElementById('region')  as HTMLSelectElement)?.value  || 'الكل';
    const levelVal   = (document.getElementById('level')   as HTMLSelectElement)?.value  || 'الكل';
    const genderVal  = (document.getElementById('gender')  as HTMLSelectElement)?.value || 'الكل';
    // if you have stage => do similarly
    this.fetchPerformanceChartsAvg(regionVal, levelVal, genderVal);
  }

  // --------------------------------------------------
  // =========== FETCH & BUILD CHARTS & CARDS ==========
  // --------------------------------------------------
  private async fetchPerformanceChartsAvg(
    region = 'الكل',
    edu = 'الكل',
    gender = 'الكل',
    stage = 'الكل'
  ): Promise<void> {
    try {
      const baseUrl = 'https://crimsonlingua.com/etec/performance_charts_avg.php';
      const url = `${baseUrl}?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92`
        + `&region=${encodeURIComponent(region)}`
        + `&edu=${encodeURIComponent(edu)}`
        + `&gender=${encodeURIComponent(gender)}`
        + `&stage=${encodeURIComponent(stage)}`;

      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP Error ${resp.status}`);
      const data = await resp.json();

      // Clear old charts (if any) so we don't overlap
      Object.keys(this.chartsRefs).forEach(key => {
        this.chartsRefs[key].destroy();
      });
      this.chartsRefs = {};

      // Build charts only for the currently active group
      if (!data?.results) {
        console.warn('No "results" field in the response.');
        return;
      }

      // We handle one group at a time:
      this.buildCurrentGroup(data.results, this.activeGroup);

    } catch (err) {
      console.error('Failed to fetch performance_charts_avg:', err);
    }
  }

  // Decide which group’s data to build
  private buildCurrentGroup(allResults: any, groupKey: string): void {
    const groupData = allResults[groupKey];
    if (!groupData) {
      console.warn(`No data for ${groupKey}`);
      return;
    }

    // We find all bar-chart canvases for that group, build them
    // Then find donut canvases + sub-cards for that group, build them
    // Example for group1 => (1-1,1-2,1-3,1-4)
    // Example for group2 => (2-1,2-2), etc.
    // We match IDs in the HTML.

    // 1) Build bar charts in the group’s .dark-container
    // Each standard => bar chart ID = e.g. planning => group1(1-1)
    for (const stdKey in groupData) {
      const standardObj = groupData[stdKey];  // e.g. group1["1-1"]
      if (!standardObj?.edu_system) continue;

      // example: id="planning" for (1-1), or "group2-standard2" for (2-2), etc.
      // we’ll build an ID pattern so your HTML can match them:
      // "group1-1-1" => bar chart
      const barCanvasId = `${groupKey}-${stdKey}-bar`; 
      this.buildBarChart(barCanvasId, standardObj.edu_system);

      // 2) Build donut + sub-cards in the group’s chart_body
      // Donut ID => "group1-1-1-donut", Cards Container => "group1-1-1-cards"
      const donutCanvasId = `${groupKey}-${stdKey}-donut`;
      const cardsContainerId = `${groupKey}-${stdKey}-cards`;
      this.buildIndicatorsSection(stdKey, donutCanvasId, cardsContainerId, standardObj);
    }
  }

  // --------------------------------------------------
  // Common function to build bar charts
  // --------------------------------------------------
  private buildBarChart(canvasId: string, eduSystem: any): void {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) {
      // Probably this standard doesn’t exist in HTML => skip
      return;
    }
    if (!eduSystem) return;

    // Destroy old if any
    if (this.chartsRefs[canvasId]) {
      this.chartsRefs[canvasId].destroy();
      delete this.chartsRefs[canvasId];
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const systemsOrder = ['حكومي', 'عالمي وأجنبي', 'أهلي', 'الهيئة الملكية'];
    const dataPrimary   = systemsOrder.map(sys => eduSystem[sys]?.['ابتدائية'] || 0);
    const dataMiddle    = systemsOrder.map(sys => eduSystem[sys]?.['متوسطة']   || 0);
    const dataSecondary = systemsOrder.map(sys => eduSystem[sys]?.['ثانوي']     || 0);

    const barThickness = (window.innerWidth < 650) ? 5 : 30;
    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: systemsOrder,
        datasets: [
          {
            label: 'إبتدائية',
            data: dataPrimary,
            backgroundColor: '#B8EACB',
            borderColor: '#B8EACB',
            borderWidth: 1,
            barThickness
          },
          {
            label: 'متوسطة',
            data: dataMiddle,
            backgroundColor: '#54C08A',
            borderColor: '#54C08A',
            borderWidth: 1,
            barThickness
          },
          {
            label: 'ثانوي',
            data: dataSecondary,
            backgroundColor: '#1B8354',
            borderColor: '#1B8354',
            borderWidth: 1,
            barThickness
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 20 }
          },
          title: { display: false },
          tooltip: { enabled: true },
          datalabels: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            type: 'linear',
            ticks: {
              callback: function (value) {
                return value;
              }
            }
          },
          x: {
            type: 'category',
            ticks: { autoSkip: false, maxRotation: 0, minRotation: 0 },
            grid: { display: false }
          }
        }
      }
    };
    const newChart = new Chart(ctx, config);
    this.chartsRefs[canvasId] = newChart;
  }

  // --------------------------------------------------
  // Build donut + sub-cards
  // --------------------------------------------------
  private buildIndicatorsSection(
    stdKey: string,
    donutCanvasId: string,
    cardsContainerId: string,
    sectionData: any
  ): void {
    if (!sectionData) return;

    // A) Create/Update Donut
    const avgVal = Number(sectionData.average) || 0;
    this.createDonutChart(donutCanvasId, avgVal);

    // B) Create sub-cards
    const container = document.getElementById(cardsContainerId);
    if (!container) return;
    container.innerHTML = ''; // remove old

    if (sectionData.sub) {
      Object.keys(sectionData.sub).forEach(subKey => {
        const subObj = sectionData.sub[subKey];
        if (!subObj) return;

        // create .custom-card
        const cardDiv = document.createElement('div');
        cardDiv.className = 'custom-card';

        // % average
        const percentDiv = document.createElement('div');
        percentDiv.className = 'custom-percent';
        const subAvg = Number(subObj.average) || 0;
        percentDiv.textContent = subAvg.toFixed(2) + '%';
        cardDiv.appendChild(percentDiv);

        // description
        const textDiv = document.createElement('div');
        textDiv.className = 'custom-text';
        textDiv.textContent = subObj.description || '';
        cardDiv.appendChild(textDiv);

        container.appendChild(cardDiv);
      });
    }
  }

  // Private helper => Donut chart
  // this is the old one
  // private createDonutChart(canvasId: string, percentage: number): void {
  //   // If old => destroy
  //   if (this.chartsRefs[canvasId]) {
  //     this.chartsRefs[canvasId].destroy();
  //     delete this.chartsRefs[canvasId];
  //   }

  //   const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
  //   if (!canvas) return;
  //   const ctx = canvas.getContext('2d');
  //   if (!ctx) return;

  //   canvas.width = 280;
  //   canvas.height = 240;

  //   const newChart = new Chart(ctx, {
  //     type: 'doughnut',
  //     data: {
  //       datasets: [{
  //         data: [percentage, 100 - percentage],
  //         backgroundColor: ['#1B8354', '#FCFCFD'],
  //         borderWidth: 0
  //       }]
  //     },
  //     options: {
  //       responsive: false,
  //       maintainAspectRatio: false,
  //       plugins: {
  //         legend: { display: false },
  //         tooltip: { enabled: false },
  //         datalabels: { display: false }
  //       }
  //     },
  //     plugins: [{
  //       id: 'centerText',
  //       beforeDraw: (chart) => {
  //         const { height, ctx } = chart;
  //         ctx.restore();
  //         ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
  //         ctx.textAlign = 'center';
  //         ctx.textBaseline = 'middle';
  //         ctx.fillStyle = '#000';
  //         const text = percentage.toFixed(2) + '%';
  //         const textX = chart.chartArea.width / 2;
  //         const textY = height / 2;
  //         ctx.fillText(text, textX, textY);
  //         ctx.save();
  //       }
  //     }]
  //   });

  //   this.chartsRefs[canvasId] = newChart;
  // }
  // this is the new one:
  /**
 * Renders a donut chart on the given canvasId using discrete color thresholds:
 *   0–50%   → red    (#c00000)
 *   50–75%  → orange (#f49f51)
 *   75–90%  → blue   (#4269b8)
 *   >90%    → green  (#00b050)
 * The remainder of the circle is drawn in #FCFCFD.
 */
private createDonutChart(canvasId: string, percentage: number): void {
  // destroy any existing chart instance
  if (this.chartsRefs[canvasId]) {
    this.chartsRefs[canvasId].destroy();
    delete this.chartsRefs[canvasId];
  }

  const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // choose fill color based on your bands
  let fillColor: string;
  if      (percentage > 90) fillColor = '#00b050';
  else if (percentage > 75) fillColor = '#4269b8';
  else if (percentage > 50) fillColor = '#f49f51';
  else                      fillColor = '#c00000';

  // force consistent dimensions
  canvas.width  = 280;
  canvas.height = 240;

  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [percentage, 100 - percentage],
        backgroundColor: [fillColor, '#FCFCFD'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
        datalabels: { display: false }
      }
    },
    plugins: [{
      id: 'centerText',
      beforeDraw: (chartInstance) => {
        const { width, height, ctx } = chartInstance;
        ctx.restore();
        ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000';
        const txt = percentage.toFixed(2) + '%';
        ctx.fillText(txt, width / 2, height / 2);
        ctx.save();
      }
    }]
  });

  this.chartsRefs[canvasId] = chart;
}


  // Called from HTML switcher
  onGroupSwitch(groupKey: string): void {
    this.activeGroup = groupKey;
    // Re-fetch data (so it builds the correct group’s charts)
    // or if the data is already in memory, simply call handleFilterChange() again:
    this.handleFilterChange();

    // Also handle switcher UI highlight
    // we can remove 'selected' from all .switcher-item, then add to the clicked one
    const items = document.querySelectorAll('.switcher-item');
    items.forEach(el => el.classList.remove('selected'));
    const clicked = document.getElementById(`btn-${groupKey}`);
    if (clicked) clicked.classList.add('selected');

    // Show/hide group containers in HTML
    const groups = ['group1','group2','group3','group4'];
    groups.forEach(g => {
      const div = document.getElementById(`${g}Container`);
      if (div) {
        div.style.display = (g === groupKey) ? 'block' : 'none';
      }
    });
  }
}
