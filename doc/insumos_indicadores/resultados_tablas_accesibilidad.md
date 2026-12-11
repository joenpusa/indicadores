# Resultados en Base de Datos y Guía de Migración a Producción — Indicadores de Accesibilidad

## Resumen de Carga
- **Tabla `indicadores`**: 7 indicadores creados (IDs locales: 6, 7, 8, 9, 10, 11, 12)
- **Tabla `indicador_variables`**: 53 variables creadas
- **Tabla `periodos`**: 6 periodos anuales vinculados (2020 [id=44], 2021 [id=45], 2022 [id=46], 2023 [id=8], 2024 [id=9], 2025 [id=10])
- **Tabla `indicador_registros`**: 40 registros anuales cargados
- **Tabla `indicador_valores`**: 309 valores numéricos limpios almacenados

## 1. Tabla `indicadores`
| id_indicador | id_secretaria | nombre | periodicidad | tipo_indicador | unidad_base | fuente_datos | es_activo |
|---|---|---|---|---|---|---|---|
| 6 | 11 | Comportamiento PIB – Producción de Valor Agregado | anual | Accesibilidad | Billones $ / % | agrupada | 1 |
| 7 | 11 | Comportamiento PIB per cápita – Ingresos Promedio | anual | Accesibilidad | Millones $ / % | agrupada | 1 |
| 8 | 11 | Comportamiento del Sector Trabajo – Empleabilidad Norte de Santander | anual | Accesibilidad | % | agrupada | 1 |
| 9 | 11 | Situación de Pobreza – Condiciones de vida | anual | Accesibilidad | % | agrupada | 1 |
| 10 | 11 | Índice de Precios al Consumidor (IPC) – Ingresos | anual | Accesibilidad | % | agrupada | 1 |
| 11 | 11 | Índice Departamental de Competitividad – Ecosistema Empresarial Norte de Santander | anual | Accesibilidad | Puntaje (0-10) | agrupada | 1 |
| 12 | 11 | Escala de Experiencia de Seguridad Alimentaria – FIES | anual | Accesibilidad | % | agrupada | 1 |

