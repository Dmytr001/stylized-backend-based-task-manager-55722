import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable, switchMap, timer } from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;

  constructor(
    private tasksService: TasksService,
  ) {
  }

  ngOnInit(): void {
    this.tasksService.index().subscribe((tasks: Task[]) => {
      this.tasks = tasks;
    });
  }

  addTask(): void {
    if (!this.newTask.title) {
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;
    this.isProcessing = true;

    this.tasks.unshift(this.newTask);

    this.tasksService.post(this.newTask).subscribe((task: Task) => {
      this.newTask = {};
      this.isProcessing = false;
      this.ngOnInit();
    });
  }

  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      error: (err: any) => {
        alert(err);
        this.ngOnInit();
      },
    });
  }

  archiveCompleted(): void {
    const observables: Observable<any>[] = [];
    let index = 0;

    for (const task of this.tasks) {
      if (!task.completed) {
        continue;
      }

      task.archived = true;
      observables.push(
        timer(index * 100).pipe(
          switchMap(() => this.tasksService.put(task)),
        ),
      );
      index++;
    }

    if (observables.length === 0) {
      return;
    }

    // refresh page when all updates finished
    forkJoin(observables).subscribe(() => {
      this.ngOnInit();
    });
  }
}
