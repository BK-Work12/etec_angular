import { Component, AfterViewInit } from '@angular/core';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { NgClass, CommonModule } from '@angular/common'; // ← add CommonModule
@Component({
  standalone: true,
  imports: [CommonModule, NgClass], // ← add CommonModule here
  selector: 'app-school-evaluations-results',
  templateUrl: './school-evaluations-results.component.html',
  styleUrls: ['./school-evaluations-results.component.tailwind.css']
})
export class SchoolEvaluationsResultsComponent implements AfterViewInit {
    // Track which group is currently active (default: group1)
  activeGroup: string = 'group1';

  verticalBarChart: Chart | null = null;
  private triPieChartsRefs: { [id: string]: Chart } = {};

  // زرّي التبديل (لو مستخدمينهم في الـHTML)
  activeButton: 'self' | 'external' = 'self';
  setActiveButton(button: 'self' | 'external'): void {
    this.activeButton = button;
  }

  constructor() {
    // تسجيل بلجن الداتا-ليبلز مرة وحدة
    Chart.register(ChartDataLabels);
  }

  ngAfterViewInit(): void {
    // إجبار الخريطة رمادي + تلوين عند الضغط
    this.initGrayMapWithClicks();

    // 1) ارسم الدونات في الـ TOP فقط
    this.createBiDonutChart('chartTop', this.randomSplit3());

    // 2) ارسم البار العمودي في الـ BOTTOM
    this.fetchSelfPerformanceLevels('الكل');

      // new gauges
  this.renderDomainsGauges();


    // NEW:
  this.recomputeClassificationCountsFromKPI();
  this.renderDomainsBars();
  this.renderDomainsDonut(this.computeAvgPercentFromClassification());

    this.renderDomainDonuts();  // ⬅️ ا

  }

  /** default = show all charts */
selectedSection: 'environment' | 'outcomes' | 'teaching' | 'management' | 'all' = 'all';

setSection(sec: typeof this.selectedSection) {
  this.selectedSection = sec;
}

// === KPI bindings ===
private readonly NATIONAL_TITLE = 'إجمالي مدارس التعليم العام في المملكة العربية السعودية';
kpiTitle: string = this.NATIONAL_TITLE;
kpiTotal: number = 4321;
kpiBoys: number  = 136;
kpiGirls: number = 273;

// Classification counts used by "عدد المدارس حسب التصنيف المدرسي"
private classificationCounts: { label: string; value: number; color: string }[] = [
  { label: 'التميز',   value: 204, color: '#00b050' },
  { label: 'التقدم',   value: 511, color: '#4269b8' },
  { label: 'الإنطلاق', value: 278, color: '#f49f51' },
  { label: 'التهيئة',  value:   1, color: '#c00000' }
];

private setKpiForRegion(regionName: string | null): void {
  this.kpiTitle = regionName ? `إجمالي مدارس التعليم العام في إدارة تعليم  ${regionName}` : this.NATIONAL_TITLE;

  const { total, boys, girls } = this.generateKpiNumbers();
  this.kpiTotal = total;
  this.kpiBoys  = boys;
  this.kpiGirls = girls;

  // Recompute classification counts based on the new KPI total
  this.recomputeClassificationCountsFromKPI();
  // Re-render charts that depend on classification counts
  this.renderDomainsBars();
  this.renderDomainsDonut(this.computeAvgPercentFromClassification());
}

private generateKpiNumbers(): { total: number; boys: number; girls: number } {
  const total = this.randInt(1500, 9000);
  const boys  = this.randInt(Math.floor(total * 0.35), Math.floor(total * 0.65));
  const girls = total - boys;
  return { total, boys, girls };
}

private randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Split the total into four categories with a stable distribution
private recomputeClassificationCountsFromKPI(): void {
  const total = this.kpiTotal || 0;
  if (total <= 0) {
    this.classificationCounts = this.classificationCounts.map(c => ({ ...c, value: 0 }));
    return;
  }
  // target ratios (can be tuned): تميز 18%, تقدم 52%, إنطلاق 28%, تهيئة 2%
  const ratios = [0.18, 0.52, 0.28, 0.02];
  const raw = ratios.map(r => Math.round(total * r));
  // adjust to sum exactly to total
  const diff = total - raw.reduce((s, v) => s + v, 0);
  if (diff !== 0) raw[1] += diff; // adjust "التقدم"
  this.classificationCounts = [
    { label: 'التميز',   value: raw[0], color: '#00b050' },
    { label: 'التقدم',   value: raw[1], color: '#4269b8' },
    { label: 'الإنطلاق', value: raw[2], color: '#f49f51' },
    { label: 'التهيئة',  value: raw[3], color: '#c00000' }
  ];
}

// Compute an average performance percent from the distribution (simple weighting)
private computeAvgPercentFromClassification(): number {
  const total = this.classificationCounts.reduce((s, c) => s + c.value, 0) || 1;
  // weights: تميز=95, تقدم=80, إنطلاق=65, تهيئة=45
  const weights = { 'التميز': 95, 'التقدم': 80, 'الإنطلاق': 65, 'التهيئة': 45 } as const;
  const sum = this.classificationCounts.reduce((s, c) => s + (c.value * (weights as any)[c.label]), 0);
  return Math.round(sum / total);
}

