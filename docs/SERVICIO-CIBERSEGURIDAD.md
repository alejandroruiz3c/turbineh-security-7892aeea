# Proyecto Security yesAI — Servicio de ciberseguridad gestionado (Artex + HEART)

> Estado: **diseño** · Fecha: 2026-12-27 · Dominio: `security.yesai.pro` · Hub: `leadmagnets.yesai.pro`
> Doc de diseño vivo (editable/comentable): https://claude.ai/artifact/DTrcD7NS9jfg8U72u7R3px
>
> **No se guardan secretos en este repositorio ni en Drive.** Las claves viven por su **nombre** en Supabase secrets / Vercel env. Ver §9.

---

## 1. Qué es

Convierte `security.yesai.pro` de un lead magnet (hoy: diagnóstico pasivo + informe PDF gratis) en un
**servicio gestionado de ciberseguridad**:

- Un **agente ciber** audita los sistemas del usuario **aplicando Artex**.
- Traduce los hallazgos a un **dashboard con KPIs entendibles por no técnicos**.
- Genera un **plan de acción** y, al activarlo, **HEART ejecuta la corrección**.
- Para sistemas de terceros de los que el usuario depende: además **contingencia**, **reporte legal** al
  responsable y **vía de reclamación/contraprestaciones**.

**Gancho comercial:** el usuario entra **metiendo tarjeta sin pagar** (igual que HEART), con las **primeras
24 h gratis**; después corre el modelo de **10 €/hora** de siempre.

**El agente ciber gestiona todo el flujo de punta a punta:** conexión con Artex, ejecución, reportes,
actualización continua del panel y su propia alta en el router de yesif (recibe **solo** consultas de
contexto ciber).

---

## 2. Arquitectura (Artex + HEART + agente ciber)

**Artex** (artex.lol, NORTHARC AI LABS) es una consola de pentesting autónomo multiagente, **AGPL-3.0**,
autohospedable (Go + Next.js + PostgreSQL). **HEART no lo sustituye: lo orquesta por MCP.** Artex hace el
trabajo técnico; el agente ciber conecta, traduce a negocio y mantiene el panel.

| Componente de Artex | Qué hace | Cómo lo usamos |
| --- | --- | --- |
| Planner | Mantiene el objetivo y decide el siguiente paso | El cerebro de cada auditoría |
| Workers | Ejecutan pruebas concretas y reportan al estado | La ejecución técnica real |
| Asset graph | Organiza empresas, hosts, servicios, alcance | Inventario del sistema auditado |
| Exploration graph | Guarda objetivos, hechos, hallazgos y su camino | La trazabilidad del informe |
| Traffic recorder | Captura la actividad de red como evidencia | La prueba que respalda cada hallazgo |
| Approval layer | Interrumpe acciones sensibles y guarda la decisión | El "Nada sale sin tu Aprobar" de HEART |
| MCP + Skills | Integraciones externas y metodología repetible | Cómo HEART habla con Artex |

**Integración:** Artex expone API REST y se envuelve en MCP; HEART ya consume MCP y ya tiene capa de
aprobación propia. El agente ciber crea tareas en Artex, controla su ejecución y consume hallazgos, tráfico y
grafos. Hay servidores MCP de comunidad que ya envuelven Artex, útiles como referencia.

**Licencia (decisión abierta):** Artex es AGPL-3.0. Si lo autohospedamos y lo modificamos tras una red, la
AGPL obliga a publicar esos cambios. Elegir: **consola hospedada de Artex** vs **autohospedaje**.

---

## 3. Flujo extremo a extremo

