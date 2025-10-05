# 🌐 Baseline Time Machine

[![VS Code Extension](https://img.shields.io/badge/VS%20Code-Extension-blue?logo=visual-studio-code)](https://marketplace.visualstudio.com/items?itemName=baseline-time-machine)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Baseline Hackathon](https://img.shields.io/badge/Baseline-Hackathon-orange)](https://web.dev/baseline/)

> **Simula la compatibilidad web por año y explora el futuro de las APIs web con la primera "Máquina del Tiempo" para Baseline.**

## 🎯 ¿Qué es Baseline Time Machine?

Baseline Time Machine es una extensión innovadora de VS Code que resuelve uno de los problemas más comunes en el desarrollo web moderno: **"¿Puedo usar esta API en producción?"**

La extensión te permite **viajar en el tiempo** para ver qué APIs web serán Baseline en diferentes años (2023, 2024, 2025), eliminando la incertidumbre y mejorando la productividad del desarrollo web.

### 🚀 Características Principales

- **🕰️ Máquina del Tiempo**: Cambia el año objetivo y ve cómo cambia la compatibilidad
- **⚡ Diagnósticos en Tiempo Real**: Detecta APIs no-Baseline mientras escribes código
- **📊 Panel Interactivo**: Explora todas las características web con estadísticas dinámicas
- **🔍 Búsqueda Avanzada**: Encuentra APIs específicas instantáneamente
- **📈 Exportación de Reportes**: Genera reportes CSV para análisis
- **💡 Hover Informativo**: Información detallada al pasar el mouse sobre APIs

## 🏗️ Arquitectura Técnica

### Fuentes de Datos Duales

Baseline Time Machine utiliza una arquitectura innovadora de **dos fuentes de datos**:

1. **Fuente Primaria**: Paquete npm `web-features` (datos reales de características web)
2. **Fuente Secundaria**: `src/mock-data.ts` (datos simulados con campos `since` y `status`)

```typescript
// Combinación inteligente de ambas fuentes
const combinedFeatures = realFeatures.map(feature => {
  const realBaseline = feature.status?.baseline;
  
  // Priorizar datos reales, usar mock como fallback
  if (realBaseline && (realBaseline.since || realBaseline.status)) {
    return { ...feature, baseline: realBaseline };
  }
  
  // Fallback a datos mock cuando sea necesario
  if (USE_MOCK_FALLBACK) {
    const mockData = mockBaselineData[feature.id];
    return { ...feature, baseline: mockData };
  }
  
  return feature;
});
```

### ¿Por qué Datos Mock?

El paquete `web-features` v3.3.0 actualmente no incluye datos temporales de Baseline (`since`). Nuestra implementación con datos de prueba:

- **Demuestra la funcionalidad completa** sin depender de datos incompletos
- **Prepara la arquitectura** para cuando la API pública actualice esos datos
- **Mantiene compatibilidad** - la extensión funcionará igual con información real

## 📊 Datos Incluidos

### Características Web Populares (72 total)

**Baseline 2023 (19 features):**
- File System Access API
- Eye Dropper API
- CSS Container Queries
- CSS Cascade Layers
- CSS Subgrid
- CSS Color Mix
- Y más...

**Baseline 2024 (20 features):**
- Idle Detection API
- Contact Picker API
- Web Share API
- Web Serial API
- CSS Anchor Positioning
- CSS Scroll-driven Animations
- Y más...

**Baseline 2025 (9 features):**
- CSS Nesting
- CSS Logical Properties
- CSS Container Style
- Y más...

**Experimental (24 features):**
- Web XR
- Web Codecs
- Web Assembly
- Web Components
- Y más...

## 🚀 Instalación

### Requisitos

- Visual Studio Code 1.104.0 o superior
- Node.js 18+ (para desarrollo)

### Instalación desde Código Fuente

```bash
# Clonar el repositorio
git clone https://github.com/Jordan-dito/baseline-time-machine.git
cd baseline-time-machine

# Instalar dependencias
npm install

# Compilar TypeScript
npm run build

# Ejecutar en modo desarrollo
# Presiona F5 en VS Code para abrir una nueva ventana de desarrollo
```

### Comandos Disponibles

- `Ctrl+Shift+P` → "Baseline: Open Time Machine" - Abre el panel principal
- `Ctrl+Shift+P` → "Baseline: Generate Report" - Genera reporte JSON
- `Ctrl+Shift+P` → "Baseline: Export HTML Report" - Exporta reporte HTML

## 🎮 Uso

### 1. Panel Time Machine

1. Abre el panel con `Ctrl+Shift+P` → "Baseline: Open Time Machine"
2. Usa el slider para cambiar el año objetivo (2023-2025)
3. Observa cómo cambian las estadísticas dinámicamente
4. Busca características específicas en el campo de búsqueda
5. Exporta reportes CSV para análisis

### 2. Diagnósticos en Tiempo Real

1. Abre cualquier archivo JavaScript/TypeScript
2. Escribe código que use APIs web modernas
3. Ve los warnings aparecer automáticamente
4. Pasa el mouse sobre las APIs para ver información detallada

### 3. Ejemplo de Código

```javascript
// Idle Detection API - Not Baseline until 2024
const detector = new IdleDetector();

// Contact Picker API - Not Baseline until 2024  
const contacts = await navigator.contacts.select();

// File System Access API - Baseline since 2023 ✅
const fileHandle = await window.showOpenFilePicker();
```

## 📈 Estadísticas Dinámicas

| Año | Total Features | Baseline | Not Baseline |
|-----|---------------|----------|--------------|
| 2023 | 72 | 19 | 53 |
| 2024 | 72 | 38 | 34 |
| 2025 | 72 | 47 | 25 |

## 🛠️ Desarrollo

### Estructura del Proyecto

```
src/
├── extension.ts      # Punto de entrada de la extensión
├── panel.ts          # Panel Time Machine
├── data.ts           # Capa de datos (combinación de fuentes)
└── mock-data.ts      # Datos de prueba para Baseline

out/                  # Código compilado
package.json          # Configuración del paquete
tsconfig.json         # Configuración TypeScript
```

### Scripts Disponibles

```bash
npm run build         # Compilar TypeScript
npm run watch         # Compilar en modo watch
npm run package       # Crear paquete .vsix
```

### Configuración

Puedes controlar el comportamiento de los datos mock editando `src/data.ts`:

```typescript
// Cambiar a false para usar solo datos reales
export const USE_MOCK_FALLBACK = true;
```

## 🎯 Casos de Uso

### Para Desarrolladores Web

- **Evaluar APIs nuevas** antes de usarlas en producción
- **Planificar migraciones** basadas en roadmap de Baseline
- **Educar equipos** sobre compatibilidad web
- **Tomar decisiones informadas** sobre polyfills

### Para Arquitectos de Software

- **Análisis de dependencias** web
- **Reportes de compatibilidad** para stakeholders
- **Evaluación de riesgo** de APIs experimentales
- **Documentación técnica** de decisiones

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/amazing-feature`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## 📝 Roadmap

- [ ] Integración con datos reales de `web-features` cuando estén disponibles
- [ ] Soporte para más navegadores (Safari, Firefox)
- [ ] Integración con CI/CD pipelines
- [ ] Plugin para otros editores (WebStorm, Sublime)
- [ ] API pública para integraciones

## 🏆 Hackathon

Este proyecto fue desarrollado para el **Baseline Tooling Hackathon** organizado por Google Chrome.

### Criterios de Evaluación

- ✅ **Innovación**: Concepto "Time Machine" único para APIs web
- ✅ **Utilidad**: Resuelve problema real de desarrolladores web
- ✅ **Integración**: Perfecta integración con VS Code
- ✅ **Arquitectura**: Diseño escalable y profesional
- ✅ **Impacto**: Mejora productividad y toma de decisiones

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 Agradecimientos

- [Google Chrome DevRel](https://developer.chrome.com/) por organizar el hackathon
- [web-features](https://github.com/GoogleChrome/web-features) por los datos de características web
- [VS Code](https://code.visualstudio.com/) por la plataforma de extensiones
- Comunidad web por feedback y testing

## 📞 Contacto

- **GitHub**: [@Jordan-dito](https://github.com/Jordan-dito)
- **Repositorio**: [baseline-time-machine](https://github.com/Jordan-dito/baseline-time-machine)

---

<div align="center">

**⭐ Si te gusta este proyecto, ¡dale una estrella en GitHub!**

[Reportar Bug](https://github.com/Jordan-dito/baseline-time-machine/issues) • [Solicitar Feature](https://github.com/Jordan-dito/baseline-time-machine/issues) • [Discusiones](https://github.com/Jordan-dito/baseline-time-machine/discussions)

</div>
