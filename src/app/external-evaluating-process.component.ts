import { Component, AfterViewInit } from '@angular/core';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';

@Component({
  selector: 'app-external-evaluating-process',
  templateUrl: './external-evaluating-process.component.html',
  styleUrls: ['./external-evaluating-process.component.css']
})

export class ExternalEvaluatingProcessComponent implements AfterViewInit {

  horizontalBarChartsRefs: { [key: string]: Chart } = {};

  donutChartsRefs: { [key: string]: Chart } = {};
  

  // Store the top donut chart and vertical bar chart instances
  topDonutChart: Chart | null = null;
  verticalBarChart: Chart | null = null;

  constructor() {
    // Register the ChartDataLabels plugin globally
    Chart.register(ChartDataLabels);
  }

  ngAfterViewInit(): void {
    // 1) Donut charts – default values (chartTop will be updated from API below)
    // this.createDonutChart('chartTop', 70);
    // this.createDonutChart('ended_education', 70);
    // this.createDonutChart('started_education', 70);
    this.valuationStatus_auto();

    // 2) Horizontal bar charts
    // this.createHorizontalBarChart('genderChart', [
    //   { label: 'بنين', percentage: 40, count: 10, color: '#1B8354' },
    //   { label: 'بنات', percentage: 70, count: 15, color: '#54C08A' }
    // ]);
    // this.createHorizontalBarChart('educationLevelChart', [
    //   { label: 'ثانوي', percentage: 30, count: 12, color: '#1B8354' },
    //   { label: 'متوسط', percentage: 80, count: 18, color: '#54C08A' },
    //   { label: 'إبتدائي', percentage: 25, count: 5, color: '#B8EACB' }
    // ]);
    // this.createHorizontalBarChart('educationTypeChart', [
    //   { label: 'حكومي', percentage: 60, count: 20, color: '#1B8354' },
    //   { label: 'أهلي', percentage: 90, count: 14, color: '#1B8354' },
    //   { label: 'عالمي', percentage: 45, count: 9, color: '#54C08A' },
    //   { label: 'هيئات', percentage: 90, count: 14, color: '#B8EACB' }
    // ]);

    this.fetchDemographicsStats("الكل");

    // 3) Fetch region data and update labels + path colors + overall top donut
    this.fetchRegionAverages();

    // 4) Attach click listeners so that clicking on a region updates chartTop and the vertical bar chart.
    const regionMap: { [key: string]: string } = {
      'تبوك': 'Tabook',
      'الحدود الشمالية': 'Alhodood_alshamaliah',
      'جازان': 'Jazan',
      'الباحة': 'Albaha',
      'مكة المكرمة': 'Makkah_Almukaramah',
      'المدينة المنورة': 'Almadinah_Almonawarah',
      'الشرقية': 'sharqiya',
      'عسير': 'Aseer',
      'الرياض': 'riyadh',
      'الجوف': 'Aljaouf',
      'نجران': 'Najran',
      'حائل': 'Hail',
      'القصيم': 'Alqaseem'
    };

    Object.keys(regionMap).forEach(regionName => {
      const pathEl = document.getElementById(regionMap[regionName]);
      if (pathEl) {
        pathEl.addEventListener('click', () => this.handleRegionClick(regionName));
      }
    });
  }

  // --------- Donut Chart (for top and others) ---------
  // the old one:
  // createDonutChart(id: string, percentage: number): void {
  //   const canvas = document.getElementById(id) as HTMLCanvasElement;
  //   if (!canvas) {
  //     console.error(`Canvas with id ${id} not found`);
  //     return;
  //   }
  //   canvas.style.display = 'block';
  //   canvas.style.margin = '0 auto';
  //   canvas.width = 280;
  //   canvas.height = 240;
  
  //   // If a chart already exists for this canvas, destroy it.
  //   if (this.donutChartsRefs[id]) {
  //     this.donutChartsRefs[id].destroy();
  //     delete this.donutChartsRefs[id];
  //   }
  
