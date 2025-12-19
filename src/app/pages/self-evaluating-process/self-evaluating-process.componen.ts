import { Component, AfterViewInit } from '@angular/core';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';

@Component({
  selector: 'app-external-evaluating-process',
  templateUrl: './self-evaluating-process.component.html',
  styleUrls: ['./self-evaluating-process.component.css']
})
export class SelfEvaluatingProcessComponent implements AfterViewInit {
  constructor() {
    // Register the ChartDataLabels plugin globally
    Chart.register(ChartDataLabels);
  }

  ngAfterViewInit(): void {
    // Donut charts (titles are assumed to be handled in HTML)
    this.createDonutChart('chartTop', 70);
    this.createDonutChart('automated_education', 70);
    this.createDonutChart('started_education', 70);

    // Vertical bar chart (title is assumed to be handled in HTML)
    this.createVerticalBarChart('chartBottom', [
      { label: 'التهيئة', percentage: 60, count: 5000, color: '#c00000' },
      { label: 'الإنطلاق', percentage: 80, count: 5000, color: '#f49f51' },
      { label: 'التقدم', percentage: 40, count: 5000, color: '#4269b8' },
      { label: 'التميز', percentage: 40, count: 5000, color: '#00b050' }
    ]);

    // Horizontal bar charts
    this.createHorizontalBarChart('genderChart', [
      { label: 'بنين', percentage: 40, count: 10, color: '#1B8354' },
      { label: 'بنات', percentage: 70, count: 15, color: '#54C08A' }
    ]);

    this.createHorizontalBarChart('educationLevelChart', [
      { label: 'ثانوي', percentage: 30, count: 12, color: '#1B8354' },
      { label: 'متوسط', percentage: 80, count: 18, color: '#54C08A' },
      { label: 'إبتدائي', percentage: 25, count: 5, color: '#B8EACB' }
    ]);

    this.createHorizontalBarChart('educationTypeChart', [
      { label: 'حكومي', percentage: 60, count: 20, color: '#1B8354' },
      { label: 'أهلي', percentage: 90, count: 14, color: '#1B8354' },
      { label: 'عالمي', percentage: 45, count: 9, color: '#54C08A' },
      { label: 'هيئات', percentage: 90, count: 14, color: '#B8EACB' }
    ]);
  }

  /**
   * Creates a donut chart with Chart.js.
   * @param id The ID of the canvas element
   * @param percentage The percentage value to display
   */
  createDonutChart(id: string, percentage: number): void {
    const canvas = document.getElementById(id) as HTMLCanvasElement;
    if (!canvas) {
        console.error(`Canvas with id ${id} not found`);
        return;
    }
    
    // Set styles for centering
    canvas.style.display = 'block';
    canvas.style.margin = '0 auto';
    
    // Explicitly set canvas size to match intended dimensions
    canvas.width = 280;
    canvas.height = 240;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error(`Failed to get context for canvas ${id}`);
        return;
    }

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [percentage, 100 - percentage],
                backgroundColor: ['#1B8354', '#FCFCFD'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: false,
            maintainAspectRatio: false,
            // cutout: '40%',
            plugins: {
                legend: { display: false },
                tooltip: { enabled: false }
            }
        },
        plugins: [{
            id: 'centerText',
            beforeDraw: (chart) => {
                const { width, height, ctx } = chart;
                ctx.restore();
                ctx.font = "18px 'IBM Plex Sans Arabic', sans-serif";
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#1B8354';
                const text = `${percentage}%`;
                const textX = Math.round((350 - ctx.measureText(text).width) / 2);
                const textY = height / 2;
                ctx.fillText(text, textX, textY);
                ctx.save();
            }
        }]
    });
}

  /**
   * Creates a vertical bar chart with Chart.js.
   * @param id The ID of the canvas element
   * @param bars Array of bar data including label, percentage, count, and color
   */
 // Ensure the datalabels plugin is imported and registered

;

createVerticalBarChart(
    id: string,
    bars: { label: string; percentage: number; count: number; color: string }[]
  ): void {
    const canvas = document.getElementById(id) as HTMLCanvasElement;
    if (!canvas) return;
  
    canvas.style.display = 'block';
    canvas.style.margin = '0 auto';
    canvas.width = 270;
    canvas.height = 240;
  
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
  
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: bars.map(b => b.label),
        datasets: [
          {
            data: bars.map(b => b.percentage),
            backgroundColor: bars.map(b => b.color),
            barThickness: 40 // slight increase from 35
          }
        ]
      },
      options: {
        responsive: false,
        maintainAspectRatio: false,
        scales: {
          y: {
            position: 'right',
            beginAtZero: true,
            max: 100,
            ticks: {
              stepSize: 20,
              callback: (value) => `${value}%`,
              font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 10 }
            },
            grid: {
              display: false // ← disables X-axis grid lines
            }
          },
          x: {
            ticks: {
              font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 14 }
            },
            grid: {
              display: false // ← disables X-axis grid lines
            }
          }
        },
        plugins: {
          legend: { display: false },
          datalabels: {
            anchor: 'center',
            align: 'right',
            offset: 12,
            padding: 0,
            clip: false,
            color: 'white',
            font: { size: 12, family: 'IBM Plex Sans Arabic, sans-serif' },
            formatter: (_value, context) => bars[context.dataIndex].count
          }
        }
      }
    });
  }
  

  /**
   * Creates a horizontal bar chart with Chart.js.
   * @param id The ID of the canvas element
   * @param bars Array of bar data including label, percentage, count, and color
   */
  createHorizontalBarChart(id: string, bars: { label: string; percentage: number; count: number; color: string }[]): void {
    const canvas = document.getElementById(id) as HTMLCanvasElement;
    if (!canvas) {
      console.error(`Canvas with id ${id} not found`);
      return;
    }
    
    // Set canvas size based on the specific chart
    if (id === 'genderChart') {
      canvas.width = 280;
      canvas.height = 160; // 2 bars: 2*(35+15)+40+20
    } else if (id === 'educationLevelChart') {
      canvas.width = 280;
      canvas.height = 210; // 3 bars: 3*(35+15)+40+20
    } else if (id === 'educationTypeChart') {
      canvas.width = 280;
      canvas.height = 260; // 4 bars: 4*(35+15)+40+20
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error(`Failed to get context for canvas ${id}`);
      return;
    }

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: bars.map(b => b.label),
        datasets: [{
          data: bars.map(b => [100 - b.percentage, 100]), // Floating bars to match SVG's right-to-left fill
          backgroundColor: bars.map(b => b.color),
          barThickness: 35 // Matches the SVG's bar height
        }]
      },
      options: {
        responsive: false, // Keep false to lock sizes
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
          x: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              callback: (value) => `${100 - Number(value)}%`, // Matches SVG's axis labeling (100% to 0%)
              font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 10 }
            },
            grid: {
              display: false // ← disables X-axis grid lines
            }
          },
          y: {
            position: 'right',
            ticks: { font: { family: 'IBM Plex Sans Arabic, sans-serif', size: 14 },
           },
           grid: {
            display: false // ← disables X-axis grid lines
          }
          }
        },
        plugins: {
          legend: { display: false },
          datalabels: {
            anchor: 'center',
            align: 'center',
            color: 'white',
            font: { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
            formatter: (value, context) => bars[context.dataIndex].count
          }
        }
      }
    });
  }
}