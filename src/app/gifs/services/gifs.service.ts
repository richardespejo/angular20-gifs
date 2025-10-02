import { Gif } from './../interfaces/gif.interface';
import { HttpClient } from "@angular/common/http";
import { computed, effect, inject, Injectable, signal } from "@angular/core";
import { environment } from "@environments/environment";
import type { GiphyResponse } from "../interfaces/giphy.interfaces";
import { GifMapper } from "../mapper/gif.mapper";
import { map, tap } from "rxjs";


const loadFromLocalStorage = () => {
    const gifsFromLocalStorage = localStorage.getItem('gifs') ?? '{}';
    const gifs = JSON.parse( gifsFromLocalStorage );
    return gifs;
}

@Injectable({providedIn: 'root'})
export class GifsService {

    private http = inject(HttpClient); //Agregar en app.config para proveerlo ==> provideHttpClient( withFetch() )

    trendingGifs = signal<Gif[]>([]);
    trendingGifsLoading = signal(false);
    private trendingPage = signal(0);

    trendingGifsGroup = computed<Gif[][]>( () => {
        const groups = [];
        for(let i = 0 ; i <= this.trendingGifs().length; i += 3){ //ciclo for por cada multiplo de 3
            groups.push( this.trendingGifs().slice( i , i+3) ) //corto, agrupo e inserto en el arreglo de grupos
        }
        console.log(groups);
        return groups;
    })

    searchHistory = signal<Record<string, Gif[]>>( loadFromLocalStorage() );
    searchHistoryKeys = computed( ()=> Object.keys(this.searchHistory()) );

    constructor(){
        this.loadTrendingGifs();
    }

    saveGiftsToLocalStorage = effect( () => {
        const historyString = JSON.stringify( this.searchHistory() );
        localStorage.setItem('gifs', historyString);
    })

    loadTrendingGifs(){

        if( this.trendingGifsLoading() ) return;

        this.trendingGifsLoading.set(true);

        this.http.get<GiphyResponse>(`${ environment.urlBase }/gifs/trending`, {
            params: {
                api_key : environment.apikey,
                limit: 20,
                offset: this.trendingPage() * 20
            }
        }).subscribe( (resp) => {
            const gifs = GifMapper.mapGiphyItemsToGifArray(resp.data);
            console.log(`gifs: `,gifs);
            this.trendingPage.update( currentPage => currentPage + 1);
            this.trendingGifs.update( currentGifs => [...currentGifs , ...gifs]);
            this.trendingGifsLoading.set(false);
        })
    }


    searchGifs( query: string ){
        return this.http.get<GiphyResponse>(`${ environment.urlBase }/gifs/search`, {
            params: {
                api_key : environment.apikey,
                limit: 20,
                q: query
            }
        }).pipe(
            map( ({data}) => GifMapper.mapGiphyItemsToGifArray(data)), //retorno los datos ya mappeados hacia componente
            tap( (item) => {   //Aqui manejamos el historial como efecto secundareo cada vez que se usa el endpoint
                this.searchHistory.update( history =>({
                    ...history,
                    [query.toLocaleLowerCase()]: item,
                }))
            })
        );
    }
    

    getHistoryGifs( query: string): Gif[] {
        return this.searchHistory()[query] ?? [];
    }
}
