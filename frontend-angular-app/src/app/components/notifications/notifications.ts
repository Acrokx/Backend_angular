import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, NotificationMessage } from '../../services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notifications',
  standalone: true,
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
  imports: [CommonModule]
})
export class Notifications implements OnInit, OnDestroy {
  messages: NotificationMessage[] = [];
  private subscription: Subscription = new Subscription();

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    // Asumiendo que el servicio no tiene observables, solo obtenemos los mensajes directamente
    // Para actualizaciones en tiempo real, podríamos usar BehaviorSubject en el servicio
    this.messages = this.notificationService.getMessages();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  removeMessage(id: number): void {
    this.notificationService.removeMessage(id);
    this.messages = this.notificationService.getMessages();
  }
}
