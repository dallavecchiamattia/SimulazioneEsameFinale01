import { Component, input, output } from '@angular/core';
import { NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem } from '@ng-bootstrap/ng-bootstrap';
import { User } from '../../services/auth.service';

@Component({
  selector: 'app-nav-user',
  imports: [
    NgbDropdown,
    NgbDropdownToggle,
    NgbDropdownMenu,
    NgbDropdownItem,
  ],
  templateUrl: './nav-user.component.html',
  styleUrl: './nav-user.component.css',
})
export class NavUserComponent {
  user = input.required<User>();

  logoutEvent = output({ alias: 'logout' });

  // Avatar di fallback per gli utenti registrati senza immagine profilo.
  protected readonly defaultPicture = 'avatar-placeholder.svg';

  logout() {
    this.logoutEvent.emit();
  }

  onPictureError(event: Event) {
    const image = event.target as HTMLImageElement;
    if (image.getAttribute('src') !== this.defaultPicture) {
      image.src = this.defaultPicture;
    }
  }
}
