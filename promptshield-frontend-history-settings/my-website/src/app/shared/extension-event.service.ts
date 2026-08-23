import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ExtensionEvent } from './extension-event.model';

@Injectable({
  providedIn: 'root'
})
export class ExtensionEventService {

  private readonly baseUrl = 'http://localhost:8000/api/extension';

  constructor(private http: HttpClient) {}

  getEvents(): Observable<{
    status: string;
    events: ExtensionEvent[];
  }> {
    return this.http.get<{
      status: string;
      events: ExtensionEvent[];
    }>(`${this.baseUrl}/events`);
  }
}