## 2. Tabla `indicador_variables`
| id_variable | id_indicador | orden | nombre | tipo | unidad | es_obligatoria |
|---|---|---|---|---|---|---|
| 22 | 6 | 1 | PIB Norte (billones $) | numero | Billones $ | 1 |
| 23 | 6 | 2 | PIB Colombia (billones $) | numero | Billones $ | 1 |
| 24 | 6 | 3 | % de Participación | numero | % | 1 |
| 25 | 6 | 4 | Crecimiento real Norte de Santander | numero | % | 1 |
| 26 | 6 | 5 | Crecimiento real Colombia | numero | % | 1 |
| 27 | 7 | 1 | PIB per Cápita Norte de Santander (millones $) | numero | Millones $ | 1 |
| 28 | 7 | 2 | PIB per Cápita Colombia (millones $) | numero | Millones $ | 1 |
| 29 | 7 | 3 | Relación Ingreso Promedio (%) | numero | % | 1 |
| 30 | 8 | 1 | TGP Total Norte de Santander (%) | numero | % | 1 |
| 31 | 8 | 2 | TGP Hombres Norte de Santander (%) | numero | % | 1 |
| 32 | 8 | 3 | TGP Mujeres Norte de Santander (%) | numero | % | 1 |
| 33 | 8 | 4 | TO Total Norte de Santander (%) | numero | % | 1 |
| 34 | 8 | 5 | TO Hombres Norte de Santander (%) | numero | % | 1 |
| 35 | 8 | 6 | TO Mujeres Norte de Santander (%) | numero | % | 1 |
| 36 | 8 | 7 | TD Total Norte de Santander (%) | numero | % | 1 |
| 37 | 8 | 8 | TD Hombres Norte de Santander (%) | numero | % | 1 |
| 38 | 8 | 9 | TD Mujeres Norte de Santander (%) | numero | % | 1 |
| 39 | 8 | 10 | Informalidad Total Norte de Santander (%) | numero | % | 1 |
| 40 | 8 | 11 | TGP Total Colombia (%) | numero | % | 1 |
| 41 | 8 | 12 | TGP Hombres Colombia (%) | numero | % | 1 |
| 42 | 8 | 13 | TGP Mujeres Colombia (%) | numero | % | 1 |
| 43 | 8 | 14 | TO Total Colombia (%) | numero | % | 1 |
| 44 | 8 | 15 | TO Hombres Colombia (%) | numero | % | 1 |
| 45 | 8 | 16 | TO Mujeres Colombia (%) | numero | % | 1 |
| 46 | 8 | 17 | TD Total Colombia (%) | numero | % | 1 |
| 47 | 8 | 18 | TD Hombres Colombia (%) | numero | % | 1 |
| 48 | 8 | 19 | TD Mujeres Colombia (%) | numero | % | 1 |
| 49 | 8 | 20 | Informalidad Total Colombia (%) | numero | % | 1 |
| 50 | 8 | 21 | Informalidad Hombres Colombia (%) | numero | % | 1 |
| 51 | 8 | 22 | Informalidad Mujeres Colombia (%) | numero | % | 1 |
| 52 | 9 | 1 | Pobreza Monetaria Norte de Santander (%) | numero | % | 1 |
| 53 | 9 | 2 | Pobreza Monetaria Colombia (%) | numero | % | 1 |
| 54 | 9 | 3 | Pobreza Extrema Norte de Santander (%) | numero | % | 1 |
| 55 | 9 | 4 | Pobreza Extrema Colombia (%) | numero | % | 1 |
| 56 | 9 | 5 | Pobreza Multidimensional Norte de Santander (%) | numero | % | 1 |
| 57 | 9 | 6 | Pobreza Multidimensional Colombia (%) | numero | % | 1 |
| 58 | 10 | 1 | IPC Norte de Santander - Cúcuta A.M. (%) | numero | % | 1 |
| 59 | 10 | 2 | IPC Colombia (%) | numero | % | 1 |
| 60 | 11 | 1 | Índice General IDC | numero | Puntos (0-10) | 1 |
| 61 | 11 | 2 | Puesto Nacional (de 33) | numero | Puesto | 1 |
| 62 | 11 | 3 | Pilar Infraestructura | numero | Puntos (0-10) | 1 |
| 63 | 11 | 4 | Pilar Salud | numero | Puntos (0-10) | 1 |
| 64 | 11 | 5 | Pilar Mercado Laboral | numero | Puntos (0-10) | 1 |
| 65 | 11 | 6 | Pilar Educación Básica y Media | numero | Puntos (0-10) | 1 |
| 66 | 11 | 7 | Pilar Sostenibilidad Ambiental | numero | Puntos (0-10) | 1 |
| 67 | 11 | 8 | Pilar Sistema Financiero | numero | Puntos (0-10) | 1 |
| 68 | 11 | 9 | Pilar Tamaño del Mercado | numero | Puntos (0-10) | 1 |
| 69 | 11 | 10 | Pilar Sofisticación y Diversificación | numero | Puntos (0-10) | 1 |
| 70 | 11 | 11 | Pilar Instituciones | numero | Puntos (0-10) | 1 |
| 71 | 12 | 1 | Inseguridad Moderada o Grave - Norte de Santander (%) | numero | % | 1 |
| 72 | 12 | 2 | Inseguridad Moderada o Grave - Colombia (%) | numero | % | 1 |
| 73 | 12 | 3 | Inseguridad Grave - Norte de Santander (%) | numero | % | 0 |
| 74 | 12 | 4 | Inseguridad Grave - Colombia (%) | numero | % | 1 |

