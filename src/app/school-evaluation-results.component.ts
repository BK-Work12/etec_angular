import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { FormsModule } from '@angular/forms';


@Component({

  selector: 'app-school-evaluation-results',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './school-evaluation-results.component.html',
  styleUrls: ['./school-evaluation-results.component.css']
})
export class SchoolEvaluationResultsComponent implements AfterViewInit {
  donutChartRefs: { [id: string]: Chart } = {};
  barChartRefs: { [id: string]: Chart<any, any, any> } = {};
  // donutChartRefs: { [key: string]: any } = {};


  // ================= Lists =================
  regions: string[] = [];        // from admin_region.php (no "الكل")
  eduRegions: string[] = [];     // from admin_edu_regions.php
  genderList: string[] = [];     // from general_gender_list.php
  stageList: string[] = [];      // from general_stage_list.php

  // ================= Selections =================
  // Region is always a real region (no "الكل")
  // Edu/Gender/Stage can be "" meaning "الكل"
  selectedRegion: string = '';
  selectedEdu: string = '';
  selectedGender: string = '';
  selectedStage: string = '';

  ngAfterViewInit() {
    // Create main chart layout if needed
    this.createChart();
  
    // ✅ Fetch and render real data from API
    this.fetchPerformanceData();
  
    // ✅ Fetch dropdown data
    this.fetchRegions();
    this.fetchGenderList();
    this.fetchStageList();
      // Delay the performance level update so that the filters are populated and canvases rendered
  setTimeout(() => {
    this.updatePerformanceLevelStats();
  }, 1500);
  }
  

/** default = show all charts */
selectedSection: 'environment' | 'outcomes' | 'teaching' | 'management' | 'all' = 'all';

setSection(sec: typeof this.selectedSection) {
  this.selectedSection = sec;
}


  fetchPerformanceData(): void {
    const url = 'https://crimsonlingua.com/etec/performance_level_stats.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&performence_level=1&region=الكل&edu=الكل&gender=الكل&stage=الكل';
  
    fetch(url)
      .then(res => res.json())
      .then(response => {
        const data = response.results['الادارة المدرسية'];
  
        // ✅ Create donut chart
        this.createSingleDonutChart('General_performance_1', data['الأداء العام']);
  
        // ✅ Create horizontal bar chart
        this.createHorizontalBarChart('By_edecational_type_1', [
          { label: 'التميز',  percentage: data['نسبة التميز'],   count: data['عدد التميز'],   color: '#00b050' },
          { label: 'التقدم',   percentage: data['نسبة التقدم'],    count: data['عدد التقدم'],    color: '#4269b8' },
          { label: 'الإنطلاق', percentage: data['نسبة الانطلاق'], count: data['عدد الانطلاق'], color: '#f49f51' },
          { label: 'التهيئة',  percentage: data['نسبة التهيئة'],  count: data['عدد التهيئة'],  color: '#c00000' }
        ]);
      })
      .catch(err => console.error('Error fetching performance data:', err));
  }
  
  

  // ------------------------------------------------------------------------
  // 1) Fetch the region list (no "الكل" here)
  // ------------------------------------------------------------------------
  // fetchRegions(): void {
  //   fetch('https://crimsonlingua.com/etec/admin_region.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
  //     .then(res => res.json())
  //     .then(data => {
  //       this.regions = data || [];
  //       // If we have at least one region, pick the first one
  //       if (this.regions.length > 0) {
  //         this.selectedRegion = this.regions[0];
  //         // Now fetch إدارات التعليم for that region
  //         this.fetchEduRegions(this.selectedRegion, true); // pass true
  //       }
  //     })
  //     .catch(err => console.error('Error fetching regions:', err));
  // }