```
LANDING security.yesai.pro (riesgo + calculadora + KPIs)
   │
   ▼  "Audita gratis 24 h" → mete TARJETA (sin cargo, como HEART)
   ▼
ALTA estándar de HEART (ADR-0045) con contador de 24 h, no 7 días
   │  → se le da su PANEL + WhatsApp (los de siempre) con LOGIN
   ▼
AGENTE CIBER ejecuta la auditoría aplicando Artex (a demanda del usuario)
   ├─ Caso A — sistema PROPIO: Artex audita a fondo (con aprobación)
   │                 → dashboard + KPIs → plan → "Activar" → HEART corrige
   └─ Caso B — sistema de un TERCERO del que es cliente:
                     → auditoría completa de lo que el usuario controla
                     → contingencia + reporte legal + vía de reclamación
   ▼
ENTREGABLE CLARO por cada uso (informe / dashboard / plan / acción ejecutada)
   ▼
PANEL siempre actualizado (hallazgos, estado, informes, acciones)
   ▼
ROUTER compartido de yesif, por contexto del mensaje:
   ├─ ciber  → AGENTE CIBER
   └─ resto  → su bot HEART → router actual → demos / departamentos
```

La facturación es la de 10 €/hora de siempre; lo único que cambia es que el paquete ciber **regala las
primeras 24 h** en vez de los 7 días actuales.

---

## 4. Modelo de autorización y alcance

La auditoría es **completa siempre**, pero "completa" se define por *qué* se audita, no por saltarse permisos.
La línea legal separa lo que el usuario controla (sin límite) de la infraestructura propia del tercero (solo
con autorización).

**Caso A — sistema propio (o con autorización escrita).** Artex audita activamente, con capa de aprobación.
Dashboard + KPIs. Plan → "Activar" → HEART corrige.

**Caso B — sistema de un tercero del que el usuario es cliente.**

- **A fondo, sin límite, todo lo que el usuario controla** en ese tercero: configuración, tenant,
  credenciales, integración, superficie expuesta, endurecimiento de su cuenta y sus datos.
- **La infraestructura propia del tercero:** solo dentro del alcance que ese proveedor autorice (bug bounty /
  permiso escrito). El agente lo comprueba; si hay alcance, entra; si no, se queda en evaluación externa.
- **Siempre:** plan de contingencia accionable, reporte responsable al tercero con base legal (RGPD art. 32 y
  33, deber de diligencia) y vía de reclamación/contraprestaciones si hay perjuicio.

> ⚠️ **Decisión abierta (Alex, 27-dic):** Alex sostiene que "el usuario es cliente de esa herramienta, luego
> da acceso siempre". Matiz legal a validar: ser cliente de un SaaS **no** autoriza por sí mismo el pentesting
> activo de su infraestructura — lo prohíben los términos de casi todo SaaS sin permiso escrito y el acceso
> intrusivo puede ser delito aunque tengas cuenta. Por eso el diseño audita a fondo TODO lo del lado del
> usuario y solo entra en la infraestructura del tercero con alcance autorizado.

---

## 5. Experiencia del usuario (requisitos)

- **Login para reconocerle:** acceso identificado (el del panel HEART) para que, al volver, se le reconozca y
  conserve su historial y sus auditorías.
- **Artex a demanda, con el agente:** puede lanzar auditorías cuando quiera y a su gusto, desde el panel o
  WhatsApp.
- **Entregables claros por cada uso:** cada auditoría o acción produce un entregable concreto (informe,
  dashboard, plan o acción ejecutada), nunca solo conversación.
- **Panel + WhatsApp como todos:** sin canal aparte; se reutiliza el provisioning de HEART.

---

## 6. Cambios en el flujo de negocio

- **Tarjeta primero, sin pagar:** Stripe "card on file" (SetupIntent / Checkout a 0 €), sobre el
  pago-antes-del-alta de HEART (ADR-0045) pero sin cargo inmediato.
- **Contador de 24 h con la mecánica de HEART:** misma lógica que el trial de 7 días, reducida a 24 h.
- **Router compartido, por contexto:** el agente ciber se da de alta en el router de yesif para recibir
  **solo** las consultas de contexto ciber. Cada mensaje se clasifica: ciber → agente ciber; todo lo demás →
  su HEART normal → router actual → demos/departamentos.

---

## 7. Landing de conversión + calculadora

Landing de máximo impacto basada en **riesgo** (el mundo, los datos y el dinero del usuario), con KPIs claros y
una calculadora simple de valor económico.

