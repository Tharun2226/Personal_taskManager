import { Component } from '@angular/core';
import { TaskListComponent } from './components/task-list.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TaskListComponent, HttpClientModule, RouterModule],
  template: `
    <div class="app-container">
      <header>
        <h1>{{ title }}</h1>
      </header>
      <main>
        <app-task-list></app-task-list>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background-color: #f8f9fa;
    }

    header {
      background-color: #343a40;
      color: white;
      padding: 1rem;
      margin-bottom: 2rem;
    }

    h1 {
      margin: 0;
      text-align: center;
    }

    main {
      padding: 0 1rem;
    }
  `]
})
export class AppComponent {
  title = 'Personal Task Manager';
}
