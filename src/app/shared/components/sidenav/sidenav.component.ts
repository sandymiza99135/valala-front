import { Component, OnInit } from '@angular/core';
import { menuList } from '../../data/menus';
import { BreakpointObserver } from '@angular/cdk/layout';
import { AuthService } from 'src/app/services/auth-service';
import { ProductService } from 'src/app/services/product-service';
import { CartService } from 'src/app/services/card-service';

@Component({
  selector: 'll-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss']
})
export class SidenavComponent implements OnInit {
  navList = [];
  isLessThenLargeDevice: boolean;
  IsConnected: boolean = false;
  cartCount: number = 0;
  user: any;

  // Gestion des menus ouverts (permet la récursion sans fermeture du parent)
  openMenus: { [key: string]: boolean } = {};
  openUserProfile: boolean = false;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private breakpointObserver: BreakpointObserver,
    private productService: ProductService
  ) {
    this.cartService.loadCart();
    this.cartService.cart$.subscribe(items => {
      this.cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
    });
  }

  ngOnInit(): void {
    this.navList = menuList;
    this.getAllCategories();

    this.breakpointObserver.observe(['(max-width: 1199px)']).subscribe(({ matches }) => {
      this.isLessThenLargeDevice = matches;
    });

    this.IsConnected = this.authService.isLoggedIn();
    if (this.IsConnected) {
      this.user = this.authService.currentUserValue;
    }
  }

  toggleMenu(name: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }

    if (name === 'userProfile') {
      this.openUserProfile = !this.openUserProfile;
    } else {
      // On bascule l'état du menu spécifique sans toucher aux autres
      this.openMenus[name] = !this.openMenus[name];
    }
  }

  isMenuOpen(name: string): boolean {
    return !!this.openMenus[name];
  }

  onLogout() {
    this.authService.logout();
    this.cartService.loadCart();
    this.IsConnected = false;
    this.openUserProfile = false;
  }

  getAllCategories() {
    this.productService.getAllCategories().subscribe({
      next: (res) => {
        const productMenu = this.navList.find(m => m.name === 'Boutique solidaire');
        if (productMenu && res.data) {
          productMenu.children = res.data.map(element => ({
            name: element.name,
            path: `/products/list/${element.name.toLowerCase()}`
          }));
        }
        console.log("this.navlist : ",this.navList);
        
      }
    });
  }
}