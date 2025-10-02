import { Component, inject, signal } from '@angular/core';
import { GifsListComponent } from "../../components/gifs-list/gifs-list.component";
import { GifsService } from '../../services/gifs.service';
import { Gif } from '../../interfaces/gif.interface';

@Component({
  selector: 'app-search-page',
  imports: [GifsListComponent],
  templateUrl: './search-page.component.html',
})
export default class SearchPageComponent { 

  gifs = signal<Gif[]>([]);
  gifsService = inject(GifsService);

  onSearch(search: string){
    console.log(search);

    this.gifsService.searchGifs(search)
        .subscribe((resp) => {
          console.log(`resp`,resp);
          this.gifs.set(resp);
        });
  }


}
