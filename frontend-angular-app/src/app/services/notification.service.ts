import { Injectable } from '@angular/core';

export interface NotificationMessage {
  type: 'success' | 'error';
  message: string;
  id: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private messages: NotificationMessage[] = [];
  private nextId = 1;

  addSuccess(message: string): void {
    this.messages.push({
      type: 'success',
      message,
      id: this.nextId++
    });
  }

  addError(message: string): void {
    this.messages.push({
      type: 'error',
      message,
      id: this.nextId++
    });
  }

  removeMessage(id: number): void {
    this.messages = this.messages.filter(msg => msg.id !== id);
  }

  getMessages(): NotificationMessage[] {
    return this.messages;
  }
}