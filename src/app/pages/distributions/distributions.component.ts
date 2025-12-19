import { Component, AfterViewInit } from '@angular/core';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';



@Component({
  selector: 'app-distributions',
  standalone: true,
  imports: [],
  templateUrl: './distributions.component.html',
  styleUrl: './distributions.component.tailwind.css'
})
export class DistributionsComponent  implements AfterViewInit {

  private groupSizes: number[] = [4, 2, 2, 2];

    // Track which group is currently active (default: group1)
  activeGroup: string = 'group1';

  verticalBarChart: Chart | null = null;
  private triPieChartsRefs: { [id: string]: Chart } = {};

// يرسم دونت علوية بنمط (أخضر + رمادي) ويخزن المرجع
private createBiDonutChart(id: string, values: [number, number]): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d'); if (!ctx) return;

  // دمّر القديم إن وُجد
  if (this.triPieChartsRefs[id]) {
    this.triPieChartsRefs[id].destroy();
    delete this.triPieChartsRefs[id];
  }

  // حوّل القيم إلى نسبة خضراء (0..100)
  const a = Number(values?.[0] ?? 0);
  const b = Number(values?.[1] ?? 0);
  const sum = Math.max(0.0001, a + b);
  const percent = Math.max(0, Math.min(100, (a / sum) * 100));

  // استخدم دالة الدونت الخضراء (شريحتين فقط + نص في المنتصف)
  this.triPieChartsRefs[id] = this.donutGreen(ctx, percent, { big: true });
}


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
  // Wait for DOM to be fully ready to prevent stretching
  setTimeout(() => {
    // map + top donut + bar + other charts (as you already have)
    this.initGrayMapWithClicks();
    this.createBiDonutChart('chartTop', this.randomSplit3());
    this.fetchSelfPerformanceLevels('الكل');
    this.renderDomainsGauges();
    this.renderDomainsBars();
    this.renderDomainsDonut(80.34);
    this.renderDomainDonuts();

    // ⬅️ instead of 5 manual arrays, just randomize them all:
    this.renderAllDistributionChartsRandom();

    this.initComparisonBlock();
    // Removed duplicate updateSmallDonuts calls - initComparisonBlock already handles initialization
  }, 100);
}


  /** default = show all charts */
selectedSection: 'environment' | 'outcomes' | 'teaching' | 'management' | 'all' = 'all';

setSection(sec: typeof this.selectedSection) {
  this.selectedSection = sec;
}


// إرجاع نسبة المنطقة حسب الجهة (يسار/يمين)
getRegionVal(side: 'left' | 'right', region: string): number {
  const right: Record<string, number> = {
    'إدارة تعليم الرياض': 80,
    'إدارة تعليم جدة': 70,
    'إدارة تعليم الشرقية': 75
  };
  const left: Record<string, number> = {
    'إدارة تعليم الرياض': 70,
    'إدارة تعليم جدة': 65,
    'إدارة تعليم الشرقية': 60
  };
  const dict = side === 'right' ? right : left;
  return dict[region] ?? (side === 'right' ? 80 : 70);
}


/** يجهّز قسم المقارنة (Chart.js) ويحدّثه عند تغيير السلكتات */
// مراجع الدونات الكبيرة
private compareLeftChart: Chart | null = null;
private compareRightChart: Chart | null = null;
/** ➋ مراجع الدونات الصغيرة لكل جانب */
private smallDonuts: Record<string, Chart> = {};

