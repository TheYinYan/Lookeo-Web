import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ItemFormComponent } from '../item-form/item-form.component';

@Component({
  selector: 'app-detail-item',
  standalone: true,
  imports: [ItemFormComponent],
  templateUrl: './detail-item.component.html',
})
export class DetailItemComponent {
  private readonly route = inject(ActivatedRoute);

  get itemId(): number | null {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? Number(id) : null;
  }
}
