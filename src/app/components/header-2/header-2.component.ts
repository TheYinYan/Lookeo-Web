import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { Router} from '@angular/router';

@Component({
  selector: 'app-header-2',
  imports: [],
  templateUrl: './header-2.component.html',
  styleUrl: './header-2.component.css'
})
export class Header2Component {
  constructor( public readonly router: Router, private readonly location: Location) {}

  goBack(): void {
    this.location.back();
  }

  checkRoute( url: string): boolean {
    return !isNaN(Number(url.split('/')[3]));
  }
}