/** ➌ البناء: يخزّن مراجع الدونات الصغيرة لتتحدث لاحقاً */
private buildSide(
  sideEl: HTMLElement,
  widthValue: (i: number) => number,
  idPrefix: 'l' | 'r'
) {
  const groups = [
    { t: 'الإدارة المدرسية', s: ['التخطيط','قيادة العملية التعليمية','المجتمع المدرسي','التطوير المؤسسي'] },
    { t: 'التعليم والتعلم', s: ['بناء الخبرات','تقويم التعليم'] },
    { t: 'نواتج التعلم',   s: ['نواتج التعلم','التطور الشخصي والصحي والاجتماعي'] },
    { t: 'البيئة المدرسية', s: ['المبنى المدرسي','الأمن والسلامة'] }
  ];

  groups.forEach((grp, i) => {
    const layoutCls = grp.s.length === 4 ? 'layout-4' : (grp.s.length === 2 ? 'layout-2' : '');
    const row = document.createElement('div');
    row.className = 'comparison-row';
const pct = Math.round(widthValue(i));
row.innerHTML = `
  <div class="comparison-bar">
    <span class="info-text">${grp.t}</span>

    <!-- نفرض LTR هنا عشان "اليسار" يكون يسار فعلاً -->
    <div class="bar green" dir="rtl">
      <div
      dir="ltr"
        class="bar-fill"
        id="${idPrefix}-bar-${i}"
        style="
          width:${pct}%;
          display:flex;               /* عشان نقدر نضبط المحاذاة */
          align-items:center;
          justify-content:flex-start; /* النص يبدأ من اليسار */
          padding-left:12px;          /* مسافة بسيطة من الحافة */
        "
      >
        <span
          class="bar-pct"
          style="
            color:#fff;               /* أبيض */
            font-weight:800;          /* أعرض شوي */
            font-size:15px;
            line-height:1;
            text-shadow:0 1px 2px rgba(0,0,0,.35); /* تباين على الأخضر */
          "
        >
          ${pct}%
        </span>
      </div>
    </div>
  </div>

  <div class="donuts-container ${layoutCls}">
    ${grp.s.map((s, j) => `
      <div class="donut-wrap">
        <canvas class="donut-chart" id="${idPrefix}-${i}-${j}"></canvas>
        <div class="donut-label">${s}</div>
      </div>
    `).join('')}
  </div>
`;



    sideEl.appendChild(row);
  });

  // إنشاء الدونات الصغيرة وتخزين مراجعها
  groups.forEach((grp, i) => {
    grp.s.forEach((_, j) => {
      const id = `${idPrefix}-${i}-${j}`;
      const cv = document.getElementById(id) as HTMLCanvasElement | null;
      if (!cv) return;
      cv.width = 72; cv.height = 72;
      const ctx = cv.getContext('2d'); if (!ctx) return;
      this.smallDonuts[id] = this.donutGreen(ctx, 15, { big: false }); // قيمة ابتدائية
    });
  });
}


// /** ➊ تحديث الدونات الكبيرة بدون أي gap (تعتمد على _setPercent) */
private updateGreenDonut(chart: Chart | null, val: number, percentId: string) {
  if (!chart) return;
  const p = Math.max(0, Math.min(100, val));
  (chart as any)._setPercent?.(p);               // يحدّث dataset إلى [p, 100-p]
  const el = document.getElementById(percentId);
  if (el) el.textContent = `${Math.round(p)}%`;


}

private recomputeGroupBars(side: 'l' | 'r'): void {
  this.groupSizes.forEach((len, i) => {
    let sum = 0, cnt = 0;
    for (let j = 0; j < len; j++) {
      const ch: any = this.smallDonuts[`${side}-${i}-${j}`];
      const p = ch?.__getPercent?.();
      if (typeof p === 'number') { sum += p; cnt++; }
    }
    const avg = cnt ? (sum / cnt) : 0;
    const bar = document.getElementById(`${side}-bar-${i}`) as HTMLElement | null;
    if (bar) {
      bar.style.width = `${avg}%`;
      const label = bar.querySelector('.bar-pct') as HTMLElement | null;
      if (label) label.textContent = `${Math.round(avg)}%`;
    }
  });
}



/** ➍ تحديث كل الدونات الصغيرة لجانب معيّن بقيم جديدة (بدون gap) */
private updateSmallDonuts(
  side: 'l' | 'r',
  values: number[][]
) {
  values.forEach((arr, i) => {
    arr.forEach((val, j) => {
      const id = `${side}-${i}-${j}`;
      const ch = this.smallDonuts[id] as any;
      if (!ch) return;
      const p = Math.max(0, Math.min(100, val));
      ch._setPercent?.(p);
    });
  });

  // ⬅️ مهم: أعِد حساب أشرطة هذا الجانب بعد التحديث
  this.recomputeGroupBars(side);
}


/** ➎ دالة إنشاء الدونات الخضراء/الرمادية فقط (تُستدعى من buildSide وغيره) */
private donutGreen(
  ctx: CanvasRenderingContext2D,
  percent: number,
  { big }: { big: boolean }
) {
  const COLOR_GREEN = '#1B8354';
  const COLOR_TRACK = '#E6E6E6';

  const centerPercentPlugin = (getValue: () => number, fontSize = 18) => ({
    id: 'centerPercent',
    afterDraw(chart: any) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const x = (chartArea.left + chartArea.right) / 2;
      const y = (chartArea.top + chartArea.bottom) / 2;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLOR_GREEN;
      ctx.font = `bold ${fontSize}px 'IBM Plex Sans Arabic', Tahoma, sans-serif`;
      ctx.fillText(`${Math.round(getValue())}%`, x, y);
      ctx.restore();
    }
  });

  let current = Math.max(0, Math.min(100, percent));

  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['المتحقق', 'المتبقي'],
      datasets: [{
        data: [current, 100 - current],
        backgroundColor: [COLOR_GREEN, COLOR_TRACK],
        borderWidth: 0
      }]
    },
    options: {
      responsive: big,
      maintainAspectRatio: big ? false : true,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
        datalabels: { display: false }
      }
    },
    plugins: [centerPercentPlugin(() => current, big ? 22 : 16)]
  });

