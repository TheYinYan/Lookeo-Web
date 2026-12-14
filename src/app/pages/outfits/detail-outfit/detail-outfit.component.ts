import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OutfitFormComponent } from '../outfit-form/outfit-form.component';

@Component({
  selector: 'app-detail-outfit',
  imports: [OutfitFormComponent],
  templateUrl: './detail-outfit.component.html',
})
export class DetailOutfitComponent {
  private readonly route = inject(ActivatedRoute);

  get outfitId(): number | null {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? Number(id) : null;
  }
}