- **Mensaje:** el riesgo es real y creciente; nuestros agentes lo reducen en lo tuyo y te aseguran
  contraprestaciones si un tercero falla — y ayudamos al tercero a que no ocurra. "Si los malos tienen trucos,
  demos alas a los buenos."
- **KPIs de riesgo** visibles (coste medio de una brecha, % de pymes atacadas, tiempo medio de detección).
  *Pendiente de rellenar con fuentes reales antes de publicar.*
- **CTA:** "Audita gratis 24 h · mete tarjeta, sin pagar".
- **Calculadora** de valor añadido económico. Fórmula de partida:

```
Valor = (P_brecha × Coste_brecha × Reducción_riesgo) − Coste_servicio
```

El usuario introduce sector/tamaño (preajusta P y coste) y número de sistemas; la salida son los € ahorrados
esperados al año. `Coste_servicio` = horas × 10 € (con las primeras 24 h a 0).

---

## 8. Backlog por repositorio

| Repo | Cambio | Tipo |
| --- | --- | --- |
| `security` (turbineh-security-7892aeea) | Nueva landing de riesgo + calculadora; gate tarjeta-sin-cargo + contador 24 h | Frontend + Stripe |
| `leadmagnets` (yesai-leadmagnets) | Reescribir la tarjeta #03 a "auditoría + corrección gestionada" | Copy (JSON) |
| `HEART` (yesif) | Flag paquete ciber (24 h); alta del agente ciber en el router; clasificación por contexto | Backend |
| Agente ciber (nuevo) | Orquesta Artex por MCP; traduce a dashboard/KPIs; genera y ejecuta el plan; mantiene el panel | Servicio nuevo |

---

## 9. Inventario de secretos (nombre + ubicación, SIN valores)

**Regla:** nunca el valor en repo ni en Drive. Cada clave se define por su **nombre** y se guarda en el gestor
correspondiente. Las claves ya existentes en el repo security (fuente: `README.md`) son:

| Nombre | Dónde vive | Para qué |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secrets | Acceso administrativo backend |
| `AI_API_KEY` | Supabase secrets | Generación del informe con IA |
| `RESEND_API_KEY` | Supabase secrets | Envío de emails |
| `STRIPE_SECRET_KEY` | Supabase secrets | Pagos |
| `STRIPE_WEBHOOK_SECRET` | Supabase secrets | Verificación del webhook de Stripe |
| `CRON_SECRET` | Supabase secrets | Protección de crons |
| `IP_HASH_SALT` | Supabase secrets | Hash de IP para analítica |

**Nuevas para el agente ciber (por definir, mismos principios):** credenciales de Artex (p. ej.
`ARTEX_API_URL`, `ARTEX_API_KEY`), credenciales del router de yesif y del canal de WhatsApp — todas por
nombre, en el gestor de secretos, nunca en el código.

> ⚠️ **Rotación:** cualquier clave que se haya compartido en texto plano (chat, email) debe **regenerarse** en
> su panel de origen. No se listan valores aquí por diseño.

---

## 10. Decisiones, riesgos y próximos pasos

**Decisiones (27-dic-2026):**

- Caso B se audita "completo" con el matiz de autorización de §4 (pendiente de validar por Alex).
- Contador de 24 h con la mecánica de HEART.
- Documento de diseño primero (este + el artifact vivo).
- El agente ciber gestiona todo el flujo y su alta en el router (solo contexto ciber).
- Panel + WhatsApp como todos; router compartido; login para reconocer al usuario; entregables por cada uso.

**Riesgos abiertos:**

- Autorización en Caso B (legal): validar el alcance real sobre terceros.
- Licencia AGPL-3.0 de Artex: elegir consola hospedada vs autohospedaje.
- KPIs y fuentes de la landing: pendientes de datos reales.
- Gestión de secretos: rotar las claves compartidas en claro; documentar solo por nombre.

**Próximos pasos:**

1. Validar Caso B y el gate de 24 h.
2. Decidir hospedaje de Artex.
3. Empezar por la landing o por el agente, según prioridad.
