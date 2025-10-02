import { AfterViewInit, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { GifsListComponent } from "../../components/gifs-list/gifs-list.component";
import { GifsService } from '../../services/gifs.service';
import { ScrollStateService } from 'src/app/shared/services/scroll-state.service';


@Component({
  selector: 'app-trending-page',
  templateUrl: './trending-page.component.html',
})
export default class TrendingPageComponent implements AfterViewInit {
  gifsService = inject( GifsService );
  scrollStateService = inject(ScrollStateService);
  scrollDivRef = viewChild<ElementRef<HTMLDivElement>>('groupDiv') //Referencia a la variable en el template html


  ngAfterViewInit(): void {
    const scrollDiv = this.scrollDivRef()?.nativeElement;
    if( !scrollDiv ) return;

    scrollDiv.scrollTop = this.scrollStateService.trendingScrollState();
  }

  //Funcion para scroll infinito
  onScroll(event: Event){
    const scrollDiv = this.scrollDivRef()?.nativeElement;   //El signo de interrogacion determina si hay algun valor interno
    
    if( !scrollDiv ) return;

    const scrollTop = scrollDiv.scrollTop;
    const clientHeight = scrollDiv.clientHeight;
    const scrollHeight = scrollDiv.scrollHeight;

    const isAtBottom = scrollTop + clientHeight + 300 >= scrollHeight;
    //console.log({ scrollTotal: scrollTop + clientHeight , scrollHeight});
    console.log({isAtBottom});

    this.scrollStateService.trendingScrollState.set(scrollTop);

    if( isAtBottom ){
      this.gifsService.loadTrendingGifs();
    }
  }
   
}
