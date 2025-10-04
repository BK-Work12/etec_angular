import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  selectedMenu: string = 'عمليات التقويم الذاتي';

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.updateSelectedMenu(event.urlAfterRedirects);
      }
    });
  }

  selectMenu(menu: string): void {
    this.selectedMenu = menu;
  }

  private updateSelectedMenu(url: string): void {
    if (url.includes('/school-evaluation-results')) {
      this.selectedMenu = 'نتائج التقويم المدرسي';
    } else if (url.includes('/external-evaluating-process')) {
      this.selectedMenu = 'عمليات التقويم الخارجي';
    } else if (url.includes('/domains-standards-indicators')) {
      this.selectedMenu = 'المجالات والمعايير والمؤشرات';
    } else if (url.includes('/statistical-data')) {
      this.selectedMenu = 'البيانات الإحصائية';
    } else {
      this.selectedMenu = 'عمليات التقويم الذاتي';
    }
  }
}
