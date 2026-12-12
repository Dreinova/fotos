/* ==========================================================
   DREINOVA — contenido del portafolio (mascotas y familias)

   Cada foto:
     src    -> imagen grande (lightbox), ~2000px
     thumb  -> versión liviana para la grilla, ~1100px
     w, h   -> tamaño en px (define si es vertical, horizontal o cuadrada)
     serie  -> una de las claves de SERIES
     exif   -> datos de cámara que se muestran en el pie de foto
     featured: true -> aparece en "Trabajo reciente" (scroll horizontal)
   ========================================================== */

window.SERIES = {
  retrato:        { name: "Retrato",        color: "red",    desc: "Sesión en estudio, su carácter en primer plano" },
  familias:       { name: "Familias",       color: "yellow", desc: "Tú, los tuyos y quien mueve la cola" },
  "aire-libre":   { name: "Aire libre",     color: "green",  desc: "Parque, pasto y orejas al viento" },
  celebraciones:  { name: "Celebraciones",  color: "cyan",   desc: "Cumpleaños con pastel, gorro y fiesta" },
};

window.PHOTOS = [
  { src: "img/fotos/01.jpg", thumb: "img/fotos/thumb/01.jpg", w: 1495, h: 2000, title: "En el aire", serie: "retrato", exif: "10mm · ƒ/8 · 1/160s · ISO 800", featured: true },
  { src: "img/fotos/02.jpg", thumb: "img/fotos/thumb/02.jpg", w: 2000, h: 1333, title: "Tres sonrisas", serie: "familias", exif: "50mm · ƒ/8 · 1/160s · ISO 800", featured: true },
  { src: "img/fotos/03.jpg", thumb: "img/fotos/thumb/03.jpg", w: 1333, h: 2000, title: "Holy a toda velocidad", serie: "aire-libre", exif: "50mm · ƒ/4 · 1/1250s · ISO 800", featured: true },
  { src: "img/fotos/04.jpg", thumb: "img/fotos/thumb/04.jpg", w: 1200, h: 1500, title: "Burbujas", serie: "retrato", exif: "26mm · ƒ/8 · 1/160s · ISO 800", featured: true },
  { src: "img/fotos/05.jpg", thumb: "img/fotos/thumb/05.jpg", w: 1816, h: 2000, title: "Abrazo en el estudio", serie: "familias", exif: "18mm · ƒ/8 · 1/200s · ISO 800", featured: true },
  { src: "img/fotos/06.jpg", thumb: "img/fotos/thumb/06.jpg", w: 2000, h: 2000, title: "Mirada de spaniel", serie: "retrato", exif: "18mm · ƒ/8 · 1/160s · ISO 400", featured: true },
  { src: "img/fotos/07.jpg", thumb: "img/fotos/thumb/07.jpg", w: 1333, h: 2000, title: "Retrato gris", serie: "retrato", exif: "50mm · ƒ/8 · 1/160s · ISO 800" },
  { src: "img/fotos/08.jpg", thumb: "img/fotos/thumb/08.jpg", w: 1823, h: 2000, title: "Lengua fuera", serie: "retrato", exif: "50mm · ƒ/8 · 1/160s · ISO 400" },
  { src: "img/fotos/09.jpg", thumb: "img/fotos/thumb/09.jpg", w: 1333, h: 2000, title: "Mirando arriba", serie: "retrato", exif: "50mm · ƒ/8 · 1/200s · ISO 800" },
  { src: "img/fotos/10.jpg", thumb: "img/fotos/thumb/10.jpg", w: 1835, h: 2000, title: "Orejas atentas", serie: "retrato", exif: "50mm · ƒ/8 · 1/160s · ISO 400" },
  { src: "img/fotos/11.jpg", thumb: "img/fotos/thumb/11.jpg", w: 1626, h: 2000, title: "Dorado", serie: "retrato", exif: "50mm · ƒ/8 · 1/125s · ISO 400" },
  { src: "img/fotos/12.jpg", thumb: "img/fotos/thumb/12.jpg", w: 1333, h: 2000, title: "El gato de la casa", serie: "retrato", exif: "45mm · ƒ/8 · 1/200s · ISO 800" },
  { src: "img/fotos/13.jpg", thumb: "img/fotos/thumb/13.jpg", w: 2000, h: 2000, title: "Cuatro patas, dos más", serie: "familias", exif: "10mm · ƒ/8 · 1/160s · ISO 400" },
  { src: "img/fotos/14.jpg", thumb: "img/fotos/thumb/14.jpg", w: 1333, h: 2000, title: "Pastel compartido", serie: "familias", exif: "50mm · ƒ/8 · 1/160s · ISO 800" },
  { src: "img/fotos/15.jpg", thumb: "img/fotos/thumb/15.jpg", w: 1333, h: 2000, title: "Abuelo y compañero", serie: "familias", exif: "14mm · ƒ/8 · 1/200s · ISO 800" },
  { src: "img/fotos/16.jpg", thumb: "img/fotos/thumb/16.jpg", w: 1333, h: 2000, title: "Inseparables", serie: "familias", exif: "50mm · ƒ/8 · 1/125s · ISO 400" },
  { src: "img/fotos/18.jpg", thumb: "img/fotos/thumb/18.jpg", w: 1333, h: 2000, title: "Contraluz", serie: "aire-libre", exif: "50mm · ƒ/2.2 · 1/400s · ISO 800" },
  { src: "img/fotos/19.jpg", thumb: "img/fotos/thumb/19.jpg", w: 1333, h: 2000, title: "Salto", serie: "aire-libre", exif: "50mm · ƒ/4 · 1/1250s · ISO 800" },
  { src: "img/fotos/20.jpg", thumb: "img/fotos/thumb/20.jpg", w: 2000, h: 1420, title: "Carrera", serie: "aire-libre", exif: "50mm · ƒ/4 · 1/3200s · ISO 800" },
  { src: "img/fotos/21.jpg", thumb: "img/fotos/thumb/21.jpg", w: 2000, h: 1890, title: "Moño al viento", serie: "aire-libre", exif: "50mm · ƒ/2 · 1/320s · ISO 100" },
  { src: "img/fotos/22.jpg", thumb: "img/fotos/thumb/22.jpg", w: 2000, h: 1528, title: "Salchicha", serie: "aire-libre", exif: "50mm · ƒ/1.8 · 1/1250s · ISO 100" },
  { src: "img/fotos/25.jpg", thumb: "img/fotos/thumb/25.jpg", w: 2000, h: 1788, title: "Holy y su pastel", serie: "celebraciones", exif: "50mm · ƒ/4 · 1/60s · ISO 800" },
  { src: "img/fotos/26.jpg", thumb: "img/fotos/thumb/26.jpg", w: 1333, h: 2000, title: "Primer bocado", serie: "celebraciones", exif: "50mm · ƒ/4 · 1/60s · ISO 800" },
  { src: "img/fotos/27.jpg", thumb: "img/fotos/thumb/27.jpg", w: 1411, h: 2000, title: "Invitado especial", serie: "celebraciones", exif: "50mm · ƒ/4 · 1/60s · ISO 800" },
];
