# TODO: Rehacer App OpenWeatherMap

## Paso 1: Actualizar index.html ✅
- [x] Agregar secciones para clima actual, pronóstico por horas, pronóstico diario.
- [x] Incluir más elementos para parámetros: sensación térmica, min/max temp, presión, visibilidad, UV, amanecer/anochecer, precipitación.
- [x] Usar Tailwind para diseño responsivo.
- [x] Agregar iconos para clima.

## Paso 2: Actualizar app.js ✅
- [x] Cambiar a API One Call de OpenWeatherMap para obtener datos completos (requiere lat/lon).
- [x] Agregar función para obtener coordenadas de la ciudad.
- [x] Procesar y mostrar datos en español.
- [x] Agregar pronósticos por horas y diarios.
- [x] Manejar errores y loading.

## Paso 3: Actualizar style.css ✅
- [x] Ajustar estilos para nuevos elementos.
- [x] Asegurar compatibilidad con Tailwind.

## Paso 4: Probar y Refinar ✅
- [x] Ejecutar la app localmente.
- [x] Verificar que todo se muestre en español.
- [x] Ajustar UI si es necesario.

## Paso 5: Agregar Geolocalización ✅
- [x] Usar navigator.geolocation para obtener ubicación del usuario automáticamente.
- [x] Mostrar clima de la ubicación actual por defecto.
- [x] Si falla geolocalización, usar Madrid como fallback.
- [x] Actualizar input con el nombre de la ciudad obtenida.

## Paso 6: Rediseño Minimalista y Responsive ✅
- [x] Nuevo diseño cuadrado y elegante con paleta profesional.
- [x] Layout completamente responsive para móviles, tablets y desktop.
- [x] Tipografía Inter para mejor legibilidad.
- [x] Animaciones suaves y efectos hover sutiles.
- [x] Mejor organización visual con cards cuadradas y grids.
- [x] Iconos SVG integrados para amanecer/anochecer.
- [x] Scrollbars personalizados.
- [x] Estados de carga mejorados.
- [x] Espaciado mejorado entre elementos del pronóstico por horas.
- [x] Pronóstico diario más proporcionado y espaciado.

## Paso 7: Información Climatológica Detallada ✅
- [x] Nueva sección con información meteorológica avanzada.
- [x] 6 categorías principales: Precipitación, Viento, Atmósfera, UV, Visibilidad, Luna.
- [x] Cálculos aproximados para datos no disponibles en API gratuita.
- [x] Diseño consistente con el resto de la aplicación.
- [x] Iconos diferenciados por categoría.
- [x] Información organizada en cards con layout responsive.