  /* ========================= Donut (3 ألوان) ========================= */
private createBiDonutChart(id: string, values: [number, number]): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return;

  // صغّر الشارت
  canvas.style.width = '120px';
  canvas.style.height = '120px';

  // تدمير أي شارت سابق
  if (this.triPieChartsRefs[id]) {
    this.triPieChartsRefs[id].destroy();
    delete this.triPieChartsRefs[id];
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const GREEN = '#1B8354';
  const GRAY  = '#D9D9D9';

  this.triPieChartsRefs[id] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: values,                   // [نسبة التقدم, الباقي]
        backgroundColor: [GREEN, GRAY],
        borderWidth: 0,
        hoverOffset: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      radius: '78%',                   // تصغير نسبي
      cutout: '50%',                   // فتحة أوسع لتوسيط النص
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (c) => {
              const v = c.parsed;
              return `${v.toFixed(0)}%`;
            }
          }
        },
        // لا نعرض داتا ليبلز على القطاعات إطلاقًا
        datalabels: {
          display: false
        }
      }
    },
    plugins: [{
      // نص مركزي واحد لقيمة التقدم (الأخضر فقط)
      id: 'centerSingleLabel',
      afterDraw: (chart) => {
        const ds = chart.data.datasets[0];
        if (!ds?.data?.length) return;
        const greenValue = Number(ds.data[0] || 0);      // أول عنصر = الأخضر
        const meta = chart.getDatasetMeta(0);
        const arc0: any = meta?.data?.[0];
        if (!arc0) return;

        const { ctx } = chart;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // مكان المركز
        const cx = arc0.x ?? chart.chartArea.left + (chart.chartArea.width / 2);
        const cy = arc0.y ?? chart.chartArea.top  + (chart.chartArea.height / 2);

        // نمط النص
        ctx.fillStyle = GREEN;
        ctx.font = "600 18px 'IBM Plex Sans Arabic', sans-serif";
        ctx.fillText(`${greenValue.toFixed(0)}%`, cx, cy);
        ctx.restore();
      }
    }]
  });
}



  /** Horizontal bars like the screenshot */
