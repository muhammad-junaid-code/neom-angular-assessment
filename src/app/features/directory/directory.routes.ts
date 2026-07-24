import { Routes } from '@angular/router';

export const DIRECTORY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/directory-search/directory-search.component').then(
        (m) => m.DirectorySearchComponent,
      ),
  },
];