(chart as any)._setPercent = (p: number) => {
  current = Math.max(0, Math.min(100, p));
  const ds = chart.data.datasets[0];
  ds.data = [current, 100 - current];
  (ds as any).backgroundColor = [COLOR_GREEN, COLOR_TRACK];
  chart.update();
};

// ترجع آخر نسبة مرسومة لهذا الدونت
(chart as any).__getPercent = (): number => current;

return chart;

}



/** يبني بلوك المقارنة بالكامل (الدونات الكبيرة + الصفوف الصغيرة) */
initComparisonBlock(): void {
  // نفضي مراجع الدوناتات الصغيرة قبل أي بناء جديد
  this.smallDonuts = {};

  const groups = [
    { t: 'الإدارة المدرسية', s: ['التخطيط','قيادة العملية التعليمية','المجتمع المدرسي','التطوير المؤسسي'] },
    { t: 'التعليم والتعلم', s: ['بناء الخبرات','تقويم التعليم'] },
    { t: 'نواتج التعلم',   s: ['نواتج التعلم','التطور الشخصي والصحي والاجتماعي'] },
    { t: 'البيئة المدرسية', s: ['المبنى المدرسي','الأمن والسلامة'] }
  ];
  const bData = [
    { blue: 60, orange: 40 },
    { blue: 50, orange: 50 },
    { blue: 70, orange: 30 },
    { blue: 55, orange: 45 }
  ];

  // الدونات الكبيرة (شريحتين: أخضر + رمادي)
  const leftCv  = document.getElementById('chartBlue')   as HTMLCanvasElement | null;
  const rightCv = document.getElementById('chartOrange') as HTMLCanvasElement | null;
  if (leftCv?.getContext('2d'))  this.compareLeftChart  = this.donutGreen(leftCv.getContext('2d')!, 70, { big: true });
  if (rightCv?.getContext('2d')) this.compareRightChart = this.donutGreen(rightCv.getContext('2d')!, 80, { big: true });

  // بناء الصفوف الصغيرة + إنشاء الدوناتات الصغيرة وتخزين مراجعها
  const left  = document.getElementById('leftSection');
  const right = document.getElementById('rightSection');
  if (!left || !right) return;

  left.querySelectorAll('.comparison-row').forEach(n => n.remove());
  right.querySelectorAll('.comparison-row').forEach(n => n.remove());

  this.buildSide(left,  i => bData[i].blue,   'l');
  this.buildSide(right, i => bData[i].orange, 'r');

  // سلكتات الوسط + تحديث الدونات الكبيرة والصغيرة
  const regionValsRight: Record<string, number> = {
    'إدارة تعليم الرياض': 80,
    'إدارة تعليم جدة': 70,
    'إدارة تعليم الشرقية': 75
  };
  const regionValsLeft: Record<string, number> = {
    'إدارة تعليم الرياض': 70,
    'إدارة تعليم جدة': 65,
    'إدارة تعليم الشرقية': 60
  };

  const selRight = document.getElementById('selectRight') as HTMLSelectElement | null;
  const selLeft  = document.getElementById('selectLeft')  as HTMLSelectElement | null;

  console.log('selectRight element:', selRight);
  console.log('selectLeft element:', selLeft);

  if (selRight) {
    selRight.addEventListener('change', (e: Event) => {
      console.log('selectRight changed to:', (e.target as HTMLSelectElement).value);
      const region = (e.target as HTMLSelectElement).value;
      const val = regionValsRight[region] ?? 80;
      this.updateGreenDonut(this.compareRightChart, val, 'rightPercent');
      this.updateSmallDonuts('r', this.getSmallValuesFor('right', region)); // ⬅️ تحديث الصغيرة يمين
    });
  } else {
    console.error('selectRight element not found!');
  }

  if (selLeft) {
    selLeft.addEventListener('change', (e: Event) => {
      console.log('selectLeft changed to:', (e.target as HTMLSelectElement).value);
      const region = (e.target as HTMLSelectElement).value;
      const val = regionValsLeft[region] ?? 70;
      this.updateGreenDonut(this.compareLeftChart,  val, 'leftPercent');
      this.updateSmallDonuts('l', this.getSmallValuesFor('left', region));  // ⬅️ تحديث الصغيرة يسار
    });
  } else {
    console.error('selectLeft element not found!');
  }

  // تزامن ابتدائي مع القيم الحالية للسلكتات
  const initLeft  = selLeft?.value  ?? 'إدارة تعليم الرياض';
  const initRight = selRight?.value ?? 'إدارة تعليم الرياض';
  this.updateSmallDonuts('l', this.getSmallValuesFor('left',  initLeft));
  this.updateSmallDonuts('r', this.getSmallValuesFor('right', initRight));
  this.recomputeGroupBars('l');
this.recomputeGroupBars('r');

}



  /* ========================= Donut (3 ألوان) ========================= */