  //   const ctx = canvas.getContext('2d');
  //   if (!ctx) {
  //     console.error(`Failed to get context for canvas ${id}`);
  //     return;
  //   }
  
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
  //       beforeDraw: chart => {
  //         const { width, height, ctx } = chart;
  //         ctx.restore();
  //         ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
  //         ctx.textAlign = 'center';
  //         ctx.textBaseline = 'middle';
  //         ctx.fillStyle = '#000';
  //         const text = `${percentage.toFixed(2)}%`;
  //         const textX = Math.round((350 - ctx.measureText(text).width) / 2);
  //         const textY = height / 2;
  //         ctx.fillText(text, textX, textY);
  //         ctx.save();
  //       }
  //     }]
  //   });
  
  //   // Special handling for chartTop (if needed)
  //   if (id === 'chartTop') {
  //     this.topDonutChart = newChart;
  //   }
  
  //   // Store the new chart instance.
  //   this.donutChartsRefs[id] = newChart;
  // }
  // the new one:
    createDonutChart(id: string, percentage: number): void {
    const canvas = document.getElementById(id) as HTMLCanvasElement;
    if (!canvas) {
      console.error(`Canvas with id ${id} not found`);
      return;
    }
    canvas.style.display = 'block';
    canvas.style.margin = '0 auto';
    canvas.width = 280;
    canvas.height = 240;
  
    // destroy existing chart if any
    if (this.donutChartsRefs[id]) {
      this.donutChartsRefs[id].destroy();
      delete this.donutChartsRefs[id];
    }
  
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error(`Failed to get context for ${id}`);
      return;
    }
  
    // // choose color by percentage
    // let fillColor: string;
    // if      (percentage > 90) fillColor = '#00b050';
    // else if (percentage > 75) fillColor = '#4269b8';
    // else if (percentage > 50) fillColor = '#f49f51';
    // else                      fillColor = '#c00000';

      // **special case** these two so they always stay green
  let fillColor: string;
  if (id === 'started_education' || id === 'ended_education') {
    fillColor = '#1B8354';  // or whatever green you prefer
  } else {
    // dynamic thresholds for everything else
    if      (percentage > 90) fillColor = '#00b050';
    else if (percentage > 75) fillColor = '#4269b8';
    else if (percentage > 50) fillColor = '#f49f51';
    else                      fillColor = '#c00000';
  }
  
    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [percentage, 100 - percentage],
          backgroundColor: [ fillColor, '#FCFCFD' ],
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
        beforeDraw: chart => {
          const { width, height, ctx } = chart;
          ctx.restore();
          ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#000';
          const text = `${percentage.toFixed(2)}%`;
          const textX = Math.round((width) / 2);
          const textY = height / 2;
          ctx.fillText(text, textX, textY);
          ctx.save();
        }
      }]
    });
  
    if (id === 'chartTop') {
      this.topDonutChart = chart;
    }
    this.donutChartsRefs[id] = chart;
  }

  async valuationStatus(region: string): Promise<void> {
    try {
      const apiUrl = `https://crimsonlingua.com/etec/valuation_process.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}`;
      const resp = await fetch(apiUrl);
      if (!resp.ok) {
        throw new Error(`HTTP Error: ${resp.status}`);
      }
      const data = await resp.json();
      // Expected result: { "started_valuation": 73.5, "ended_valuation": 49.8 }
      if (data) {
        const started = Number(data.started_valuation);
        const ended   = Number(data.ended_valuation);
        // Update the two donut charts with the fetched data.
        this.createDonutChart('started_education', started);
        this.createDonutChart('ended_education', ended);
      }
    } catch (err) {
      console.error('Failed to fetch valuation process data:', err);
    }
  }

  async valuationStatus_auto(): Promise<void> {
    try {
      const apiUrl = `https://crimsonlingua.com/etec/valuation_process.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=all`;
      const resp = await fetch(apiUrl);
      if (!resp.ok) {
        throw new Error(`HTTP Error: ${resp.status}`);
      }
      const data = await resp.json();
      // Expected result: { "started_valuation": 73.5, "ended_valuation": 49.8 }
      if (data) {
        const started = Number(data.started_valuation);
        const ended   = Number(data.ended_valuation);
        // Update the two donut charts with the fetched data.
        this.createDonutChart('started_education', started);
        this.createDonutChart('ended_education', ended);
      }
    } catch (err) {
      console.error('Failed to fetch valuation process data:', err);
    }
  }
  
  // --------- Vertical Bar Chart ---------
  // createVerticalBarChart(
  //   id: string,
  //   bars: { label: string; percentage: number; count: number; color: string }[]
  // ): void {
  //   const canvas = document.getElementById(id) as HTMLCanvasElement;
  //   if (!canvas) return;
  //   canvas.style.display = 'block';
  //   canvas.style.margin  = '0 auto';

  //   const ctx = canvas.getContext('2d');
  //   if (!ctx) return;

  //   // Destroy previous vertical bar chart if exists.
  //   if (this.verticalBarChart) {
  //     this.verticalBarChart.destroy();
  //   }

  //   const newChart = new Chart(ctx, {
  //     type: 'bar',
  //     data: {
  //       labels: bars.map(b => b.label),
  //       datasets: [{
  //         data: bars.map(b => b.percentage),
  //         backgroundColor: bars.map(b => b.color),
  //         barThickness: 40
  //       }]
  //     },
  //     options: {
  //       responsive: true,
  //       maintainAspectRatio: false,
  //       scales: {
  //         y: {
  //           position: 'right',
  //           beginAtZero: true,
  //           max: 100,
  //           ticks: {
  //             stepSize: 20,
  //             callback: value => `${value}%`,
  //             font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 10 }
  //           },
  //           grid: { color: '#ddd' }
  //         },
  //         x: {
  //           ticks: {
  //             font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 14 }
  //           },
  //           grid: { display: false }
  //         }
  //       },
  //       plugins: {
  //         legend: { display: false },
  //         datalabels: {
  //           anchor: 'end',      // pin to the top edge of each bar
  //           align:  'center',   // center horizontally on that edge
  //           // offset: -6,         // negative → move up above the bar; tweak as needed
  //           color: 'black',
  //           font: { 
  //             size: 14, 
  //             family: 'IBM Plex Sans Arabic, sans-serif' 
  //           },
  //           formatter: (_val, ctx) => bars[ctx.dataIndex].count
  //         }
  //       }

  //     },
  //     // plugins: [{
  //     //   id: 'customBarLabels',
  //     //   afterDatasetsDraw: chart => {
  //     //     const { ctx } = chart;
  //     //     chart.getDatasetMeta(0).data.forEach((bar, index) => {
  //     //       const value = bars[index].count;
  //     //       ctx.save();
  //     //       // ctx.fillStyle = 'white';
  //     //       // ctx.font = "12px 'IBM Plex Sans Arabic', sans-serif";
  //     //       // ctx.textAlign = 'center';
  //     //       // ctx.textBaseline = 'middle';
  //     //       // ctx.fillText(value.toString(), bar.x, bar.y + 15);
  //     //       ctx.restore();
  //     //     });
  //     //   }
  //     // }]
  //   });

  //   this.verticalBarChart = newChart;
  // }

