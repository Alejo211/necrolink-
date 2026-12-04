/// <reference types="vite/client" />

declare module "*.png" {
  const value: string
  export default value
}

declare module "*.svg" {
  const value: string
  export default value
}

declare module "*.css" {
  const classes: { [key: string]: string }
  export default classes
}

declare module "leaflet" {
  export interface IconOptions {
    iconUrl?: string
    iconSize?: [number, number]
    iconAnchor?: [number, number]
    popupAnchor?: [number, number]
  }

  export class Icon {
    constructor(options: IconOptions)
  }

  export class Marker {
    constructor(latLng: [number, number], options?: any)
    addTo(map: any): this
    bindPopup(content: string): this
    on(event: string, fn: () => void): this
    openPopup(): this
    remove(): this
  }

  export class TileLayer {
    addTo(map: any): this
    remove(): this
  }

  export class Map {
    constructor(el: HTMLElement, options?: any)
    setView(latLng: [number, number], zoom?: number): this
    eachLayer(fn: (layer: any) => void): this
    removeLayer(layer: any): this
    remove(): this
    fitBounds(bounds: any, options?: any): this
    on(event: string, fn: () => void): this
    invalidateSize(): this
  }

  export function tileLayer(url: string, options?: any): TileLayer

  export function latLng(lat: number, lng: number): [number, number]

  export function latLngBounds(latLns: [number, number][]): any

  export function marker(latLng: [number, number], options?: any): Marker

  export function map(el: HTMLElement, options?: any): Map
}
