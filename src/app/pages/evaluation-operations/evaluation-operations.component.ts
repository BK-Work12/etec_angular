import { Component, AfterViewInit } from '@angular/core';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-evaluation-operations',
  standalone: true,
  imports: [NgClass],
  templateUrl: './evaluation-operations.component.html',
  styleUrls: ['./evaluation-operations.component.tailwind.css']
})



// @Component({
//   selector: 'app-evaluation-operations',
//   templateUrl: './evaluation-operations.component.html',
//   styleUrls: ['./evaluation-operations.component.css']
// })
export class EvaluationOperationsComponent {


  private triPieChartsRefs: { [id: string]: Chart } = {};

    activeButton: 'self' | 'external' = 'self'; // الافتراضي الأخضر على "التقويم الذاتي"

  setActiveButton(button: 'self' | 'external'): void {
    this.activeButton = button;
  }

  constructor() {
    Chart.register(ChartDataLabels);
  }

  ngAfterViewInit(): void {
    // إجبار الخريطة رمادية + تلوين عند الضغط
    this.initGrayMapWithClicks();

    // رسم باي شارت ثلاثي الألوان في كلا الكانفسين
    const values = this.randomSplit3(); // [gray, dark, light] مجموعها 100
    this.createTriDonutChart('chartTop', values);
    this.createTriDonutChart('chartBottom', values);
  }

  // ================= Pie (3 ألوان) =================
private createTriDonutChart(id: string, values: [number, number, number]): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return;

  if (this.triPieChartsRefs[id]) {
    this.triPieChartsRefs[id].destroy();
    delete this.triPieChartsRefs[id];
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const COLORS = ['#D9D9D9', '#1B8354', '#54C08A'];
  const LABELS = ['لم تبدأ التقويم', 'أتمت التقويم', 'بدأت التقويم'];

  this.triPieChartsRefs[id] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: LABELS,
      datasets: [{
        data: values,
        backgroundColor: COLORS,
        borderWidth: 0
      }]
    },
    options: {
      cutout: '50%',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            usePointStyle: true,
            pointStyle: 'rect',
            padding: 20,
            font: { size: 14, family: "IBM Plex Sans Arabic, sans-serif" }
          }
        },
        tooltip: {
          callbacks: {
            label: (c) => `${c.label}: ${c.parsed}%`
          }
        },
        datalabels: {
          formatter: (v: number) => `${Number(v).toFixed(0)}%`,
          color: (ctx: any) => {
            const bg = ctx.dataset.backgroundColor[ctx.dataIndex];
            return bg === '#D9D9D9' ? '#000' : '#fff';
          },
          font: { size: 0, weight: 600 },
          anchor: 'center',
          align: 'center',
          clamp: true
        }
      }
    },
    plugins: [{
  id: 'centerLabelsFix',
  afterDraw: (chart) => {
    const { ctx } = chart;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = "14px 'IBM Plex Sans Arabic', sans-serif";

    const dataset = chart.getDatasetMeta(0);
    if (!dataset || !dataset.data) return;

    (dataset.data as any[]).forEach((arc, i) => {
      if (!arc) return; // تحقق من undefined

      const value = chart.data.datasets[0].data?.[i] as number ?? 0;
      const start = arc.startAngle ?? 0;
      const end   = arc.endAngle ?? 0;
      const angle = (start + end) / 2;
      const outer = arc.outerRadius ?? 0;
      const inner = arc.innerRadius ?? 0;
      const radius = (outer + inner) / 2;
      const x = (arc.x ?? 0) + Math.cos(angle) * radius;
      const y = (arc.y ?? 0) + Math.sin(angle) * radius;

      ctx.fillStyle = (chart.data.datasets[0].backgroundColor as string[])[i] === '#D9D9D9' ? '#000' : '#fff';
      ctx.fillText(`${value.toFixed(0)}%`, x, y);
    });

    ctx.restore();
  }
}]

  });
}




  // توليد ثلاث قيم مجموعها 100 (حد أدنى بسيط لكل لون)
  private randomSplit3(minEach = 10): [number, number, number] {
    const total = 100;
    const r1 = Math.random();
    const r2 = Math.random();
    const a = minEach + Math.round((total - 3 * minEach) * Math.min(r1, r2));
    const b = minEach + Math.round((total - 3 * minEach) * Math.abs(r1 - r2));
    let c = total - a - b;
    if (c < minEach) { c = minEach; }
    const fix = a + b + c - total;
    return [a, b, c - fix] as [number, number, number];
  }

  // عند الضغط على منطقة: أعِد توليد القيم وارسم الشارتين
private refreshTriPies(): void {
  const values = this.randomSplit3();
  this.createTriDonutChart('chartTop', values);
  this.createTriDonutChart('chartBottom', values);
}

// ============ الخريطة: رمادي افتراضي + تلوين عند الضغط + تلوين كامل عند النقر المزدوج ============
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
  const $ = (id: string) => document.querySelector<SVGElement>(`#${id}`);

  // helper: color entire map
  const setWholeMapColor = (color: string) => {
    const sample =
      $('Tabook') || $('Alhodood_alshamaliah') || $('Jazan') || $('Albaha');
    const rootSvg = sample?.closest('svg');
    if (rootSvg) {
      rootSvg.querySelectorAll<SVGElement>('path, polygon, rect, g').forEach(el => {
        (el as any).style.setProperty('fill', color, 'important');
      });
    } else {
      Object.values(regionMap).forEach(id => {
        const el = $(id);
        if (el) el.style.setProperty('fill', color, 'important');
      });
    }
  };

  const grayWholeMap   = () => setWholeMapColor(GRAY);
  const greenWholeMap  = () => setWholeMapColor(GREEN);

  const activateRegion = (name: string) => {
    grayWholeMap();
    const el = $(regionMap[name]);
    if (el) el.style.setProperty('fill', GREEN, 'important');
    this.refreshTriPies(); // تُحدّث البيانات بعد الاختيار
  };

  // initial state: gray
  grayWholeMap();
  requestAnimationFrame(grayWholeMap);

  // allow double-click anywhere in the SVG to paint everything green
  const anySample = $('Tabook') || $('Alhodood_alshamaliah') || $('Jazan') || $('Albaha');
  const rootSvg = anySample?.closest('svg');
  if (rootSvg) {
    rootSvg.addEventListener('dblclick', () => {
      greenWholeMap();
      this.refreshTriPies(); // توليد بيانات عند التلوين الكامل أيضاً (اختياري)
    });
  }

  // per-region interactions
  Object.keys(regionMap).forEach(r => {
    const el = $(regionMap[r]);
    if (!el) return;
    (el as any).style.cursor = 'pointer';

    // single click: يلوّن الجزء المختار ويولّد البيانات
    el.addEventListener('click', () => activateRegion(r));

    // double click على جزء معيّن: يلوّن الخريطة كاملة بالأخضر
    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      greenWholeMap();
      this.refreshTriPies();
    });
  });
}

}
