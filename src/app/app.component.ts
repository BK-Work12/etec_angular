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
  userMenuOpen = false;

  // fixed display name
  userDisplayName = 'محمد احمد';

  selectedMenu: string = 'عمليات التقويم';

  // hide pill on /login route only
  private isLoginRoute = false;
  get showUserPill(): boolean { return !this.isLoginRoute; }

  constructor(private router: Router) {}

  ngOnInit(): void {
    const initialUrl = this.router.url || '';
    this.isLoginRoute = initialUrl.startsWith('/login');

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects || event.url || '';
        this.isLoginRoute = url.startsWith('/login');
        this.updateSelectedMenu(url);
      }
    });
  }

  // dropdown action
  onLogoutClick(): void {
    localStorage.clear();
    sessionStorage.clear();
    this.userMenuOpen = false;
    this.router.navigateByUrl('/login'); // pill hides on /login
  }

  // menu selection
  selectMenu(menu: string): void { this.selectedMenu = menu; }
  title(_title: any) {}

  // active tab logic
  private updateSelectedMenu(url: string): void {
    if (url.includes('/evaluation-operations')) {
      this.selectedMenu = 'عمليات التقويم';
    } else if (url.includes('/school-evaluations-results')) {
      this.selectedMenu = 'نتائج التقويم المدرسي';
    } else if (url.includes('/distributions')) {
      this.selectedMenu = 'التوزيعات';
    } else {
      this.selectedMenu = 'عمليات التقويم';
    }
  }
}