## 3. Tabla `indicador_registros`
| id_registro | id_indicador | id_municipio (codigo) | id_periodo (año) | descripcion |
|---|---|---|---|---|
| 819 | 6 | 5 (54001) | 44 (2020) | DANE - Cuentas Departamentales |
| 820 | 6 | 5 (54001) | 45 (2021) | DANE - Cuentas Departamentales |
| 821 | 6 | 5 (54001) | 46 (2022) | DANE - Cuentas Departamentales |
| 822 | 6 | 5 (54001) | 8 (2023) | DANE - Cuentas Departamentales |
| 823 | 6 | 5 (54001) | 9 (2024) | DANE - Cuentas Departamentales |
| 824 | 6 | 5 (54001) | 10 (2025) | DANE - Cuentas Departamentales (Preliminar) |
| 825 | 7 | 5 (54001) | 44 (2020) | DANE - PIB per cápita |
| 826 | 7 | 5 (54001) | 45 (2021) | DANE - PIB per cápita |
| 827 | 7 | 5 (54001) | 46 (2022) | DANE - PIB per cápita |
| 828 | 7 | 5 (54001) | 8 (2023) | DANE - PIB per cápita |
| 829 | 7 | 5 (54001) | 9 (2024) | DANE - PIB per cápita (Provisional) |
| 830 | 7 | 5 (54001) | 10 (2025) | DANE - PIB per cápita (Preliminar) |
| 831 | 8 | 5 (54001) | 44 (2020) | DANE - GEIH Mercado Laboral |
| 832 | 8 | 5 (54001) | 45 (2021) | DANE - GEIH Mercado Laboral |
| 833 | 8 | 5 (54001) | 46 (2022) | DANE - GEIH Mercado Laboral |
| 834 | 8 | 5 (54001) | 8 (2023) | DANE - GEIH Mercado Laboral |
| 835 | 8 | 5 (54001) | 9 (2024) | DANE - GEIH Mercado Laboral |
| 836 | 8 | 5 (54001) | 10 (2025) | DANE - GEIH Mercado Laboral |
| 837 | 9 | 5 (54001) | 44 (2020) | DANE - GEIH y ECV |
| 838 | 9 | 5 (54001) | 45 (2021) | DANE - GEIH y ECV |
| 839 | 9 | 5 (54001) | 46 (2022) | DANE - GEIH y ECV |
| 840 | 9 | 5 (54001) | 8 (2023) | DANE - GEIH y ECV |
| 841 | 9 | 5 (54001) | 9 (2024) | DANE - GEIH y ECV |
| 842 | 9 | 5 (54001) | 10 (2025) | DANE - GEIH y ECV |
| 843 | 10 | 5 (54001) | 44 (2020) | DANE - Boletín Técnico IPC Corte Junio |
| 844 | 10 | 5 (54001) | 45 (2021) | DANE - Boletín Técnico IPC Corte Junio |
| 845 | 10 | 5 (54001) | 46 (2022) | DANE - Boletín Técnico IPC Corte Junio |
| 846 | 10 | 5 (54001) | 8 (2023) | DANE - Boletín Técnico IPC Corte Junio |
| 847 | 10 | 5 (54001) | 9 (2024) | DANE - Boletín Técnico IPC Corte Junio |
| 848 | 10 | 5 (54001) | 10 (2025) | DANE - Boletín Técnico IPC Corte Junio |
| 849 | 11 | 5 (54001) | 44 (2020) | CPC & Universidad del Rosario - IDC |
| 850 | 11 | 5 (54001) | 45 (2021) | CPC & Universidad del Rosario - IDC |
| 851 | 11 | 5 (54001) | 46 (2022) | CPC & Universidad del Rosario - IDC |
| 852 | 11 | 5 (54001) | 8 (2023) | CPC & Universidad del Rosario - IDC |
| 853 | 11 | 5 (54001) | 9 (2024) | CPC & Universidad del Rosario - IDC |
| 854 | 11 | 5 (54001) | 10 (2025) | CPC & Universidad del Rosario - IDC |
| 855 | 12 | 5 (54001) | 46 (2022) | DANE - ECV Escala FIES |
| 856 | 12 | 5 (54001) | 8 (2023) | DANE - ECV Escala FIES |
| 857 | 12 | 5 (54001) | 9 (2024) | DANE - ECV Escala FIES |
| 858 | 12 | 5 (54001) | 10 (2025) | DANE - ECV Escala FIES |

