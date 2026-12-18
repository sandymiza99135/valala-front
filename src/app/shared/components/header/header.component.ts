import { BreakpointObserver } from '@angular/cdk/layout';
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import { menuList as staticMenuList } from '../../data/menus';
import { AuthService } from 'src/app/services/auth-service';
import { CartService } from 'src/app/services/card-service';
import { ProductService } from 'src/app/services/product-service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'll-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {

  @Input() topFixed: boolean = false;
  @Output() toggleSidenav = new EventEmitter<void>();

  // État scroll
  isScrolled: boolean = false;

  // Menus
  menuList: any[] = [];

  // Auth
  IsConnected: boolean = false;
  user: any = null;

  // Panier
  cartCount: number = 0;

  // Mega menu : nom du menu actuellement ouvert (null = aucun)
  openedMenu: string | null = null;

  // Responsive
  isLessThenLargeDevice: boolean = false;

  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private breakpointObserver: BreakpointObserver,
    private cartService: CartService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    // Charger le panier
    this.cartService.loadCart();
    this.subscriptions.add(
      this.cartService.cart$.subscribe(items => {
        this.cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
      })
    );

    // Menu statique de base
    this.menuList = staticMenuList;

    // Charger les catégories dynamiques
    this.getAllCategories();

    // Détection breakpoint
    this.subscriptions.add(
      this.breakpointObserver.observe(['(max-width: 1199px)']).subscribe(({ matches }) => {
        this.isLessThenLargeDevice = matches;
        // Fermer le menu si on passe en mobile
        if (matches) this.closeMenu();
      })
    );

    // Auth
    this.IsConnected = this.authService.isLoggedIn();
    if (this.IsConnected) {
      this.user = this.authService.currentUserValue;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // -----------------------------------------------
  // Chargement des catégories depuis l'API
  // -----------------------------------------------
  getAllCategories(): void {
    this.productService.getAllCategories().subscribe({
      next: (res) => {
        const updatedMenuList = JSON.parse(JSON.stringify(staticMenuList));
        const productMenu = updatedMenuList.find((m: any) => m.name === 'Boutique solidaire');
        if (productMenu) {
          productMenu.children = res.data.map((element: any) => ({
            name: element.name,
            path: `/products/list/${element.name.toLowerCase()}`
          }));
        }
        this.menuList = updatedMenuList;
        console.log("this.menulist : ",updatedMenuList);
        
      }
    });
  }

  // -----------------------------------------------
  // Gestion du mega-menu
  // -----------------------------------------------

  /**
   * Ouvre/ferme le mega-menu d'un item de navigation.
   * Si le menu cliqué est déjà ouvert → on le ferme.
   */
  toggleMenu(menuName: string): void {
    if (this.openedMenu === menuName) {
      this.openedMenu = null;
    } else {
      this.openedMenu = menuName;
    }
  }

  /**
   * Ferme tous les mega-menus.
   */
  closeMenu(): void {
    this.openedMenu = null;
  }

  /**
   * Vérifie si un menu possède des sous-menus de niveau 3 (grand-enfants).
   * Utilisé dans le template pour choisir entre affichage "tags" ou "colonnes".
   */
  hasGrandChildren(menu: any): boolean {
    return menu.children?.some((child: any) => child.children?.length > 0) ?? false;
  }

  // -----------------------------------------------
  // Fermeture du menu avec la touche Echap
  // -----------------------------------------------
  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeMenu();
  }

  // -----------------------------------------------
  // Détection scroll
  // -----------------------------------------------
  @HostListener('window:scroll')
  checkScroll(): void {
    this.isScrolled = window.pageYOffset > 15;
  }

  // -----------------------------------------------
  // Déconnexion
  // -----------------------------------------------
  onLogout(): void {
    this.authService.logout();
    this.cartService.clearCart();
    this.IsConnected = false;
    this.user = null;
    this.closeMenu();
  }
}