createVerticalBarChart(
  id: string,
  bars: { label: string; percentage: number; count: number; color: string }[]
): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (this.verticalBarChart) this.verticalBarChart.destroy();

  this.verticalBarChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: bars.map(b => b.label),
      datasets: [{
        data: bars.map(b => b.percentage),
        backgroundColor: bars.map(b => b.color),
        barThickness: 40
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          position: 'right',
          ticks: {
            callback: (value: any) => `${value}%`
          },
          grid: { color: '#ddd' }
        },
        x: {
          grid: { display: false }
        }
      },
      plugins: {
        legend: { display: false },
        datalabels: {
          display : ctx => ctx.datasetIndex === 0,
          anchor  : 'end',
          align   : 'end',
          textAlign: 'center',
          offset  : 8,
          color   : 'black',
          font    : { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
          formatter: (_v, ctx) => bars[ctx.dataIndex].count
        }
      }
    }
  });
}




  // --------- Horizontal Bar Chart ---------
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
    if (!ctx) {
      console.error(`Failed to get context for canvas ${id}`);
      return;
    }
    
    // If an existing chart is on this canvas, destroy it and delete its reference.
    if (this.horizontalBarChartsRefs[id]) {
      this.horizontalBarChartsRefs[id].destroy();
      delete this.horizontalBarChartsRefs[id];
    }
    
    const newChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: bars.map(b => b.label),
        datasets: [{
          data: bars.map(b => [100 - b.percentage, 100] as [number, number]),
          backgroundColor: bars.map(b => b.color),
          barThickness: 35
        }]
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
              callback: value => `${100 - Number(value)}%`,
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
            // offset: 12, 
            color: 'black',
            font: { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
            formatter: (_val, ctx2) => bars[ctx2.dataIndex].count
          },
          tooltip: {
            callbacks: {
              label: ctx2 => {
                const index = ctx2.dataIndex;
                const label = bars[index].label;
                const pct   = bars[index].percentage;
                return `${label}: ${pct}%`;
              }
            }
          }
        }
      }
    });
    
    // Save the new chart instance in the reference map
    this.horizontalBarChartsRefs[id] = newChart;
  }
  
  
  

  // --------- Fetch and Update Region Averages & Path Colors ---------
  // the old one
  // async fetchRegionAverages(): Promise<void> {
  //   try {
  //     const apiUrl = 'https://crimsonlingua.com/etec/external_region_avg.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92';
  //     const resp = await fetch(apiUrl);
  //     if (!resp.ok) {
  //       throw new Error(`HTTP Error: ${resp.status}`);
  //     }
  //     const data = await resp.json();

  //     // Mapping: region_name → { path: SVG path ID, label: span ID }
  //     const regionMap: { [key: string]: { path: string, label: string } } = {
  //       'تبوك':              { path: 'Tabook',                 label: 'Tabook-percent' },
  //       'الحدود الشمالية':   { path: 'Alhodood_alshamaliah',   label: 'Alhodood_alshamaliah-percent' },
  //       'جازان':            { path: 'Jazan',                  label: 'Jazan-percent' },
  //       'الباحة':           { path: 'Albaha',                 label: 'Albaha-percent' },
  //       'مكة المكرمة':      { path: 'Makkah_Almukaramah',     label: 'Makkah_Almukaramah-percent' },
  //       'المدينة المنورة':   { path: 'Almadinah_Almonawarah',  label: 'Almadinah_Almonawarah-percent' },
  //       'الشرقية':           { path: 'sharqiya',               label: 'sharqiya-percent' },
  //       'عسير':              { path: 'Aseer',                  label: 'Aseer-percent' },
  //       'الرياض':            { path: 'riyadh',                 label: 'riyadh-percent' },
  //       'الجوف':             { path: 'Aljaouf',                label: 'Aljaouf-percent' },
  //       'نجران':             { path: 'Najran',                 label: 'Najran-percent' },
  //       'حائل':              { path: 'Hail',                   label: 'Hail-percent' },
  //       'القصيم':            { path: 'Alqaseem',               label: 'Alqaseem-percent' }
  //     };

  //     let total = 0;
  //     let count = 0;
  //     data.results.forEach((item: any) => {
  //       const regionName = (item.region_name || '').trim();
  //       if (!regionMap[regionName]) {
  //         console.warn(`No mapping found for region: ${regionName}`);
  //         return;
  //       }
      
  //       const { path, label } = regionMap[regionName];
  //       const pathEl  = document.getElementById(path) as SVGPathElement | null;
  //       const labelEl = document.getElementById(label);
      
  //       const avgNum = Number(item.avg);
  //       total += avgNum;
  //       count++;
      
  //       const formatted = avgNum.toFixed(2) + '%';
  //       if (labelEl) {
  //         labelEl.textContent = formatted;
  //       } else {
  //         console.warn(`Label element not found: ${label}`);
  //       }
      
  //       // Custom interpolation: map 60% -> 0 and 80% -> 1. Adjust as desired.
  //       const t = Math.max(0, Math.min(1, (avgNum - 60) / 20));
  //       const fillColor = this.interpolateColor('#EBF8EE', '#1B8354', t);
      
  //       if (pathEl) {
  //         pathEl.setAttribute('fill', fillColor);
  //       } else {
  //         console.warn(`Path element not found: ${path}`);
  //       }
  //     });
      
  //     // Compute overall average from only processed regions
  //     const overallAvg = count > 0 ? Number((total / count).toFixed(2)) : 0;
  //     // Update the top donut chart with the computed overall average.
  //     this.createDonutChart('chartTop', overallAvg);
      
  //     // Also, update the vertical bar chart with self-performance for region "الكل"
  //     this.fetchSelfPerformanceLevels("الكل");
      
  //   } catch (err) {
  //     console.error('Failed to load region averages:', err);
  //   }
  // }

  // the new one:
 async fetchRegionAverages(): Promise<void> {
  try {
    const apiUrl = 'https://crimsonlingua.com/etec/external_region_avg.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92';
    const resp = await fetch(apiUrl);
    if (!resp.ok) throw new Error(`HTTP Error: ${resp.status}`);
    const data = await resp.json();

    // Mapping: region_name → { path: SVG path ID, label: span ID }
    const regionMap: { [key: string]: { path: string, label: string } } = {
      'تبوك':              { path: 'Tabook',               label: 'Tabook-percent' },
      'الحدود الشمالية':   { path: 'Alhodood_alshamaliah', label: 'Alhodood_alshamaliah-percent' },
      'جازان':             { path: 'Jazan',                label: 'Jazan-percent' },
      'الباحة':            { path: 'Albaha',               label: 'Albaha-percent' },
      'مكة المكرمة':       { path: 'Makkah_Almukaramah',   label: 'Makkah_Almukaramah-percent' },
      'المدينة المنورة':   { path: 'Almadinah_Almonawarah',label: 'Almadinah_Almonawarah-percent' },
      'الشرقية':           { path: 'sharqiya',             label: 'sharqiya-percent' },
      'عسير':              { path: 'Aseer',                label: 'Aseer-percent' },
      'الرياض':            { path: 'riyadh',               label: 'riyadh-percent' },
      'الجوف':             { path: 'Aljaouf',              label: 'Aljaouf-percent' },
      'نجران':             { path: 'Najran',               label: 'Najran-percent' },
      'حائل':              { path: 'Hail',                 label: 'Hail-percent' },
      'القصيم':            { path: 'Alqaseem',             label: 'Alqaseem-percent' }
    };

    let total = 0;
    let count = 0;

    data.results.forEach((item: any) => {
      const regionName = (item.region_name || '').trim();
      const mapEntry = regionMap[regionName];
      if (!mapEntry) {
        console.warn(`No mapping for region: ${regionName}`);
        return;
      }

      const { path, label } = mapEntry;
      const pathEl  = document.getElementById(path) as SVGPathElement | null;
      const labelEl = document.getElementById(label);

      const avgNum = Number(item.avg);
      total += avgNum;
      count++;

      // update label
      if (labelEl) {
        labelEl.textContent = avgNum.toFixed(2) + '%';
      } else {
        console.warn(`Label element not found: ${label}`);
      }

      // decide fillColor by discrete thresholds:
      let fillColor: string;
      if      (avgNum > 90) fillColor = '#00b050';
      else if (avgNum > 75) fillColor = '#4269b8';
      else if (avgNum > 50) fillColor = '#f49f51';
      else                  fillColor = '#c00000';

      if (pathEl) {
        pathEl.setAttribute('fill', fillColor);
      } else {
        console.warn(`Path element not found: ${path}`);
      }
    });

    // overall average
    const overallAvg = count > 0 ? Number((total / count).toFixed(2)) : 0;
    this.createDonutChart('chartTop', overallAvg);
    this.fetchSelfPerformanceLevels("الكل");
  } catch (err) {
    console.error('Failed to load region averages:', err);
  }
}

  // --------- Fetch and Update Self-Performance Levels for Vertical Bar Chart ---------
  async fetchSelfPerformanceLevels(region: string = "الكل"): Promise<void> {
    try {
      const apiUrl = `https://crimsonlingua.com/etec/self_performance_levels_count.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}`;
      const resp = await fetch(apiUrl);
      if (!resp.ok) {
        throw new Error(`HTTP Error: ${resp.status}`);
      }
      const data = await resp.json();
      if (!data.results) {
        console.error("No 'results' found in self_performance_levels_count API response");
        return;
      }
      const perf = data.results;
      const barData = [
        { label: 'التهيئة',  percentage: perf["التهيئة"]?.percentage ?? 0,  count: perf["التهيئة"]?.number ?? 0,  color: '#c00000' },
        { label: 'الإنطلاق', percentage: perf["الانطلاق"]?.percentage ?? 0,  count: perf["الانطلاق"]?.number ?? 0,  color: '#f49f51' },
        { label: 'التقدم',   percentage: perf["التقدم"]?.percentage   ?? 0,  count: perf["التقدم"]?.number   ?? 0,  color: '#4269b8' },
        { label: 'التميز',   percentage: perf["التميز"]?.percentage   ?? 0,  count: perf["التميز"]?.number   ?? 0,  color: '#00b050' }
      ];
      barData.forEach(item => {
        item.percentage = Number(item.percentage.toFixed(2));
      });
      this.createVerticalBarChart('chartBottom', barData);
    } catch (err) {
      console.error('Failed to fetch self performance levels:', err);
    }
  }

  async fetchDemographicsStats(region: string = "الكل"): Promise<void> {
    try {
      const apiUrl = `https://crimsonlingua.com/etec/self_demographics_stats.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}`;
      const resp = await fetch(apiUrl);
      if (!resp.ok) {
        throw new Error(`HTTP Error: ${resp.status}`);
      }
      const data = await resp.json();
      // Expected data structure:
      // {
      //   "الجنس": { "بنات": {number, percentage}, "بنين": {number, percentage} },
      //   "المرحلة": { "المرحلة الإبتدائية": {number, percentage}, "المرحلة المتوسطة": {…}, "المرحلة الثانوية": {...} },
      //   "نوع التعلم": { "حكومي": {number, percentage}, "عالمي وأجنبي": {…}, "أهلي": {...}, "الهيئة الملكية": {...} }
      // }
  
      // Process "الجنس"
      const genderData = data["الجنس"];
      const genderBars = Object.keys(genderData).map(key => {
        return {
          label: key,
          percentage: Number(genderData[key].percentage.toFixed(2)),
          count: genderData[key].number,
          // Example colors—you can adjust as needed.
          color: key === "بنات" ? '#54C08A' : '#1B8354'
        };
      });
  
      // Process "المرحلة"
      const stageData = data["المرحلة"];
      const stageBars = Object.keys(stageData).map(key => {
        return {
          label: key,
          percentage: Number(stageData[key].percentage.toFixed(2)),
          count: stageData[key].number,
          // Example colors:
          color: key === "المرحلة الإبتدائية" ? '#B8EACB' : key === "المرحلة المتوسطة" ? '#54C08A' : '#1B8354'
        };
      });
  
      // Process "نوع التعلم"
      const typeData = data["نوع التعلم"];
      const typeBars = Object.keys(typeData).map(key => {
        return {
          label: key,
          percentage: Number(typeData[key].percentage.toFixed(2)),
          count: typeData[key].number,
          // Example colors:
          color: key === "حكومي" ? '#14573A' :
                 key === "عالمي وأجنبي" ? '#54C08A' :
                 key === "أهلي" ? '#1B8354' : '#B8EACB'
        };
      });
  
      // Update your horizontal bar charts with the new data:
      this.createHorizontalBarChart('genderChart', genderBars);
      this.createHorizontalBarChart('educationLevelChart', stageBars);
      this.createHorizontalBarChart('educationTypeChart', typeBars);
  
    } catch (err) {
      console.error('Failed to fetch self demographics stats:', err);
    }
  }
  

  /**
   * Interpolates between two hex colors (#RRGGBB) based on t in [0, 1].
   * t = 0 → startColor; t = 1 → endColor.
   */
  private interpolateColor(startHex: string, endHex: string, t: number): string {
    const start = this.hexToRgb(startHex);
    const end   = this.hexToRgb(endHex);
    const r = Math.round(start.r + (end.r - start.r) * t);
    const g = Math.round(start.g + (end.g - start.g) * t);
    const b = Math.round(start.b + (end.b - start.b) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    hex = hex.replace(/^#/, '');
    const bigint = parseInt(hex, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8)  & 255,
      b: bigint & 255
    };
  }

  // --------- Handle Region Click ---------
  handleRegionClick(regionName: string): void {
    // Fetch region-specific overall avg from external_region_avg API and update chartTop,
    // then update the vertical bar chart with self-performance levels for the clicked region.
    const apiUrl = 'https://crimsonlingua.com/etec/external_region_avg.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92';
    fetch(apiUrl)
      .then(res => res.json())
      .then(data => {
        if (data.results && Array.isArray(data.results)) {
          const regionData = data.results.find((item: any) =>
            (item.region_name || '').trim() === regionName
          );
          const avg = regionData ? Number(regionData.avg) : 70;
          this.createDonutChart('chartTop', avg);
          // Update the vertical bar chart with region-specific performance data.
          this.fetchSelfPerformanceLevels(regionName);
          // Call the new valuationStatus function for the clicked region.
          this.valuationStatus(regionName);

          this.fetchDemographicsStats(regionName);

        }
      })
      .catch(err => console.error('Error in handleRegionClick:', err));
  }
}
