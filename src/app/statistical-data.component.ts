import { Component } from '@angular/core';
import Chart from 'chart.js/auto';
import { CommonModule } from '@angular/common';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { CategoryScale, LinearScale, BarElement } from 'chart.js/auto';



@Component({
    selector: 'app-statistical-data',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './statistical-data.component.html',
    styleUrls: ['./statistical-data.component.css']
})
export class StatisticalDataComponent {
    constructor() {
        // Add any logic or data properties here
        Chart.register(CategoryScale, LinearScale, BarElement, ChartDataLabels);
    }

    ngAfterViewInit(): void {
        this.createSingleDonutChart('licenced_teachers', 80);
        this.createHorizontalBarChart('number_of_teachers_and_students', [
          { label: 'متوسط عدد الطلاب لكل فصل',  percentage: 60, count: 10, color: '#14573A' },
          { label: 'متوسط عدد الطلاب لكل معلم',  percentage: 70, count: 15, color: '#54C08A' },
        ]);
        this.createChart(); // Call createChart() to render the remaining charts
      }
      

    /**
     * Creates a vertical bar chart with Chart.js.
     * @param id The ID of the canvas element
     * @param bars Array of bar data including label, percentage, count, and color
     */
    // Ensure the datalabels plugin is imported and registered

    ;

    createChart() {
        const barThickness = window.innerWidth < 650 ? 20 : 30;
      
        const chartConfig = {
          type: 'bar',
          plugins: [ChartDataLabels],
          data: {
            labels: [ 'المستهدف', 'الأحتياج', 'الحالي'],
            datasets: [
              {
                label: 'إبتدائي',
                data: [75, 82, 68],
                backgroundColor: ['#14573A', '#1B8354', '#54C08A', ],
                borderColor: ['#14573A', '#1B8354', '#54C08A', ],
                borderWidth: 1,
                barThickness: barThickness,
                barPercentage: 0.8,
                categoryPercentage: 0.7
              }
            ]
          },
          options: {
            
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                display: false,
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
                max: 100,
                type: 'linear',
                title: { display: false },
                ticks: { callback: (value: number) => value },
                
              },
              x: {
                type: 'category',
                title: { display: false },
                ticks: { autoSkip: false, maxRotation: 0, minRotation: 0 },
                grid: {
                    display: false // ← disables X-axis grid lines
                  }
              }
            }
          }
        };
      
        new Chart(document.getElementById('Primary') as HTMLCanvasElement, JSON.parse(JSON.stringify(chartConfig)));
        new Chart(document.getElementById('Intermediate') as HTMLCanvasElement, JSON.parse(JSON.stringify(chartConfig)));
        new Chart(document.getElementById('Secondary') as HTMLCanvasElement, JSON.parse(JSON.stringify(chartConfig)));
        new Chart(document.getElementById('Primary_') as HTMLCanvasElement, JSON.parse(JSON.stringify(chartConfig)));
        new Chart(document.getElementById('Intermediate_') as HTMLCanvasElement, JSON.parse(JSON.stringify(chartConfig)));
        new Chart(document.getElementById('Secondary_') as HTMLCanvasElement, JSON.parse(JSON.stringify(chartConfig)));
      }
      
      
    

 

      createHorizontalBarChart(
        id: string,
        bars: { label: string; percentage: number; count: number; color: string }[]
      ): void {
        const canvas = document.getElementById(id) as HTMLCanvasElement;
        if (!canvas) {
          console.error(`Canvas with id ${id} not found`);
          return;
        }
    
        // Optionally set canvas size:
        // canvas.width = 280;
        // canvas.height = 210;
    
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
    
        new Chart(ctx, {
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
            maintainAspectRatio: true,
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
                grid: {
                    display: false // ← disables X-axis grid lines
                  }
              },
              y: {
                position: 'right',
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
                align: 'center',
                color: 'white',
                font: { size: 14, family: 'IBM Plex Sans Arabic, sans-serif' },
                formatter: (_value, context) => bars[context.dataIndex].count
              }
            }
          }
        });
      }

      createSingleDonutChart(id: string, percentage: number): void {
        const canvas = document.getElementById(id) as HTMLCanvasElement;
        if (!canvas) {
          console.error(`Canvas with id ${id} not found`);
          return;
        }
    
        canvas.width = 280;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
    
        new Chart(ctx, {
          type: 'doughnut',
          data: {
            datasets: [
              {
                data: [percentage, 100 - percentage],
                backgroundColor: ['#1B8354', '#FCFCFD'],
                borderWidth: 0
              }
            ]
          },
          options: {
            responsive: false,
            maintainAspectRatio: false,
            // cutout: '40%',
            
            plugins: {
              legend: { display: false },
              tooltip: { enabled: false },
              datalabels: { display: false }
            }
          },
          plugins: [
            {
              id: 'centerText',
              beforeDraw: (chart) => {
                const { width, height, ctx } = chart;
                ctx.restore();
                ctx.font = "25px 'IBM Plex Sans Arabic', sans-serif";
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#000';
                const text = `${percentage}%`;
                const textX = Math.round((350 - ctx.measureText(text).width) / 2);
                const textY = height / 2;
                ctx.fillText(text, textX, textY);
                ctx.save();
              }
            }
          ]
        });
      }

}
