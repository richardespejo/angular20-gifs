import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { GifsService } from '../../services/gifs.service';
import { GifsListComponent } from "../../components/gifs-list/gifs-list.component";

@Component({
  selector: 'app-gif-history',
  imports: [GifsListComponent],
  templateUrl: './gif-history.component.html',
})
export default class GifHistoryComponent {

  gifsService = inject(GifsService);

  query = toSignal( 
    inject(ActivatedRoute).params.pipe(
      map( (params) => params['query']) //el "query es como se declaro en la ruta dinamica buscar el path en app.route.ts"
    ) 
  ) //El toSignal transforma observables en señales

  gifByKey = computed( () => {
    return this.gifsService.getHistoryGifs(this.query());
  })


}
