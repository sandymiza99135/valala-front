export interface Menu {
  name: string;
  path?: string;
  children?: Menu[];
}

export const menuList: Menu[] = [
  {
    name: 'Association',
    children: [
      { name: 'A Propos', path: '/about' },
      { 
        name: 'Activités', 
        children: [
          { name: 'Actions et evènement', path: '/activites' },
          { name: 'Projets', path: '/activites/projet' }
        ]
      },
      { name: 'Contact', path: '/contact' }
    ]
  },
  {
    name: 'Boutique solidaire',
    children: [] // Sera rempli dynamiquement par le composant
  }
];
