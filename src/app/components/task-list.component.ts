import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Task } from '../models/task.model';
import { TaskService } from '../services/task.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  @ViewChild('editForm') editForm!: NgForm;
  @ViewChild('taskForm') taskForm!: NgForm;
  
  tasks: Task[] = [];
  isLoading = false;
  loadError: string | null = null;
  showAddForm = false;
  editingTask: Task = {
    title: '',
    description: '',
    isCompleted: false,
    createdDate: new Date(),
    dueDate: new Date()
  };
  isEditing = false;
  newTask: Task = {
    title: '',
    description: '',
    isCompleted: false,
    createdDate: new Date(),
    dueDate: new Date()
  };

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.isLoading = true;
    this.loadError = null;
    
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.isLoading = false;
        console.log('Tasks loaded successfully:', tasks);
      },
      error: (error) => {
        this.isLoading = false;
        this.loadError = 'Failed to load tasks. Please try again.';
        console.error('Error loading tasks:', error);
        if (error.status === 0) {
          this.loadError = 'Cannot connect to the server. Please make sure the backend is running.';
        } else if (error.status === 404) {
          this.loadError = 'Tasks endpoint not found. Please check the API URL.';
        }
      }
    });
  }

  addTask(): void {
    if (!this.newTask.title?.trim()) {
      alert('Please enter a task title');
      return;
    }

    // Format the task data
    const taskToAdd: Task = {
      title: this.newTask.title.trim(),
      description: this.newTask.description?.trim() || '',
      isCompleted: false,
      createdDate: new Date(),
      dueDate: this.newTask.dueDate ? new Date(this.newTask.dueDate) : undefined
    };

    console.log('Attempting to add task:', taskToAdd);

    this.taskService.createTask(taskToAdd).subscribe({
      next: (task) => {
        console.log('Successfully added task:', task);
        
        // Add the new task to the list
        this.tasks = [...this.tasks, task];
        
        // Reset the form
        if (this.taskForm) {
          this.taskForm.resetForm();
        }
        
        // Reset the task object
        this.newTask = {
          title: '',
          description: '',
          isCompleted: false,
          createdDate: new Date(),
          dueDate: new Date()
        };
        
        // Close the modal
        this.showAddForm = false;
        
        // Reload tasks to ensure we have the latest data
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error adding task:', error);
        let errorMessage = 'Failed to add task. ';
        
        if (error.status === 0) {
          errorMessage += 'Cannot connect to the server. Please ensure the backend is running.';
        } else if (error.status === 400) {
          errorMessage += 'Invalid task data. Please check all fields.';
        } else {
          errorMessage += 'Please try again.';
        }
        
        alert(errorMessage);
      }
    });
  }

  deleteTask(id: number): void {
    console.log('Attempting to delete task:', id);
    this.isLoading = true; // Show loading state

    this.taskService.deleteTask(id).subscribe({
      next: () => {
        console.log('Task deleted successfully');
        // Update the local list first
        this.tasks = this.tasks.filter(task => task.taskId !== id);
        // Then reload from server to ensure consistency
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error deleting task:', error);
        this.isLoading = false;
        alert('Failed to delete task. Please try again.');
      }
    });
  }

  getTaskStatus(task: Task): string {
    return task.isCompleted ? 'Completed' : 'Pending';
  }

  toggleComplete(task: Task): void {
    console.log('Toggling completion for task:', task);
    
    // Create a new task object with the toggled completion status
    const taskToUpdate: Task = {
      ...task,
      isCompleted: !task.isCompleted,
      createdDate: new Date(task.createdDate),
      dueDate: task.dueDate ? new Date(task.dueDate) : null
    };

    // Update the UI immediately for better user experience
    task.isCompleted = !task.isCompleted;

    this.taskService.updateTask(taskToUpdate).subscribe({
      next: (updatedTask) => {
        console.log('Task completion toggled successfully:', updatedTask);
        const index = this.tasks.findIndex(t => t.taskId === updatedTask.taskId);
        if (index !== -1) {
          this.tasks[index] = updatedTask;
        }
      },
      error: (error) => {
        console.error('Error toggling task completion:', error);
        // Revert the checkbox state in case of error
        task.isCompleted = !task.isCompleted;
        alert('Failed to update task completion status. Please try again.');
      }
    });
  }

  startEdit(task: Task): void {
    // Create a deep copy of the task with proper Date objects
    this.editingTask = {
      ...task,
      createdDate: new Date(task.createdDate),
      dueDate: task.dueDate ? new Date(task.dueDate) : null
    };
    this.isEditing = true;
    console.log('Starting edit for task:', this.editingTask);
  }

  saveEdit(): void {
    if (!this.editingTask.taskId) {
      console.error('Cannot update task: No taskId present');
      return;
    }
    
    console.log('Saving edited task:', this.editingTask);
    
    // Ensure dates are properly set
    const taskToUpdate: Task = {
      ...this.editingTask,
      createdDate: new Date(this.editingTask.createdDate),
      dueDate: this.editingTask.dueDate ? new Date(this.editingTask.dueDate) : null
    };
    
    this.taskService.updateTask(taskToUpdate).subscribe({
      next: (updatedTask) => {
        console.log('Task updated successfully:', updatedTask);
        const index = this.tasks.findIndex(t => t.taskId === updatedTask.taskId);
        if (index !== -1) {
          this.tasks[index] = updatedTask;
        }
        this.cancelEdit();
      },
      error: (error) => {
        console.error('Error updating task:', error);
        alert('Failed to update task. Please try again.');
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingTask = {
      title: '',
      description: '',
      isCompleted: false,
      createdDate: new Date(),
      dueDate: new Date()
    };
  }

  confirmDelete(task: Task): void {
    if (!task.taskId) {
      console.error('Cannot delete task: No taskId present');
      return;
    }

    if (confirm(`Are you sure you want to delete the task "${task.title}"?`)) {
      this.deleteTask(task.taskId);
    }
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date() && !task.isCompleted;
  }
}
