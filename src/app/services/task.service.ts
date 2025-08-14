import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'https://localhost:7094/api/Task';
  private headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) { }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    console.error('API Error Response:', error);

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
      console.error('Client-side error:', error.error);
    } else {
      // Backend error
      console.error('Server-side error:', {
        status: error.status,
        statusText: error.statusText,
        error: error.error
      });

      if (error.status === 0) {
        errorMessage = 'Cannot connect to the server. Please ensure:\n' +
                      '1. The backend server is running\n' +
                      '2. The URL is correct: ' + this.apiUrl + '\n' +
                      '3. CORS is properly configured on the server';
      } else if (error.status === 404) {
        errorMessage = 'API endpoint not found. Please verify the URL: ' + this.apiUrl;
      } else if (error.status === 400) {
        errorMessage = 'Invalid request. Please check the task data.';
        if (error.error?.errors) {
          errorMessage += '\nDetails: ' + JSON.stringify(error.error.errors);
        }
      } else {
        errorMessage = `Backend Error - Status: ${error.status}\nMessage: ${error.message}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }

  getTasks(): Observable<Task[]> {
    console.log('Fetching tasks from:', this.apiUrl);
    return this.http.get<Task[]>(this.apiUrl, { headers: this.headers }).pipe(
      tap(tasks => console.log('Received tasks:', tasks)),
      catchError(error => this.handleError(error))
    );
  }

  getTask(id: number): Observable<Task> {
    const url = `${this.apiUrl}/${id}`;
    console.log('Fetching task from:', url);
    return this.http.get<Task>(url, { headers: this.headers }).pipe(
      tap(task => console.log('Received task:', task)),
      catchError(error => this.handleError(error))
    );
  }

  createTask(task: Task): Observable<Task> {
    console.log('Creating task with data:', task);
    // Convert dates to ISO strings before sending
    const taskToSend = {
      ...task,
      createdDate: task.createdDate.toISOString(),
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null
    };
    
    return this.http.post<Task>(this.apiUrl, taskToSend, { headers: this.headers }).pipe(
      tap(createdTask => console.log('Created task response:', createdTask)),
      catchError(error => this.handleError(error))
    );
  }

  updateTask(task: Task): Observable<Task> {
    if (!task.taskId) {
      console.error('Cannot update task: No taskId provided');
      return throwError(() => new Error('Task ID is required for updates'));
    }

    const url = `${this.apiUrl}/${task.taskId}`;
    console.log('Updating task:', task);
    
    // Convert dates to ISO strings before sending
    const taskToSend = {
      ...task,
      createdDate: task.createdDate.toISOString(),
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null
    };
    
    console.log('Sending update request to:', url);
    console.log('Update payload:', taskToSend);
    
    return this.http.put<Task>(url, taskToSend, { headers: this.headers }).pipe(
      tap(updatedTask => {
        console.log('Task updated successfully:', updatedTask);
        console.log('Task updated successfully:', updatedTask);
      }),
      catchError(error => {
        console.error('Error updating task:', error);
        return this.handleError(error);
      })
    );
  }

  deleteTask(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    console.log('Deleting task:', url);
    return this.http.delete<void>(url, { headers: this.headers }).pipe(
      tap(() => console.log('Task deleted successfully')),
      catchError(error => this.handleError(error))
    );
  }

  toggleTaskCompletion(task: Task): Observable<Task> {
    console.log('Toggling completion for task:', task);
    const updatedTask = { ...task, isCompleted: !task.isCompleted };
    return this.updateTask(updatedTask);
  }
}
