import { Component } from '@angular/core';
import { Navbar } from './components/navbar/navbar';
import { StatsBar } from './components/stats-bar/stats-bar';
import { ProductForm } from './components/product-form/product-form';
import { ProductList } from './components/product-list/product-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Navbar, StatsBar, ProductForm, ProductList],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'dvrso-inventory';
}