## 4. Tabla Consolidada de Valores por Indicador (`indicador_valores`)
### 6. Comportamiento PIB – Producción de Valor Agregado
| Variable | Unidad | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|---:|
| PIB Norte (billones $) | Billones $ | 15.6 | 18.6 | 23.1 | 25.3 | 27.7 | 30.1 |
| PIB Colombia (billones $) | Billones $ | 997.7 | 1192.6 | 1469.8 | 1591 | 1706.4 | 1852.6 |
| % de Participación | % | 1.56 | 1.56 | 1.57 | 1.59 | 1.62 | 1.62 |
| Crecimiento real Norte de Santander | % | -6.2 | 10.7 | 7.4 | 1.3 | 1.7 | 2.8 |
| Crecimiento real Colombia | % | -7.2 | 10.8 | 7.3 | 0.6 | 1.5 | 2.6 |

### 7. Comportamiento PIB per cápita – Ingresos Promedio
| Variable | Unidad | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|---:|
| PIB per Cápita Norte de Santander (millones $) | Millones $ | 9.6 | 11.3 | 13.7 | 14.9 | 16.3 | 17.6 |
| PIB per Cápita Colombia (millones $) | Millones $ | 19.79 | 23.31 | 28.3 | 30.3 | 32.4 | 34.9 |
| Relación Ingreso Promedio (%) | % | 48.5 | 48.5 | 48.4 | 49.2 | 50.4 | 50.4 |

### 8. Comportamiento del Sector Trabajo – Empleabilidad Norte de Santander
| Variable | Unidad | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|---:|
| TGP Total Norte de Santander (%) | % | 60.6 | 60.6 | 60.1 | 59.4 | 59.6 | 59.7 |
| TGP Hombres Norte de Santander (%) | % | 75.4 | 75.8 | 75.1 | 74.2 | 73.4 | 77.2 |
| TGP Mujeres Norte de Santander (%) | % | 46.2 | 46.1 | 45.9 | 45.4 | 45.6 | 53.1 |
| TO Total Norte de Santander (%) | % | 48.5 | 51.7 | 52.8 | 52.9 | 52.8 | 52.9 |
| TO Hombres Norte de Santander (%) | % | 63.1 | 66.8 | 67.8 | 67.2 | 67.2 | 72.5 |
| TO Mujeres Norte de Santander (%) | % | 34.3 | 37.3 | 38.6 | 39 | 39.4 | 47.8 |
| TD Total Norte de Santander (%) | % | 20 | 14.5 | 12.1 | 13.1 | 11.4 | 11.3 |
| TD Hombres Norte de Santander (%) | % | 17.4 | 12.1 | 9.7 | 9.6 | 9.7 | 9.5 |
| TD Mujeres Norte de Santander (%) | % | 23.8 | 18 | 15.9 | 13.9 | 13.8 | 13.7 |
| Informalidad Total Norte de Santander (%) | % | 68.2 | 69.4 | 64.8 | 62.4 | 62.9 | 63.5 |
| TGP Total Colombia (%) | % | 56.5 | 61 | 63.6 | 64.3 | 63.9 | 63.9 |
| TGP Hombres Colombia (%) | % | 68.8 | 74.4 | 76.6 | 76.8 | 76.6 | 76.8 |
| TGP Mujeres Colombia (%) | % | 44.9 | 48.4 | 51.4 | 52.1 | 52.3 | 52.7 |
| TO Total Colombia (%) | % | 44.5 | 51.6 | 56.5 | 57.7 | 57.3 | 58.6 |
| TO Hombres Colombia (%) | % | 56.2 | 65.1 | 69.7 | 71.3 | 70.1 | 71.3 |
| TO Mujeres Colombia (%) | % | 33.5 | 38.9 | 44.1 | 46.3 | 45.7 | 46.3 |
| TD Total Colombia (%) | % | 21.2 | 15.4 | 11.1 | 10.2 | 10.4 | 8.9 |
| TD Hombres Colombia (%) | % | 18.3 | 12.5 | 9 | 7 | 8.2 | 7 |
| TD Mujeres Colombia (%) | % | 25.4 | 19.6 | 14.2 | 11.2 | 12.7 | 11.2 |
| Informalidad Total Colombia (%) | % | 56.8 | 58.4 | 57.8 | 55.8 | 55.8 | 58.2 |
| Informalidad Hombres Colombia (%) | % | 59.5 | 61.8 | 58.3 | 58.1 | 57.6 | 57.7 |
| Informalidad Mujeres Colombia (%) | % | 56.5 | 57.9 | 52.8 | 53.9 | 53.4 | 52.5 |