private domainsBarsChart: Chart | null = null;
private renderDomainsBars() {
  const el = document.getElementById('domains-bars') as HTMLCanvasElement | null;
  if (!el) return;
  // lock canvas height to avoid layout jumps that can cause auto-scrolling
  el.height = 250;
  const ctx = el.getContext('2d'); if (!ctx) return;

  // استخدم الحالة الحالية للقيم بدلاً من الثابتة
  const counts = this.classificationCounts;
  const total = counts.reduce((s,c)=>s+c.value,0);
  const perc  = total ? counts.map(c => (c.value/total)*100) : counts.map(() => 0);

  if (this.domainsBarsChart) { this.domainsBarsChart.destroy(); this.domainsBarsChart = null; }

  this.domainsBarsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: counts.map(c=>c.label),
      datasets: [{
        data: perc,
        backgroundColor: counts.map(c=>c.color),
        borderWidth: 0,
        barThickness: 24
      }]
    },
    options: {
      // شريط أفقي
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 0 },
      transitions: { active: { animation: { duration: 0 } } },
      layout: { padding: { left: 8, right: 8, top: 4, bottom: 4 } },

      // <<< أهم التغييرات للعكس >>>
      // 1) المحور الأفقي معكوس ليبدأ من 100% يميناً إلى 0% يساراً
      scales: {
  x: {
    beginAtZero: true,
    max: 100,
    reverse: true,
    grid: { display: false },       // يلغي الخلفية المخططة
    border: { display: false },     // يلغي حدود المحور
    ticks: { callback: (v:any)=>`${v}%` }
  },
  y: {
    position: 'right',
    grid: { display: false },
    border: { display: false },
    ticks: { font: { size: 13 } }
  }
}
,

      plugins: {
        legend: { display:false, rtl: true, textDirection: 'rtl' as any },
        tooltip: { rtl: true, textDirection: 'rtl' as any,
          callbacks: {
            label: (c) => {
              const i = c.dataIndex;
              return `${counts[i].label}: ${counts[i].value} (${perc[i].toFixed(1)}%)`;
            }
          }
        },
        // 3) وضع ملصقات الأرقام عند بداية الامتداد (يسار العمود بعد العكس)
        datalabels: {
          anchor: 'start',
          align: 'center',              // ← كان 'end'، أصبح 'start' بعد العكس
          offset: 18,
          color: '#111',
          font: { size: 13, family: "IBM Plex Sans Arabic, sans-serif" },
          formatter: (_v, ctx) => counts[ctx.dataIndex].value
        }
      }
    }
  });
}


/** Donut with center percentage */
private domainsDonutChart: Chart | null = null;
private renderDomainsDonut(avgPercent = 80.34) {
  const el = document.getElementById('domains-donut') as HTMLCanvasElement | null;
  if (!el) return;
  const ctx = el.getContext('2d'); if (!ctx) return;

  if (this.domainsDonutChart) { this.domainsDonutChart.destroy(); this.domainsDonutChart = null; }

  this.domainsDonutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['المتحقق','المتبقي'],
      datasets: [{
        data: [avgPercent, Math.max(0, 100 - avgPercent)],
        backgroundColor: ['#1B8354', '#E6E6E6'],
        borderWidth: 0
      }]
    },
    options: {
      cutout: '50%',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        // ⬅️ اخفاء أي Tooltip للقطاع الرمادي
        tooltip: {
          filter: (item) => item.dataIndex === 0, // يعرض فقط "المتحقق"
          callbacks: {
            label: () => `المتحقق: ${avgPercent.toFixed(2)}%`
          }
        },
        // ⬅️ لو كان ChartDataLabels مسجّل، لا تعرض أي أرقام على القطاعات
        datalabels: { display: false }
      }
    },
    plugins: [{
      id: 'centerText',
      afterDraw: (chart) => {
        const { ctx, chartArea } = chart;
        const x = (chartArea.left + chartArea.right)/2;
        const y = (chartArea.top + chartArea.bottom)/2;
        ctx.save();
        ctx.fillStyle = '#0f5132';
        ctx.font = "bold 20px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${avgPercent.toFixed(2)}%`, x, y);
        ctx.restore();
      }
    }]
  });
}



  private gaugeCharts: { [id: string]: Chart } = {};

