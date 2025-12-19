// import { Component, Input, OnInit } from '@angular/core';

// @Component({
//   selector: 'donut-chart',
//   template: `
//     <div style="font-family: 'IBM Plex Sans Arabic', sans-serif; text-align: center;">
//       <div style="margin-bottom: 8px; font-size: 16px; font-weight: bold;">{{ title }}</div>
//       <svg [attr.width]="size" [attr.height]="size" [attr.viewBox]="'0 0 ' + size + ' ' + size">
//         <circle
//           [attr.cx]="size/2"
//           [attr.cy]="size/2"
//           [attr.r]="radius"
//           fill="none"
//           stroke="#FCFCFD"
//           [attr.stroke-width]="strokeWidth"
//         ></circle>
//         <circle
//           [attr.cx]="size/2"
//           [attr.cy]="size/2"
//           [attr.r]="radius"
//           fill="none"
//           stroke="#1B8354"
//           [attr.stroke-width]="strokeWidth"
//           [attr.stroke-dasharray]="circumference"
//           [attr.stroke-dashoffset]="offset"
//           [attr.transform]="'rotate(-90 ' + (size/2) + ' ' + (size/2) + ')'"
//         ></circle>
//         <text
//           x="50%"
//           y="50%"
//           text-anchor="middle"
//           dy="0.3em"
//           font-size="18px"
//           fill="#1B8354"
//           style="font-family: 'IBM Plex Sans Arabic', sans-serif;"
//         >{{ percentage }}%</text>
//       </svg>
//     </div>
//   `,
//   styles: []
// })
// export class DonutChartComponent implements OnInit {
//   @Input() title: string = '';
//   @Input() percentage: number = 0;
//   @Input() size: number = 120;
//   @Input() strokeWidth: number = 10;

//   radius: number = 0;
//   circumference: number = 0;
//   offset: number = 0;

//   ngOnInit(): void {
//     this.radius = (this.size - this.strokeWidth) / 2;
//     this.circumference = 2 * Math.PI * this.radius;
//     this.offset = this.circumference * (1 - this.percentage / 100);
//   }
// }