// private createBiDonutChart(id: string, values: [number, number]): void {
//   const canvas = document.getElementById(id) as HTMLCanvasElement | null;
//   if (!canvas) return;

//   // تدمير أي شارت سابق في نفس الكانفس
//   if (this.triPieChartsRefs[id]) {
//     this.triPieChartsRefs[id].destroy();
//     delete this.triPieChartsRefs[id];
//   }

//   const ctx = canvas.getContext('2d');
//   if (!ctx) return;

//   // فقط أخضر غامق ورمادي
//   const COLORS = ['#1B8354', '#D9D9D9'];
//   // const LABELS = ['أتمت التقويم', 'لم تبدأ التقويم'];

//   this.triPieChartsRefs[id] = new Chart(ctx, {
//     type: 'doughnut',
//     data: {
//       // labels: LABELS,
//       datasets: [{
//         data: values,
//         backgroundColor: COLORS,
//         borderWidth: 0
//       }]
//     },
//     options: {
//       cutout: '50%',
//       responsive: true,
//       maintainAspectRatio: false,
//       plugins: {
//         legend: {
//           display: true,
//           position: 'bottom',
//           labels: {
//             usePointStyle: true,
//             pointStyle: 'rect',
//             padding: 20,
//             font: { size: 14, family: "IBM Plex Sans Arabic, sans-serif" }
//           }
//         },
//         tooltip: {
//           callbacks: {
//             label: (c) => `${c.label}: ${c.parsed}%`
//           }
//         },
//         datalabels: {
//           formatter: (v: number) => `${Number(v).toFixed(0)}%`,
//           color: (ctx: any) => {
//             const bg = ctx.dataset.backgroundColor[ctx.dataIndex];
//             return bg === '#D9D9D9' ? '#000' : '#fff';
//           },
//           font: { size: 0, weight: 600 },
//           anchor: 'center',
//           align: 'center',
//           clamp: true
//         }
//       }
//     },
//     plugins: [{
//       id: 'centerLabelsFix',
//       afterDraw: (chart) => {
//         const { ctx } = chart;
//         ctx.save();
//         ctx.textAlign = 'center';
//         ctx.textBaseline = 'middle';
//         ctx.font = "14px 'IBM Plex Sans Arabic', sans-serif";

//         const dataset = chart.getDatasetMeta(0);
//         if (!dataset || !dataset.data) { ctx.restore(); return; }

//         (dataset.data as any[]).forEach((arc, i) => {
//           if (!arc) return;

//           const value = (chart.data.datasets[0].data?.[i] as number) ?? 0;
//           const start = arc.startAngle ?? 0;
//           const end   = arc.endAngle ?? 0;
//           const angle = (start + end) / 2;
//           const outer = arc.outerRadius ?? 0;
//           const inner = arc.innerRadius ?? 0;
//           const radius = (outer + inner) / 2;
//           const x = (arc.x ?? 0) + Math.cos(angle) * radius;
//           const y = (arc.y ?? 0) + Math.sin(angle) * radius;

//           ctx.fillStyle =
//             (chart.data.datasets[0].backgroundColor as string[])[i] === '#D9D9D9'
//               ? '#000' : '#fff';
//           ctx.fillText(`${value.toFixed(0)}%`, x, y);
//         });

//         ctx.restore();
//       }
//     }]
//   });
// }

