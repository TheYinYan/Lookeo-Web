import { Component } from '@angular/core';
import { ItemFormComponent } from '../item-form/item-form.component';

@Component({
  selector: 'app-new-item',
  standalone: true,
  imports: [ItemFormComponent],
  templateUrl: './new-item.component.html',
})
export class NewItemComponent {}