private createHalfDonut(id: string, pct: number): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return;

  // lock the canvas size (attributes, not CSS)
  canvas.width = 240;
  canvas.height = 140;

  if (this.gaugeCharts[id]) {
    this.gaugeCharts[id].destroy();
    delete this.gaugeCharts[id];
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  this.gaugeCharts[id] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      // ⬅️ swapped so the first slice (start) is the grey "remaining"
      labels: ['المتبقي', 'المتحقق'],
      datasets: [{
        data: [Math.max(0, 100 - pct), pct],        // ⬅️ grey first, then green
        backgroundColor: ['#E6E6E6', '#1B8354'],    // ⬅️ grey then green
        borderWidth: 0
      }]
    },
    options: {
      responsive: false,
      maintainAspectRatio: true,
      rotation: 270,
      circumference: 180,
      cutout: '50%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: i => `${i.label}: ${i.parsed}%` }
        },
        datalabels: {
          anchor: 'end',
          align: 'bottom',
          offset: 500,
          clamp: false,
          formatter: (v: number) => `${v}%`
        }
      }
    },
    plugins: [{
      id: 'centerPct',
      afterDraw: (chart) => {
        // ⬅️ now the green value is at index 1
        const val = (chart.data.datasets?.[0].data?.[1] as number) ?? 0;
        const { ctx, chartArea } = chart;
        const x = (chartArea.left + chartArea.right) / 2;
        const y = chartArea.top + (chartArea.height * 0.72);
        ctx.save();
        ctx.font = "bold 18px 'IBM Plex Sans Arabic', sans-serif";
        ctx.fillStyle = '#0f5132';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${Math.round(val)}%`, x, y);
        ctx.restore();
      }
    }]
  });
}



private renderDomainsGauges(): void {
  // set your real values here
  this.createHalfDonut('gauge_env',     83);
  this.createHalfDonut('gauge_outcomes',81);
  this.createHalfDonut('gauge_teach',   88);
  this.createHalfDonut('gauge_admin',   89);
}

/* === Donut helper (مركز بنسبة) === */
private donuts: { [id:string]: Chart } = {};

private createDonut(id: string, percent: number): void {
  const el = document.getElementById(id) as HTMLCanvasElement | null;
  if (!el) return;

  // قفل الحجم لمنع التمدد
  el.width = 220; el.height = 220;

  if (this.donuts[id]) { this.donuts[id].destroy(); delete this.donuts[id]; }
  const ctx = el.getContext('2d'); if (!ctx) return;

  this.donuts[id] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['المتحقق','المتبقي'],
      datasets: [{
        data: [percent, Math.max(0, 100 - percent)],
        backgroundColor:['#1B8354','#E6E6E6'],
        borderWidth:0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '50%',
      plugins: { legend:{ display:false }, datalabels:{ display:false } }
    },
    plugins: [{
      id: 'centerPct',
      afterDraw: (chart) => {
        const { ctx, chartArea } = chart;
        const x = (chartArea.left + chartArea.right)/2;
        const y = (chartArea.top + chartArea.bottom)/2;
        ctx.save();
        ctx.fillStyle = '#0f5132';
        ctx.font = "bold 20px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const p = Math.round((chart.data.datasets?.[0].data?.[0] as number) ?? 0);
        ctx.fillText(`${p.toFixed ? p.toFixed(2) : p}%`, x, y);
        ctx.restore();
      }
    }]
  });
}

/* === استدعاء الأربعة === */
private renderDomainDonuts(): void {
  this.createDonut('dom-lead',       84.88);
  this.createDonut('dom-plan',       72.52);
  this.createDonut('dom-org',        78.09);
  this.createDonut('dom-community',  81.95);
}


// توليد قيمتين مجموعها 100 (أخضر غامق + رمادي)
private randomSplit3(minEach = 10): [number, number] {
  const total = 100;

  // قيمة عشوائية بين minEach و total - minEach
  const a = minEach + Math.round(Math.random() * (total - 2 * minEach));
  const b = total - a;

  return [a, b];
}


  // إعادة رسم الدونات (على chartTop فقط)
  private refreshTriPies(): void {
    this.createBiDonutChart('chartTop', this.randomSplit3());
  }

  /* ========================= الخريطة: رمادي + تلوين ========================= */
  // private initGrayMapWithClicks(): void {
  //   const regionMap: { [key: string]: string } = {
  //     'تبوك': 'Tabook',
  //     'الحدود الشمالية': 'Alhodood_alshamaliah',
  //     'جازان': 'Jazan',
  //     'الباحة': 'Albaha',
  //     'مكة المكرمة': 'Makkah_Almukaramah',
  //     'المدينة المنورة': 'Almadinah_Almonawarah',
  //     'الشرقية': 'sharqiya',
  //     'عسير': 'Aseer',
  //     'الرياض': 'riyadh',
  //     'الجوف': 'Aljaouf',
  //     'نجران': 'Najran',
  //     'حائل': 'Hail',
  //     'القصيم': 'Alqaseem'
  //   };

  //   const GRAY  = '#D9D9D9';
  //   const GREEN = '#1B8354';
  //   const $ = (id: string) => document.querySelector<SVGElement>(`#${id}`);

  //   const grayWholeMap = () => {
  //     const sample =
  //       $('Tabook') || $('Alhodood_alshamaliah') || $('Jazan') || $('Albaha');
  //     const rootSvg = sample?.closest('svg');
  //     if (rootSvg) {
  //       rootSvg.querySelectorAll<SVGElement>('path, polygon, rect, g').forEach(el => {
  //         (el as any).style.setProperty('fill', GRAY, 'important');
  //       });
  //     } else {
  //       Object.values(regionMap).forEach(id => {
  //         const el = $(id);
  //         if (el) el.style.setProperty('fill', GRAY, 'important');
  //       });
  //     }
  //   };

  //   const activateRegion = (name: string) => {
  //     grayWholeMap();
  //     const el = $(regionMap[name]);
  //     if (el) el.style.setProperty('fill', GREEN, 'important');

  //     // حدّث الرسوم حسب المنطقة
  //     this.refreshTriPies();            // حدّث الدونات
  //     this.fetchSelfPerformanceLevels(name); // حدّث البار العمودي
  //   };

  //   // أول تحميل: رمادي كامل
  //   grayWholeMap();
  //   requestAnimationFrame(grayWholeMap);

  //   // أربط الضغط على كل منطقة
  //   Object.keys(regionMap).forEach(r => {
  //     const el = $(regionMap[r]);
  //     if (!el) return;
  //     (el as any).style.cursor = 'pointer';
  //     el.addEventListener('click', () => activateRegion(r));
  //   });
  // }

private initGrayMapWithClicks(): void {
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
    'القصيم': 'Alqaseem',
    'جدة': 'Jeddah',
    'الطائف': 'taif',
    'الأحساء': 'ahsa'
  };

  const GRAY  = '#D9D9D9';
  const GREEN = '#1B8354';

  const $ = (id: string): SVGElement | null =>
    document.querySelector<SVGElement>(`#${id}`);

  // color all shapes in the same root <svg>
  const setWholeMapColor = (color: string): void => {
    const sample =
      $('Tabook') || $('Alhodood_alshamaliah') || $('Jazan') || $('Albaha');
    const root = sample?.closest('svg');
    if (root) {
      root.querySelectorAll<SVGElement>('path, polygon, rect, g').forEach((node) => {
        node.style.setProperty('fill', color, 'important');
      });
    } else {
      // fallback if svg isn't a single root
      Object.values(regionMap).forEach((rid) => {
        const node = $(rid);
        if (node) node.style.setProperty('fill', color, 'important');
      });
    }
  };

  const grayWholeMap  = () => setWholeMapColor(GRAY);
  const greenWholeMap = () => setWholeMapColor(GREEN);

  const activateRegion = (arabicName: string): void => {
    grayWholeMap();
    const node = $(regionMap[arabicName]);
    if (node) node.style.setProperty('fill', GREEN, 'important');

    this.refreshTriPies();
    this.setKpiForRegion?.(arabicName);   // ok if KPI helpers exist; otherwise remove
  };

  // initial gray, double-run after paint
  grayWholeMap();
  requestAnimationFrame(grayWholeMap);

  // root svg for dblclick
  const sample     = $('Tabook') || $('Alhodood_alshamaliah') || $('Jazan') || $('Albaha');
  const rootSvg    = sample?.closest('svg') as SVGElement | null;

  if (rootSvg) {
    rootSvg.addEventListener('dblclick', () => {
      greenWholeMap();
      this.refreshTriPies();
      this.setKpiForRegion?.(null);      // national title on whole-map dblclick
    });
  }

  // per-region listeners
  Object.keys(regionMap).forEach((r) => {
    const node = $(regionMap[r]);
    if (!node) return;
    (node as any).style.cursor = 'pointer';

    node.addEventListener('click', () => activateRegion(r));

    node.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      greenWholeMap();
      this.refreshTriPies();
      this.setKpiForRegion?.(null);
    });
  });
}



  /* ========================= Bar Chart (عمودي) ========================= */