private getSmallValuesFor(
  side: 'left' | 'right',
  region: string
): number[][] {
  // قيم تجريبية — غيّرها حسب بياناتك
  const mapLeft: Record<string, number[][]> = {
    'إدارة تعليم الرياض':   [[84,72,78,82],[69,31],[75,25],[90,10]],
    'إدارة تعليم جدة':      [[70,55,68,62],[51,49],[65,35],[60,40]],
    'إدارة تعليم الشرقية':  [[60,58,66,64],[47,53],[62,38],[58,42]]
  };
  const mapRight: Record<string, number[][]> = {
    'إدارة تعليم الرياض':   [[81,70,77,80],[64,36],[73,27],[88,12]],
    'إدارة تعليم جدة':      [[68,52,66,60],[49,51],[62,38],[58,42]],
    'إدارة تعليم الشرقية':  [[63,60,67,65],[50,50],[61,39],[57,43]]
  };

  const m = side === 'left' ? mapLeft : mapRight;
  // شكل افتراضي يُطابق أطوال المجموعات (4,2,2,2)
  return m[region] ?? [[50,50,50,50],[50,50],[50,50],[50,50]];
}


  /** Horizontal bars like the screenshot */
private domainsBarsChart: Chart | null = null;
private renderDomainsBars() {
  const el = document.getElementById('domains-bars') as HTMLCanvasElement | null;
  if (!el) return;
  const ctx = el.getContext('2d'); if (!ctx) return;

  // القيم (كما هي)
  const counts = [
    { label: 'التميز',   value: 204, color: '#00b050' },
    { label: 'التقدم',   value: 511, color: '#4269b8' },
    { label: 'الإنطلاق', value: 278, color: '#f49f51' },
    { label: 'التهيئة',  value:   1, color: '#c00000' }
  ];
  const total = counts.reduce((s,c)=>s+c.value,0);
  const perc  = counts.map(c => (c.value/total)*100);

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
      layout: { padding: { left: 8, right: 8, top: 4, bottom: 4 } },

      // <<< أهم التغييرات للعكس >>>
      // 1) المحور الأفقي معكوس ليبدأ من 100% يميناً إلى 0% يساراً
      scales: {
        x: {
          beginAtZero: true,
          max: 100,
          reverse: true,               // ← يعكس اتجاه الامتداد
          grid: { color: '#e5e7eb' },
          ticks: { callback: (v)=>`${v}%` }
        },
        // 2) التسميات على يمين الرسم لتتوافق مع RTL
        y: {
          position: 'right',           // ← ينقل التسميات لليمين
          grid: { display:false },
          ticks: { font: { size: 13 } }
        }
      },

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

    // refresh visuals when a region is chosen
    this.refreshTriPies();
    this.fetchSelfPerformanceLevels(arabicName);
    this.renderAllDistributionChartsRandom(); // ⬅️ regenerate distributions
  };

  // initial gray, double-run after paint
  grayWholeMap();
  requestAnimationFrame(grayWholeMap);

  // root svg for dblclick
  const sample  = $('Tabook') || $('Alhodood_alshamaliah') || $('Jazan') || $('Albaha');
  const rootSvg = sample?.closest('svg') as SVGElement | null;

  if (rootSvg) {
    // double-click anywhere on the map → whole map green + regenerate charts
    rootSvg.addEventListener('dblclick', () => {
      greenWholeMap();
      this.refreshTriPies();
      this.fetchSelfPerformanceLevels('الكل');
      this.renderAllDistributionChartsRandom(); // ⬅️ regenerate distributions
    });
  }

  // per-region listeners
  Object.keys(regionMap).forEach((r) => {
    const node = $(regionMap[r]);
    if (!node) return;
    (node as any).style.cursor = 'pointer';

    node.addEventListener('click', () => activateRegion(r));

    node.addEventListener('dblclick', (e) => {
      e.stopPropagation();              // don't bubble to root
      greenWholeMap();
      this.refreshTriPies();
      this.fetchSelfPerformanceLevels('الكل');
      this.renderAllDistributionChartsRandom(); // ⬅️ regenerate distributions
    });
  });
}