  fetchRegions(): void {
  fetch('https://crimsonlingua.com/etec/admin_region.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
    .then(res => res.json())
    .then(data => {
      this.regions = ['الكل', ...(data || [])];
      this.selectedRegion = 'الكل';
      this.fetchEduRegions('الكل', true);
    })
    .catch(err => console.error('Error fetching regions:', err));
}


  // ------------------------------------------------------------------------
  // 2) Fetch إدارات التعليم for the current region
  //    Then set selectedEdu="" => "الكل"
  //    And update performance
  // ------------------------------------------------------------------------
  fetchEduRegions(region: string, initial = false): void {
    const url = `https://crimsonlingua.com/etec/admin_edu_regions.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}`;
    fetch(url)
      .then(res => res.json())
      .then(data => {
        this.eduRegions = data || [];
        this.selectedEdu = ''; // default to "الكل"
        this.updateExternalPerformance();
        setTimeout(() => {
          this.updateDonutCharts(); // run AFTER view renders
        }, initial ? 1000 : 0); // delay only on init
      });
  }
  
  updateDonutCharts(): void {
    const region = this.selectedRegion;
    const edu    = this.selectedEdu   || 'الكل';
    const gender = this.selectedGender || 'الكل';
    const stage  = this.selectedStage  || 'الكل';
  
    const url = `https://crimsonlingua.com/etec/external_performance_grouped.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}&edu=${encodeURIComponent(edu)}&gender=${encodeURIComponent(gender)}&stage=${encodeURIComponent(stage)}`;
  
    fetch(url)
      .then(res => res.json())
      .then(data => {
        // Example data keys: "حكومي", "عالمي وأجنبي", "الهيئة الملكية", "أهلي"
        // We'll map them to the 4 canvases:
        const donutConfigs = [
          { id: 'donut_tahyiya',   typeLabel: 'حكومي',        apiKey: 'حكومي' },
          { id: 'donut_intilaq',   typeLabel: 'أهلي',         apiKey: 'أهلي' },
          { id: 'donut_taqaddom',  typeLabel: 'عالمي وأجنبي', apiKey: 'عالمي وأجنبي' },
          { id: 'donut_tamayyuz',  typeLabel: 'الهيئة الملكية', apiKey: 'الهيئة الملكية' }
        ];
  
        donutConfigs.forEach(cfg => {
          // data[cfg.apiKey] might be undefined if that key doesn't exist
          const d = data[cfg.apiKey] || {};
  
          // Extract the 4 performance categories
          const tahyiyaPct   = d['التهيئة']?.percentage  || 0;
          const intilaqPct   = d['الانطلاق']?.percentage || 0;
          const taqaddomPct  = d['التقدم']?.percentage   || 0;
          const tamayyozPct  = d['التميز']?.percentage   || 0;
  
          const dataArray = [tahyiyaPct, intilaqPct, taqaddomPct, tamayyozPct];
  
          // Sum up all "number" fields to show in center
          const totalSchools =
            (d['التهيئة']?.number || 0) +
            (d['الانطلاق']?.number || 0) +
            (d['التقدم']?.number   || 0) +
            (d['التميز']?.number   || 0);
  
          // Build the donut chart for this authority
          this.createAuthorityDonutChart(cfg.id, cfg.typeLabel, totalSchools, dataArray);
        });
      })
      .catch(err => console.error('Error fetching donut data:', err));
  }

  // ------------------------------------------------------------------------
  // 3) Fetch Gender list => defaults to "" => "الكل"
  // ------------------------------------------------------------------------
  fetchGenderList(): void {
    fetch('https://crimsonlingua.com/etec/general_gender_list.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
      .then(res => res.json())
      .then(data => {
        this.genderList = data || [];
      })
      .catch(err => console.error('Error fetching gender list:', err));
  }

  // ------------------------------------------------------------------------
  // 4) Fetch Stage list => defaults to "" => "الكل"
  // ------------------------------------------------------------------------
  fetchStageList(): void {
    fetch('https://crimsonlingua.com/etec/general_stage_list.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
      .then(res => res.json())
      .then(data => {
        this.stageList = data || [];
      })
      .catch(err => console.error('Error fetching stage list:', err));
  }

  // ------------------------------------------------------------------------
  // Called when user changes Region
  // => Re-fetch ادارات التعليم
  // ------------------------------------------------------------------------
  onRegionChange(): void {
    // If user picked a new region from the dropdown
    if (this.selectedRegion) {
      this.fetchEduRegions(this.selectedRegion, true); // pass true
      this.updatePerformanceLevelStats();
    }
  }

  // ------------------------------------------------------------------------
  // Called when user changes إدارة التعليم
  // => Update performance using selectedRegion, selectedEdu, etc.
  // ------------------------------------------------------------------------
  onEduChange(): void {
    this.updateExternalPerformance();
    this.updateDonutCharts();
    this.updatePerformanceLevelStats();
  }

  // ------------------------------------------------------------------------
  // Called when user changes Gender or Stage
  // => Just update performance
  // ------------------------------------------------------------------------
  onFilterChange(): void {
    this.updateExternalPerformance();
    this.updateDonutCharts();
    this.updatePerformanceLevelStats()

  }

  // ------------------------------------------------------------------------
  // Build the external performance URL, fetch it, then update the 4 cards
  // region => always the selected region (no "الكل")
  // edu/gender/stage => "" => "الكل"
  // ------------------------------------------------------------------------
  updateExternalPerformance(): void {
    // region is definitely a real region
    // if edu/gender/stage is "", we pass that as "الكل" in the query
    const region = this.selectedRegion;
    const edu    = this.selectedEdu   || 'الكل';
    const gender = this.selectedGender || 'الكل';
    const stage  = this.selectedStage  || 'الكل';

    const url = `https://crimsonlingua.com/etec/external_performance_percentage.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}&edu=${encodeURIComponent(edu)}&gender=${encodeURIComponent(gender)}&stage=${encodeURIComponent(stage)}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        // If edu != 'الكل', the top-level key is likely edu
        // else if edu='الكل', top-level might be region, or multiple keys
        let topKey = edu !== 'الكل' ? edu : region;
        if (!data[topKey]) {
          // fallback to first key
          const allKeys = Object.keys(data);
          if (allKeys.length > 0) topKey = allKeys[0];
        }

        const result = data[topKey] || {};

        const setVal = (id: string, val: string | number) => {
          const el = document.getElementById(id);
          if (el) el.innerText = val.toString();
        };

        setVal("tamayoz-percentage",  (result["التميز"]?.percentage  || 0) + "%");
        setVal("tamayoz-number",      result["التميز"]?.number      || 0);

        setVal("taqadom-percentage",  (result["التقدم"]?.percentage  || 0) + "%");
        setVal("taqadom-number",      result["التقدم"]?.number      || 0);

        setVal("intilak-percentage",  (result["الانطلاق"]?.percentage || 0) + "%");
        setVal("intilak-number",      result["الانطلاق"]?.number     || 0);

        setVal("tahyiya-percentage",  (result["التهيئة"]?.percentage  || 0) + "%");
        setVal("tahyiya-number",      result["التهيئة"]?.number      || 0);
      })
      .catch(err => console.error('Error fetching external performance:', err));
  }

  // ------------------------------------------------------------------------
  // MAIN BAR CHART (#cityChart)
  // ------------------------------------------------------------------------
  createChart() {
    fetch('https://crimsonlingua.com/etec/general_performance.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92')
      .then(response => response.json())
      .then(apiData => {
        const regionNames = Object.keys(apiData);
        const preparation: number[] = [];
        const launch: number[] = [];
        const progress: number[] = [];
        const excellence: number[] = [];

        regionNames.forEach(region => {
          const r = apiData[region];
          preparation.push(r[''] || 0);
          launch.push(r['الانطلاق'] || 0);
          progress.push(r['التقدم']   || 0);
          excellence.push(r['التميز'] || 0);
        });

        const ctx = document.getElementById('cityChart') as HTMLCanvasElement;
        new Chart(ctx, {
          type: 'bar',
          plugins: [ChartDataLabels],
          data: {
            labels: regionNames,
            datasets: [
              {
                label: 'التهيئة',
                data: preparation,
                backgroundColor: '#c00000',
                borderColor: '#c00000',
                borderWidth: 1,
                barThickness: 10
              },
              {
                label: 'الإنطلاق',
                data: launch,
                backgroundColor: '#f49f51',
                borderColor: '#f49f51',
                borderWidth: 1,
                barThickness: 10
              },
              {
                label: 'التقدم',
                data: progress,
                backgroundColor: '#4269b8',
                borderColor: '#4269b8',
                borderWidth: 1,
                barThickness: 10
              },
              {
                label: 'التميز',
                data: excellence,
                backgroundColor: '#00b050',
                borderColor: '#00b050',
                borderWidth: 1,
                barThickness: 10
              }
            ]
          },
          options: {
            responsive: false,
            maintainAspectRatio: false,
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
                title: { display: true, text: 'العدد' },
                ticks: { callback: value => value },
                grid: { display: false }
              },
              x: {
                title: { display: true, text: 'المناطق الإدارية' },
                ticks: { autoSkip: false, maxRotation: 0, minRotation: 0 },
                grid: { display: false }
              }
            }
          }
        });
      })
      .catch(error => console.error('Error fetching data:', error));
  }

  // ------------------------------------------------------------------------
  // 4-segment Donut Charts (#donut_tahyiya, etc.)
  // ------------------------------------------------------------------------
  // createDonutCharts(): void {
  //   const segmentData = [20, 30, 15, 35];
  //   const segmentColors = ['#c00000', '#f49f51', '#4269b8', '#00b050'];
  //   const segmentLabels = ['التهيئة', 'الإنطلاق', 'التقدم', 'التميز'];

  //   const donutCharts = [
  //     { id: 'donut_tahyiya',   typeLabel: 'حكومي',       schoolCount: 40, schoolSuffix: 'مدرسة', donutTitle: 'التهيئة' },
  //     { id: 'donut_intilaq',   typeLabel: 'أهلي',        schoolCount: 40, schoolSuffix: 'مدرسة', donutTitle: 'الإنطلاق' },
  //     { id: 'donut_taqaddom',  typeLabel: 'عالمي',       schoolCount: 40, schoolSuffix: 'مدرسة', donutTitle: 'التقدم' },
  //     { id: 'donut_tamayyuz',  typeLabel: 'هيئات ملكية', schoolCount: 40, schoolSuffix: 'مدرسة', donutTitle: 'التميز' }
  //   ];

  //   donutCharts.forEach(item => {
  //     const canvas = document.getElementById(item.id) as HTMLCanvasElement;
  //     new Chart(canvas, {
  //       type: 'doughnut',
  //       plugins: [
  //         ChartDataLabels,
  //         {
  //           id: 'centerText',
  //           afterDraw: (chart: any) => {
  //             const { ctx, chartArea: { width, height } } = chart;
  //             ctx.save();
  //             ctx.font = 'bold 16px IBM Plex Sans Arabic';
  //             ctx.fillStyle = '#000';
  //             ctx.textAlign = 'center';
  //             ctx.textBaseline = 'middle';
  //             const offset = 10;
  //             ctx.fillText(item.typeLabel, width / 2, height / 2 - offset);
  //             ctx.font = 'normal 16px IBM Plex Sans Arabic';
  //             ctx.fillText(`${item.schoolCount} ${item.schoolSuffix}`, width / 2, height / 2 + offset);
  //             ctx.restore();
  //           }
  //         }
  //       ],
  //       data: {
  //         labels: segmentLabels,
  //         datasets: [{
  //           data: segmentData,
  //           backgroundColor: segmentColors,
  //           borderWidth: 0
  //         }]
  //       },
  //       options: {
  //         responsive: false,
  //         maintainAspectRatio: false,
  //         plugins: {
  //           tooltip: { enabled: false },
  //           legend: { display: false },
  //           datalabels: {
  //             display: true,
  //             color: 'white',
  //             font: { size: 16, weight: 'bold' },
  //             anchor: 'center',
  //             align: 'right',
  //             formatter: (value: number) => `${value}%`
  //           }
  //         }
  //       }
  //     });
  //   });
  // }

 /**
 * Fetches grouped data (e.g. حكومي, أهلي, عالمي, الهيئة الملكية)
 * Then updates the 4 donut charts accordingly.
 */



  /**
 * Creates a new donut chart for "السلطة" categories (e.g. حكومي, أهلي, عالمي).
 * This won't conflict with your existing createSingleDonutChart(...) method.
 */
  // createAuthorityDonutChart(
  //   canvasId: string,
  //   typeLabel: string,
  //   schoolCount: number,
  //   dataArray: number[]
  // ): void {
  //   const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  //   if (!canvas) return;
  
  //   // Set fixed dimensions before creating the chart
  //   // canvas.width = 250;
  //   // canvas.height = 250;
  
  //   const ctx = canvas.getContext('2d');
  //   if (!ctx) return;
  
  //   // Destroy previous chart if exists
  //   if (this.donutChartRefs[canvasId]) {
  //     this.donutChartRefs[canvasId].destroy();
  //   }
  
    
  //   const segmentColors = [
  //     '#c00000',  // Color for "التهيئة"
  //     '#f49f51',  // Color for "الإنطلاق"
  //     '#4269b8',  // Color for "التقدم"
  //     '#00b050',  // Color for "التميز"
  //     '#D3D3D3'   // Grey color for 0%
  // ];

  // // Labels for segments including the 0% label
  // const segmentLabels = ['التهيئة', 'الإنطلاق', 'التقدم', 'التميز', '0%'];
  
  //   const newChart = new Chart(ctx, {
  //     type: 'doughnut',
  //     plugins: [
  //       ChartDataLabels,
  //       {
  //         id: 'centerText',
  //         afterDraw: (chart: any) => {
  //           const { ctx, chartArea: { width, height } } = chart;
  //           ctx.save();
  //           ctx.font = 'bold 16px IBM Plex Sans Arabic';
  //           ctx.fillStyle = '#000';
  //           ctx.textAlign = 'center';
  //           ctx.textBaseline = 'middle';
  //           const offset = 10;
  //           ctx.fillText(typeLabel, width / 2, height / 2 - offset);
  //           ctx.font = 'normal 16px IBM Plex Sans Arabic';
  //           ctx.fillText(`${schoolCount} مدرسة`, width / 2, height / 2 + offset);
  //           ctx.restore();
  //         }
  //       }
  //     ],
  //     data: {
  //       labels: segmentLabels,
  //       datasets: [{
  //         data: dataArray,
  //         backgroundColor: segmentColors,
  //         borderWidth: 0
  //       }]
        
  //     },
  //     options: {
  //       responsive: false,
  //       maintainAspectRatio: true,
  //       plugins: {
  //         tooltip: {
  //           enabled: true,
  //           callbacks: {
  //             label: (context) => {
  //               const label = context.label || '';
  //               const value = context.parsed || 0;
  //               return `${label} ${value}%`;
  //             }
  //           }
  //         },
  //         legend: { display: false },
  //         datalabels: {
  //           display: true,
  //           color: 'white',
  //           // font: { size: 16, weight: 'bold' },
  //           font: { size: 13},
  //           anchor: 'center',
  //           align: 'right',
  //           offset: 10, // Move label away from the center
  //           formatter: (value: number) => (value === 0 ? '' : `${value}%`)
            
  //         }
  //       }
  //     }
      
  //   });
  
  //   this.donutChartRefs[canvasId] = newChart;
  // }
  

    /**
 * Creates a new donut chart for "السلطة" categories (e.g. حكومي, أهلي, عالمي).
 * This won't conflict with your existing createSingleDonutChart(...) method.
 */

    createAuthorityDonutChart(
      canvasId: string,
      typeLabel: string,
      schoolCount: number,
      dataArray: number[]
  ): void {
      const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
      if (!canvas) return;
  
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
  
      // Destroy previous chart if exists
      if (this.donutChartRefs[canvasId]) {
          this.donutChartRefs[canvasId].destroy();
      }
  
      // fixed segment definitions
        const segmentColors = ['#c00000', '#f49f51', '#4269b8', '#00b050'];
        const segmentLabels = ['التهيئة', 'الإنطلاق', 'التقدم', 'التميز'];



// build dataset & colors, falling back to a single‑grey slice if everything is 0 %
const allZero      = dataArray.every(v => v === 0);
const chartData    = allZero ? [1]            : dataArray;
const chartColors  = allZero ? ['#D3D3D3']    : segmentColors;
const chartLabels  = allZero ? ['0%']         : segmentLabels;

const newChart = new Chart(ctx, {
    type: 'doughnut',
    plugins: [
        ChartDataLabels,
        {
            id: 'centerText',
            afterDraw: (chart: any) => {
                const { ctx, chartArea: { width, height } } = chart;
                ctx.save();
                ctx.font = 'bold 16px IBM Plex Sans Arabic';
                ctx.fillStyle = '#000';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const offset = 10;
                ctx.fillText(typeLabel, width / 2, height / 2 - offset);
                ctx.font = 'normal 16px IBM Plex Sans Arabic';
                ctx.fillText(`${schoolCount} مدرسة`, width / 2, height / 2 + offset);
                ctx.restore();
            }
        }
    ],
    data: {
        labels: chartLabels,
        datasets: [{
            data: chartData,
            backgroundColor: chartColors,
            borderWidth: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            tooltip: {
                enabled: true,
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        return `${label} ${value}%`;
                    }
                }
            },
            legend: { display: false },
            datalabels: {
                display: true,
                color: 'white',
                font: { size: 13 },
                anchor: 'center',
                align: 'right',
                offset: 10,
                formatter: (value: number) => (value === 0 ? '' : `${value}%`)
            }
        }
    }
});

  
      this.donutChartRefs[canvasId] = newChart;
  }
  


  

  // ------------------------------------------------------------------------
  // Single Donut for "الأداء العام"
  // ------------------------------------------------------------------------
  // this is the old one
  // createSingleDonutChart(id: string, percentage: number): void {
  //   const canvas = document.getElementById(id) as HTMLCanvasElement;
  //   if (!canvas) {
  //     console.error(`Canvas with id ${id} not found`);
  //     return;
  //   }
  //   canvas.width = 250;
  //   canvas.height = 250;
  //   const ctx = canvas.getContext('2d');
  //   if (!ctx) return;
  
  //   // Destroy previous chart if it exists
  //   if (this.donutChartRefs[id]) {
  //     this.donutChartRefs[id].destroy();
  //   }
  
  //   // Create new chart instance
  //   const chart = new Chart(ctx, {
  //     type: 'doughnut',
  //     data: {
  //       datasets: [
  //         {
  //           data: [percentage, 100 - percentage],
  //           backgroundColor: ['#1B8354', '#FCFCFD'],
  //           borderWidth: 0
  //         }
  //       ]
  //     },
  //     options: {
  //       responsive: false,
  //       maintainAspectRatio: false,
  //       plugins: {
  //         legend: { display: false },
  //         tooltip: { enabled: true },
  //         datalabels: { display: false }
  //       }
  //     },
  //     plugins: [
  //       {
  //         id: 'centerText',
  //         beforeDraw: (chart) => {
  //           const { width, height, ctx } = chart;
  //           ctx.restore();
  //           ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
  //           ctx.textAlign = 'center';
  //           ctx.textBaseline = 'middle';
  //           ctx.fillStyle = '#000';
  //           const text = `${percentage}%`;
  //           const textX = width / 2;
  //           const textY = height / 2;
  //           ctx.fillText(text, textX, textY);
  //           ctx.save();
  //         }
  //       }
  //     ]
  //   });
  
  //   this.donutChartRefs[id] = chart;
  // }
  // this is the new one:
  /**
 * Creates a single donut chart for "الأداء العام" with discrete color thresholds:
 *   0–50%   → red   (#c00000)
 *   50–75%  → orange(#f49f51)
 *   75–90%  → blue  (#4269b8)
 *   >90%    → green (#00b050)
 */
createSingleDonutChart(id: string, percentage: number): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement;
  if (!canvas) {
    console.error(`Canvas with id ${id} not found`);
    return;
  }
  canvas.width = 250;
  canvas.height = 250;

  // Destroy previous chart if it exists
  if (this.donutChartRefs[id]) {
    this.donutChartRefs[id].destroy();
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error(`Failed to get context for canvas ${id}`);
    return;
  }

  // Choose fill color based on percentage thresholds
  let fillColor: string;
  if (percentage > 90)          fillColor = '#00b050';
  else if (percentage > 75)     fillColor = '#4269b8';
  else if (percentage > 50)     fillColor = '#f49f51';
  else                           fillColor = '#c00000';

  // Build the chart
  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        // first slice = performance, second = remainder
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
        tooltip: { enabled: true },
        datalabels: { display: false }
      }
    },
    plugins: [{
      id: 'centerText',
      beforeDraw: (chart) => {
        const { width, height, ctx } = chart;
        ctx.restore();
        ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000';
        const text = `${percentage.toFixed(2)}%`;
        ctx.fillText(text, width / 2, height / 2);
        ctx.save();
      }
    }]
  });

  // Store reference for future cleanup
  this.donutChartRefs[id] = chart;
}

  
  

  // ------------------------------------------------------------------------
  // Horizontal Bar Chart
  // ------------------------------------------------------------------------
  createHorizontalBarChart(
    id: string,
    bars: { label: string; percentage: number; count: number; color: string }[]
  ): void {
    const canvas = document.getElementById(id) as HTMLCanvasElement;
    if (!canvas) {
      console.error(`Canvas with id ${id} not found`);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
  
    if (this.barChartRefs[id]) {
      this.barChartRefs[id].destroy();
    }
  
    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: bars.map(b => b.label),
        datasets: [
          {
            data: bars.map(b => [100 - b.percentage, 100]),
            backgroundColor: bars.map(b => b.color),
            barThickness: 35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
          x: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              callback: (value) => `${100 - Number(value)}%`,
              font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 10 }
            },
            grid: { display: false }
          },
          y: {
            position: 'right',
            ticks: {
              font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 14 }
            },
            grid: { display: false }
          }
        },
        plugins: {
          legend: { display: false },
          datalabels: {
            anchor: 'start',
            align: 'center',
            color: 'black',
            font: { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
            formatter: (_value, context) => bars[context.dataIndex].count
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const index = ctx.dataIndex;
                const label = bars[index].label;
                const pct = bars[index].percentage;
                return `${label}: ${pct}%`;
              }
            }
          }
        }
      }
    });
  
    this.barChartRefs[id] = chart;
  }
  
  

  updatePerformanceLevelStats(): void {
    // 1) Build URL
    const region = this.selectedRegion;
    const edu    = this.selectedEdu   || 'الكل';
    const gender = this.selectedGender || 'الكل';
    const stage  = this.selectedStage  || 'الكل';
  
    const url = `https://crimsonlingua.com/etec/performance_level_stats.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&performence_level=all&region=${encodeURIComponent(region)}&edu=${encodeURIComponent(edu)}&gender=${encodeURIComponent(gender)}&stage=${encodeURIComponent(stage)}`;
  
    // 2) Fetch the JSON
    fetch(url)
      .then(res => res.json())
      .then(data => {
        // data.results should hold something like:
        // {
        //   "الادارة المدرسية": {...},
        //   "التعليم والتعلم": {...},
        //   "نواتج التعلم": {...},
        //   "البيئة المدرسية": {...}
        // }
  
        // 3) Map each section to your existing HTML canvas IDs
        //    (Left donut = "General_performance_#", Right bar = "By_edecational_type_#")
        const sections = [
          {
            key: 'الادارة المدرسية',
            donutId: 'General_performance_1',
            barId: 'By_edecational_type_1'
          },
          {
            key: 'التعليم والتعلم',
            donutId: 'General_performance_2',
            barId: 'By_edecational_type_2'
          },
          {
            key: 'نواتج التعلم',
            donutId: 'General_performance_3',
            barId: 'By_edecational_type_3'
          },
          {
            key: 'البيئة المدرسية',
            donutId: 'General_performance_4',
            barId: 'By_edecational_type_4'
          }
        ];
  
        // 4) Loop each section and update the charts
        sections.forEach(sec => {
          const sectionData = data.results[sec.key];
          if (!sectionData) {
            console.warn(`Missing data for ${sec.key}`);
            return;
          }
  
          // A) Single donut chart = الأداء العام
          //    e.g. sectionData["الأداء العام"] = 80.34 => 80.34%
          const overallPerformance = sectionData["الأداء العام"] || 0;
          this.createSingleDonutChart(sec.donutId, overallPerformance);
  
          // B) Horizontal bar chart = four categories: التميز, التقدم, الانطلاق, التهيئة
          //    e.g. "عدد التميز", "نسبة التميز"
          const barData = [
            {
              label: 'التميز',
              percentage: sectionData["نسبة التميز"] || 0,
              count: sectionData["عدد التميز"] || 0,
              color: '#00b050'
            },
            {
              label: 'التقدم',
              percentage: sectionData["نسبة التقدم"] || 0,
              count: sectionData["عدد التقدم"] || 0,
              color: '#4269b8'
            },
            {
              label: 'الإنطلاق',
              percentage: sectionData["نسبة الانطلاق"] || 0,
              count: sectionData["عدد الانطلاق"] || 0,
              color: '#f49f51'
            },
            {
              label: 'التهيئة',
              percentage: sectionData["نسبة التهيئة"] || 0,
              count: sectionData["عدد التهيئة"] || 0,
              color: '#c00000'
            }
          ];
  
          this.createHorizontalBarChart(sec.barId, barData);
        });
      })
      .catch(err => {
        console.error('Error fetching performance level stats:', err);
      });
  }
  
}
