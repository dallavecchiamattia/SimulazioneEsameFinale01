import { Component, input, output } from '@angular/core';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { Pagination } from '../../entities';

// Paginazione riutilizzabile basata sull'oggetto `pagination` della risposta del backend.
@Component({
  selector: 'app-pagination',
  imports: [NgbPagination],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
})
export class PaginationComponent {
  pagination = input.required<Pagination>();
  pageChange = output<number>();
}
