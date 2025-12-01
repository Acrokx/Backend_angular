import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private socket: Socket;
  private connected$ = new BehaviorSubject<boolean>(false);

  constructor() {
    this.socket = io('http://localhost:3000');
    this.setupSocketListeners();
  }

  private setupSocketListeners() {
    this.socket.on('connect', () => {
      console.log('Conectado al servidor WebSocket');
      this.connected$.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('Desconectado del servidor WebSocket');
      this.connected$.next(false);
    });
  }

  // Unirse a sala de usuario
  joinUserRoom(userId: string) {
    this.socket.emit('join-room', userId);
  }

  // Enviar mensaje
  sendMessage(roomId: string, message: string, user: string) {
    this.socket.emit('send-message', { roomId, message, user });
  }

  // Escuchar mensajes nuevos
  onNewMessage(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('new-message', data => observer.next(data));
    });
  }

  // Escuchar cambios de productos
  onProductChange(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('product-change', data => observer.next(data));
      this.socket.on('product-created', data => observer.next(data));
    });
  }

  // Estado de conexión
  isConnected(): Observable<boolean> {
    return this.connected$.asObservable();
  }

  disconnect() {
    this.socket.disconnect();
  }
}