/** random int */
private rint(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** build histogram-like distribution with the same bins you already use */
private makeDistributionItems(): { label: string; value: number }[] {
  const bins = [
    '10-14','15-19','35-39','40-44','45-49','50-54','55-59','60-64',
    '65-69','70-74','75-79','80-84','85-89','90-94','95-100'
  ];

  // create a bell-ish shape: small on edges, larger in the middle
  return bins.map((label, i) => {
    const center = (bins.length - 1) / 2;                 // ~7
    const dist   = Math.abs(i - center);
    const base   = Math.max(200, 4200 - Math.pow(dist, 2) * 350); // tapering
    const jitter = this.rint(-Math.floor(base * 0.1), Math.floor(base * 0.1));
    const value  = Math.max(0, Math.round(base + jitter));
    return { label, value };
  });
}

/** redraw all distribution charts with random data */
private renderAllDistributionChartsRandom(): void {
  const ids = [
    'distributionChart',
    'distributionChart2',
    'distributionChart3',
    'distributionChart4',
    'distributionChart5'
  ];
  ids.forEach(id => this.renderDistributionChart(id, this.makeDistributionItems()));
}



// ➊ احتفاظ بمرجع الشارت
private distributionCharts: { [id: string]: Chart } = {};

// ➋ تحديد لون العمود من نص المدى (مثال "70-74")
private getRangeColor(label: string): string {
  const m = label.match(/(\d+)\s*-\s*(\d+)/);
  if (!m) return '#999';
  const hi = Math.max(+m[1], +m[2]); // نأخذ الحد الأعلى للمدى

  if (hi >= 90) return '#00b050'; // أخضر
  if (hi >= 75) return '#4269b8'; // أزرق
  if (hi >= 50) return '#f49f51'; // برتقالي
  return '#c00000';               // أحمر
}

// ➌ رسم الشارت
private renderDistributionChart(
  canvasId: string,
  items: { label: string; value: number }[]
): void {
  // لازم الكانفاس يكون موجود في الـDOM
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) {
    console.warn(`renderDistributionChart: لم أجد canvas بالـID: ${canvasId}`);
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // دمّر الشارت القديم لهذا الـID فقط
  if (this.distributionCharts[canvasId]) {
    this.distributionCharts[canvasId].destroy();
    delete this.distributionCharts[canvasId];
  }

  const labels = items.map(i => i.label);
  const data   = items.map(i => i.value);
  const colors = items.map(i => this.getRangeColor(i.label));

  this.distributionCharts[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 0,
        barThickness: 28
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 12 } } },
        y: { beginAtZero: true, grid: { color: '#eee' } }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          rtl: true, textDirection: 'rtl' as any,
          callbacks: { label: c => `العدد: ${c.parsed.y}` }
        },
        datalabels: {
          anchor: 'end',
          align: 'end',
          offset: 2,
          color: '#111',
          font: { size: 12, family: 'IBM Plex Sans Arabic, sans-serif' },
          formatter: (v: number) => v,
          clamp: true,
          textAlign: 'center',
          display: (ctx) => ctx.chart.isDatasetVisible(ctx.datasetIndex),
          listeners: {
            enter: (ctx) => { ctx.chart.canvas.style.cursor = 'pointer'; },
            leave: (ctx) => { ctx.chart.canvas.style.cursor = 'default'; }
          },
          padding: { left: -10, right: -10 }
        }
      }
    }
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

  // دمّر القديم لو موجود
  if (this.verticalBarChart) {
    this.verticalBarChart.destroy();
    this.verticalBarChart = null;
  }

  this.verticalBarChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: bars.map(b => b.label),
      datasets: [{
        data: bars.map(b => b.percentage),
        backgroundColor: bars.map(b => b.color),
        barThickness: 32
      }]
    },
    options: {
      // ← تحويله لأفقي
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,

      // محاور معكوسة RTL: يبدأ من 100% يميناً إلى 0% يساراً
      scales: {
        x: {
          beginAtZero: true,
          max: 100,
          reverse: true,                       // يعكس الامتداد (يمين ← يسار)
          grid: { color: '#ddd' },
          ticks: { callback: (v: any) => `${v}%` }
        },
        y: {
          position: 'right',                   // التسميات يمين الرسم
          grid: { display: false },
          reverse: true,

          ticks: { font: { size: 13 } }

        }
      },

      plugins: {
        legend: { display: false },
        datalabels: {
          display : (ctx) => ctx.datasetIndex === 0,
          anchor  : 'start',
          align   : 'start',                   // بعد العكس: الملصق عند بداية العمود
          textAlign: 'center',
          offset  : 18,
          color   : 'black',
          font    : { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
          formatter: (_v, ctx2) => bars[ctx2.dataIndex].count
        },
        // (اختياري): دعم RTL للـ Tooltip
        tooltip: { rtl: true, textDirection: 'rtl' as any }
      },

      layout: { padding: { left: 8, right: 8, top: 4, bottom: 4 } }
    }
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