private createVerticalBarChart(
  id: string,
  bars: { label: string; percentage: number; count: number; color: string }[]
): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // عرض 100% وارتفاع مناسب
  canvas.style.width = '100%';
  canvas.style.height = '240px';

  // دمّر القديم لو موجود
  if (this.verticalBarChart) {
    this.verticalBarChart.destroy();
    this.verticalBarChart = null;
  }

  // بلجن يلوّن منطقة الرسم بالأبيض
  const whiteChartArea = {
    id: 'whiteChartArea',
    beforeDraw: (chart: any) => {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(chartArea.left, chartArea.top, chartArea.width, chartArea.height);
      ctx.restore();
    }
  };

  this.verticalBarChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: bars.map(b => b.label),
      datasets: [{
        data: bars.map(b => b.percentage),
        backgroundColor: bars.map(b => b.color),
        borderWidth: 0,
        barThickness: 32
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      backgroundColor: '#ffffff',

      scales: {
        x: {
          beginAtZero: true,
          max: 100,
          reverse: true,
          grid: { display: false },            // إزالة الخطوط
          ticks: { callback: (v: any) => `${v}%` }
        },
        y: {
          position: 'right',
          grid: { display: false },            // إزالة الخطوط
          reverse: true,
          ticks: { font: { size: 13 } }
        }
      },

      plugins: {
        legend: { display: false },
        datalabels: {
          display : (ctx) => ctx.datasetIndex === 0,
          anchor  : 'start',
          align   : 'start',
          textAlign: 'center',
          offset  : 18,
          color   : 'black',
          font    : { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
          formatter: (_v, ctx2) => bars[ctx2.dataIndex].count
        },
        tooltip: { rtl: true, textDirection: 'rtl' as any }
      },

      layout: { padding: { left: 8, right: 8, top: 4, bottom: 4 } }
    },
    plugins: [whiteChartArea]
  });
}






    // Called from HTML switcher
  onGroupSwitch(groupKey: string): void {
    this.activeGroup = groupKey;
    // Re-fetch data (so it builds the correct group’s charts)
    // or if the data is already in memory, simply call handleFilterChange() again:
    // this.handleFilterChange();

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

  // ---------- جلب بيانات البار العمودي ----------
  async fetchSelfPerformanceLevels(region: string = "الكل"): Promise<void> {
    try {
      const apiUrl = `https://crimsonlingua.com/etec/self_performance_levels_count.php?secret_key=sk_92d82hd92hd928&key=key_923jdj92jdj9d92&region=${encodeURIComponent(region)}`;
      const resp = await fetch(apiUrl);
      if (!resp.ok) throw new Error(`HTTP Error: ${resp.status}`);

      const data = await resp.json();
      if (!data.results) {
        console.error("No 'results' in API response");
        return;
      }

      const perf = data.results;
      const barData = [
        { label: 'التهيئة',  percentage: perf["التهيئة"]?.percentage ?? 0,  count: perf["التهيئة"]?.number ?? 0,  color: '#c00000' },
        { label: 'الإنطلاق', percentage: perf["الانطلاق"]?.percentage ?? 0,  count: perf["الانطلاق"]?.number ?? 0,  color: '#f49f51' },
        { label: 'التقدم',   percentage: perf["التقدم"]?.percentage   ?? 0,  count: perf["التقدم"]?.number   ?? 0,  color: '#4269b8' },
        { label: 'التميز',   percentage: perf["التميز"]?.percentage   ?? 0,  count: perf["التميز"]?.number   ?? 0,  color: '#00b050' }
      ];

      // تقريب النسبة لشكل أنيق
      barData.forEach(item => {
        item.percentage = Number(item.percentage.toFixed(2));
      });

      // ارسم على chartBottom (مخصص للبار فقط)
      this.createVerticalBarChart('chartBottom', barData);
    } catch (err) {
      console.error('Failed to fetch self performance levels:', err);
    }
  }
}