### 9. Situación de Pobreza – Condiciones de vida
| Variable | Unidad | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|---:|
| Pobreza Monetaria Norte de Santander (%) | % | 51.9 | 49.1 | 44.8 | 38.8 | 35.3 | 33.7 |
| Pobreza Monetaria Colombia (%) | % | 42.5 | 39.7 | 36.6 | 34.6 | 31.8 | 28 |
| Pobreza Extrema Norte de Santander (%) | % | 19.4 | 17.9 | 14.7 | 10.4 | 8.8 | 7.9 |
| Pobreza Extrema Colombia (%) | % | 15.1 | 13.7 | 13.8 | 12.6 | 11.7 | 9.6 |
| Pobreza Multidimensional Norte de Santander (%) | % | 23.6 | 21.4 | 18.5 | 18.4 | 15.6 | 13.3 |
| Pobreza Multidimensional Colombia (%) | % | 18.1 | 16 | 12.9 | 12.1 | 11.5 | 9.9 |

### 10. Índice de Precios al Consumidor (IPC) – Ingresos
| Variable | Unidad | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|---:|
| IPC Norte de Santander - Cúcuta A.M. (%) | % | 3.1 | 4.15 | 13.6 | 13.5 | 7.52 | 4.6 |
| IPC Colombia (%) | % | 2.19 | 3.63 | 9.67 | 12.13 | 7.18 | 4.82 |

### 11. Índice Departamental de Competitividad – Ecosistema Empresarial Norte de Santander
| Variable | Unidad | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|---:|
| Índice General IDC | Puntos (0-10) | 4.76 | 4.74 | 4.8 | 4.82 | 5.07 | 5.28 |
| Puesto Nacional (de 33) | Puesto | 14 | 16 | 14 | 14 | 14 | 14 |
| Pilar Infraestructura | Puntos (0-10) | 4.58 | 4.71 | 4.92 | 5.11 | 5.21 | 5.32 |
| Pilar Salud | Puntos (0-10) | 5.64 | 5.82 | 6.05 | 6.21 | 6.35 | 6.48 |
| Pilar Mercado Laboral | Puntos (0-10) | 5.21 | 4.78 | 4.85 | 4.92 | 4.96 | 5 |
| Pilar Educación Básica y Media | Puntos (0-10) | 6.75 | 6.92 | 7.15 | 7.32 | 7.41 | 7.49 |
| Pilar Sostenibilidad Ambiental | Puntos (0-10) | 4.35 | 4.12 | 3.89 | 3.76 | 3.68 | 3.59 |
| Pilar Sistema Financiero | Puntos (0-10) | 3.52 | 3.68 | 3.85 | 3.98 | 4.08 | 4.15 |
| Pilar Tamaño del Mercado | Puntos (0-10) | 5.48 | 5.32 | 5.55 | 5.64 | 5.71 | 5.77 |
| Pilar Sofisticación y Diversificación | Puntos (0-10) | 7.35 | 7.62 | 7.95 | 8.18 | 8.32 | 8.43 |
| Pilar Instituciones | Puntos (0-10) | 5.02 | 5.15 | 5.22 | 5.38 | 5.45 | 5.53 |

### 12. Escala de Experiencia de Seguridad Alimentaria – FIES
| Variable | Unidad | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|
| Inseguridad Moderada o Grave - Norte de Santander (%) | % | 25.8 | 23.9 | 24.8 | 21.5 |
| Inseguridad Moderada o Grave - Colombia (%) | % | 28.1 | 26.1 | 25.5 | 21.1 |
| Inseguridad Grave - Colombia (%) | % | 5.1 | 4.8 | 5 | 3.4 |
| Inseguridad Grave - Norte de Santander (%) | % | - | 3.6 | 5.6 | 2.6 |
