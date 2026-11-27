import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, retry } from 'rxjs';
import { Task } from './task';

@Injectable({
  providedIn: 'root',
})
export class Tasks {
  private readonly baseUrl = 'http://localhost:54722/todos';

  constructor(
    private http: HttpClient,
  ) {
  }

  public index(archived = false): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl, {
      params: { archived },
    }).pipe(
      retry({ count: 3, delay: 150 }),
    );
  }

  public post(task: Task): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, task);
  }

  public put(task: Task): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}/${task.id}`, task);
  }

  public delete(task: Task): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${task.id}`);
  }
}
