import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Observable,
  BehaviorSubject,
  Subject,
  timeout
} from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly baseUrl = 'http://localhost:8000';

  private socket: Socket | null = null;

  private isConnected$ = new BehaviorSubject<boolean>(false);

  private securityResults$ = new Subject<any>();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.initSocket();
    }
  }

  // =========================================================
  // SOCKET.IO INITIALIZATION
  // =========================================================

  private initSocket(): void {

    this.socket = io(this.baseUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      timeout: 10000
    });

    this.socket.on('connect', () => {
      console.log('Socket.IO connected:', this.socket?.id);
      this.isConnected$.next(true);
    });

    this.socket.on('disconnect', (reason: string) => {
      console.log('Socket.IO disconnected:', reason);
      this.isConnected$.next(false);
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('Socket.IO connection error:', error);
      this.isConnected$.next(false);
    });

    this.socket.on('connection_status', (data: any) => {
      console.log('Socket connection status:', data);
    });

    this.socket.on('security_result', (data: any) => {
      console.log('Security result received through socket:', data);
      this.securityResults$.next(data);
    });
  }

  // =========================================================
  // SOCKET STATUS
  // =========================================================

  get isConnected(): Observable<boolean> {
    return this.isConnected$.asObservable();
  }

  get securityResults(): Observable<any> {
    return this.securityResults$.asObservable();
  }

  // =========================================================
  // SOCKET SECURITY CHECK
  // =========================================================

  sendSecurityCheck(text: string): void {

    if (this.socket && this.isConnected$.value) {

      this.socket.emit('security_check', {
        text: text
      });

    } else {

      console.warn(
        'Socket is not connected. Security check was not sent.'
      );

    }
  }

  // =========================================================
  // GET SECURITY EVENTS
  // =========================================================

  getEvents(): Observable<any[]> {

    console.log(
      'Fetching events:',
      `${this.baseUrl}/api/events/`
    );

    return this.http
      .get<any[]>(
        `${this.baseUrl}/api/events/`
      )
      .pipe(
        timeout(15000)
      );
  }

  // =========================================================
  // DETECT SENSITIVE DATA
  // =========================================================

  detectSensitiveData(
    text: string,
    domain: string = 'unknown',
    type: string = 'unknown'
  ): Observable<any> {

    const requestPayload = {
      text: text,
      destination_domain: domain,
      destination_type: type
    };

    console.log(
      'Sending detection request:',
      requestPayload
    );

    return this.http
      .post<any>(
        `${this.baseUrl}/api/detect/`,
        requestPayload
      )
      .pipe(
        timeout(15000)
      );
  }

  // =========================================================
  // DISCONNECT SOCKET
  // =========================================================

  disconnectSocket(): void {

    if (this.socket) {

      this.socket.disconnect();

      this.socket = null;

      this.isConnected$.next(false);

    }
  }
}