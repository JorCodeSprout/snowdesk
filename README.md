# SnowDesk

SnowDesk es una aplicación creada con la finalidad de hacer más sencilla la gestión de reservas de una empresa pequeña pero con varias tiendas.

La idea nació en base a un alquiler de esquís con mucha afluencia de gente en temporada alta y se vió con problemas para saber si una reserva había asistido anteriormente en otra de las tiendas, o si había solicitado la devolución del dinero por no poder ir. Gracias a esta aplicación podrá haber una conexión entre la persona que tramita las devoluciones y el personal que se encuentra en el mostrador sin necesidad de realizar ninguna llamada.

A continuación se mostrará un breve resumen de cada fase realizada en la creación de esta aplicación y finalmente se mostrará un tutorial paso a paso de cómo funciona.

## Fases del proyecto

### [Análisis y planificación](#fase-1)
- [Documento de arquitectura](#fase-1-1)
- [Diagrama Entidad-Relación y estructura de tablas](#fase-1-2)
- [Máquina de estados y transiciones permitidas](#fase-1-3)
- [Matriz de permisos y seguridad](#fase-1-4)
- [Estructura de carpetas del proyecto](#fase-1-5)
- [Notas sobre limitaciones y reglas específicas](#fase-1-6)
### [Configuración de entorno](#fase-2)
- [Configuración de los contenedores separados para PostgreSQL, Backend, Frontend y el Proxy Inverso](#fase-2-1)
- [Configuración de Nginx](#fase-2-2)
- [Configuración PHP](#fase-2-3)
- [Dockerfiles](#fase-2-4)
- [Variables de entorno](#fase-2-5)
### [Autenticación, gestión de usuarios, roles y Políticas de seguridad](#fase-3)
- [Propósito y alcance de la fase](#fase-3-1)
- [Modelo de roles y cuentas de usuario](#fase-3-2)
- [Esquema de base de datos para identidad y auditoría](#fase-3-3)
- [Arquitectura del backend](#fase-3-4)
### [Sistema de reservas y desglose individual](#fase-4)
- [Estados de reserva](#fase-4-1)
- [Migraciones de la base de datos](#fase-4-2)
- [Modelos Eloquent](#fase-4-3)
- [Validación, resource y controlador de reservas](#fase-4-4)
- [Rutas API y tipos frontend de reservas](#fase-4-5)
### [Tablero operativo de 7 apartados y acciones rápidas](#fase-5)
### [Tarifario oficial, motor de cálculo de devoluciones, resumen, comprobantes e implementando la validación por contraseña](#fase-6)
### [Módulo de simulación integrado con aislamiento de datos para no modificar datos reales](#fase-7)
### [Panel de progreso de temporada, alertas del admin y exportación CSV/Excel](#fase-8)
### [Batería completa de test incluyendo pruebas de la excepción por contraseña de admin](#fase-9)
### [Documentación final y guía de despliegue en producción](#fase-10)

---
<div id="fase-1" style="margin-top: -50px; padding-bottom: 50px;"></div>

### Fase 1 - Análisis y planificación
<div id="fase-1-1" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 1. Documento de arquitectura
La aplicación **SnowDesk** se construirá bajo una arquitectura desacoplada (API REST + SPA), modular, orientada a dominios y preparada para entornos de producción de alta disponibilidad bajo contenedores Docker.

- **Frontend**:
  - **Framework / Librería:** React + TypeScript
  - **Empaquetador:** Vite para un rendimiento de compilación y HMR ultrarrápido.
  - **Estilos:** Tailwind CSS siguiendo estrictamente la guía de diseño visual.
  - **Gestión de estado y peticiones:** Axios con intercepiones para autenticación Bearer (Sanctum) y getsión centralizada de errores; React Context para la sesión del usuario y preferencias de UI.
- **Backend**
  - **Framework:** Laravel estructurado como API REST pura.
  - **Autenticación:** Laravel Sanctum (SPA/TOKEN authentication seguro).
  - **Autorización:** Laravel Policies y Form Request Validators centralizados.
  - **Lógica de negocio:** Patrón *Service Actions* para aislar cálculos económicos, transiciones de estado y operaciones de caja/reembolsos, evitando controladores obesos.
- **Base de datos**
  - Uso de tipos nativos y restricciones estricas (`CHECK`, `UNIQUE`, foreign keys con borrado/actualización controlada)
  - **Importes económicos almacenados siempre en céntimos enteros** para evitar imprecisiones de punto flotante.
- **Infraestructura**
  - Contenedores Docker separados para Nginx/Frontend, PHP-FPM (Backend), PostgreSQL y un servicio opcional para Vite en desarrollo o build estático en producción.
  - Volúmenes persistentes para datos de PostgreSQL y logs de Laravel.
<div id="fase-1-2" style="margin-top: -50px; padding-bottom: 50px;"></div>
  
#### 2. Diagrama Entidad-Realción y estructura de tablas
| Nombre tabla | PK | FK | Otros datos | Índices | 
| :--- | :--- | :--- | :--- | :--- |
| **`users`** | `id` (UUID o BigInt) |  | `name` (VARCHAR 255) <br>`email` (VARCHAR 255, UNIQUE, NULLABLE para empleados, OBLIGATORIO para admin)<br> `employee_code` (VARCHAR 10, UNIQUE, NULLABLE para admin, **REGEX(^S\d{2,4}$)**)<br>`password` (VARCHAR 255, Hashed)<br>`role` (ENUM: admin, employee)<br>`timestamps` | `employee_code`<br> `email`<br> `role` |
| **`orders`** | `id` (BigInt) | `approved_by_user_id` (FK a `users.id`, NULLABLE) | `order_number` (VARCHAR 50, UNIQUE)<br>`client_name` (VARCHAR 255)<br>`start_date` (DATE)<br>`end_date` (DATE)<br>`status` (ENUM: pending, delivered, partial_use, postponed, no_show, cancellation_request, refunded)<br>`created_at_real` (TIMESTAMP - **protegido en backend**, INMUTABLE PARA EMPLEADOS)<br>`total_paid_cents` (INTEGER)<br>`total_consumed_cents` (INTEGER, NULLABLE/CALCULADO)<br>`total_refunded_cents` (INTEGER, NULLABLE/CALCULADO)<br>`cancellation_requested_at` (TIMESTAMP, NULLABLE)<br>`cancellation_reason` (TEXT, NULLABLE)<br>`is_simulation` (BOOLEAN, DEFAULT FALSE)<br>`timestamps` |  |
| **`order_persons`** | `id` (BigInt) | `order_id` (FK a `orders.id`, CASCADE delete) | `person_identifier` (VARCHAR 10 -- Ej: **P1, P2**)<br>`equipment_type` (VARCHAR 100, Ej: **Media - E. Completo, Alta - Ski + Bastón**)<br>`gamma` (VARCHAR 50)<br>`days_reserved` (INTEGER)<br>`days_used` (INTEGER, DEFAULT 0)<br>`days_postponed` (INTEGER, DEFAULT 0)<br>`has_helmet` (BOOLEAN, DEFAULT false)<br>`individual_notes` (TEXT, NULLABLE)<br>`timestamps` | |
| **`pricing_matrix`** | `id` | | `category_key` (VARCHAR 100 -- Ej: **media_equipo_completo, alta_ski_baston**)<br>`days` (INTEGER -- de 1 a 7)<br>`price_cents` (INTEGER) | Unique Index:<br>`category_key`<br>`days` |
| **`state_transitions`** | `id` | `order_id` (FK a `orders.id`)<br>`user_id` (FK a `users.id`) | `from_status` (VARCHAR 50)<br>`to_status` (VARCHAR 50)<br>`reason` (TEXT, NULLABLE)<br>`observations` (TEXT, NULLABLE)<br>`is_admin_override` (BOOLEAN, DEFAULT false)<br>`created_at` | |
| **`refund_records`** | `id` | `order_id` (FK a `orders.id`, UNIQUE)<br>`approved_by_user_id` (FK a `users.id`) | `frozen_breakdown_json` (JSON -- almacena la foto fija de líneas, importes pagados, consumidos y devueltos)<br>`total_refunded_cents` (INTEGER)<br>`refund_method` (VARCHAR 50)<br>`created_at` |  |
<div id="fase-1-3" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 3. Máquina de estados y transiciones permitidas
Para evitar estados inconsistentes y transiciones arbitrarias, el sistema implementará una máquina de estados estricta en el backend (`OrderStateMachine):

```text
[PENDIENTES] ───(Entrega 100%)───> [ENTREGADOS]
     │                                  │ 
     ├─(Uso parcial)──────────────────> [USO PARCIAL]
     ├─(Aplazamiento antes)───────────> [APLAZAMIENTOS]
     ├─(No aparece)───────────────────> [NO ENTREGADOS (NO-SHOW)]
     └─(Solicitud cancelación)────────> [SOLICITUD CANCELACIÓN]

[USO PARCIAL] ─────────(Devolución por admin)──> [DINERO DEVUELTO 🔒]
[APLAZAMIENTOS] ───────(Cancelación final / Devolución) ──> [DINERO DEVUELTO 🔒]
[NO-SHOW] ─────────────(Reactivación si aparece / Cancelación) ──> [ENTREGADOS / DINERO DEVUELTO]
[SOLICITUD CANC.] ─────(Aprobación por admin tras Fecha Fin + 2 días) ──> [DINERO DEVUELTO 🔒]
```
- **Regla para Dinero Devuelto:** 
  - **Empleados:** Acceso estrictamente de lectura (`Sólo lectura · Reembolsado`). Bloqueo total en backend y frontend.
  - **Admin:** Excepción de seguridad controlada. Únicamente el usuario admin podrá editarlo, restaurarlo, modificar días, precios o cambiar su estado **ingresando obligatoriamente su contraseña actual** para confirmar la operación. Cada usuario de esta excepción quedará registrado obligatoriamente en la tabla de auditoría con la bandera `is_admin_override = true`.
<div id="fase-1-4" style="margin-top: -50px; padding-bottom: 50px;"></div>
 
#### 4. Matriz de permisos y seguridad
| Funcionalidad | ADMIN | EMPLEADO |
| :--- | :--- | :--- |
| Consultar todos los pedidos | ✅Sí | ✅Sí |
| Crear / Gestionar empleados | ✅Sí | ❌No |
| Ver fecha y hora exacta de creación | ✅Sí | ❌No |
| Entregar pedidos / Ajustar días | ✅Sí | ✅Sí |
| Registrar aplazamientos y No-Show | ✅Sí | ✅Sí |
| Solicitar cancelaciones | ✅Sí | ✅Sí |
| Aprobar cancelaciones y reembolsos | ✅Sí | ❌No |
| Convertir Uso Parcial / Cancelación a dinero devuelto | ✅Sí | ❌No |
| Consultar resumen económico global | ✅Sí | ❌No |
| Acceso a sección Dinero Devuelto | ✅Sí | 👀Sólo lectura |
| Editar / Modificar pedidos en dinero devuelto | ✅Sí (Requiere contraseña) | ❌Bloqueado |
| Cambiar nombre y contraseña | ✅Sí | ✅Sí |
| Recuperación de contraseña / códigos | ✅Vía email seguro | ❌No permitido |
│ Activar / Gestionar modo simulación |  ✅Sí | ✅Sí (Aislado en producción) |
<div id="fase-1-5" style="margin-top: -50px; padding-bottom: 50px;"></div>
 
#### 5. Estructura de carpetas del proyecto
```text
snowdesk/
│
├─ frontend/
│  ├─ src/
│  │  ├─ components/        # Componentes atómicos y reutilizables (Botones, Modales, Tarjetas)
│  │  ├─ pages/             # Vistas principales (Tablero, Detalle de pedido, Panel admin, Simulador)
│  │  ├─ layouts/           # Layouts de mostrador y panel de control
│  │  ├─ hooks/             # Custom hooks (useAuth, useOrders, useTimer)
│  │  ├─ services/          # Clientes API (Axios y soporte de cabecera de simulación)
│  │  ├─ context/           # AuthContext, UIContext, SimulationContext
│  │  ├─ types/             # Tipado TypeScript estricto
│  │  ├─ utils/             # Formateadores de moneda (céntimos a euros), fechas
│  │  └─ styles/            # Tailwind y estilos de impresión (@media print)
│  ├─ public/
│  ├─ Dockerfile
│  └─ package.json
│
├─ backend/
│  ├─ app/
│  │  ├─ Models/            # Eloquent Models (User, Order, OrderPerson, PricingMatrix, etc.)
│  │  ├─ Http/
│  │  │  ├─ Controllers/    # Controladores REST modulares
│  │  │  ├─ Middleware/     # CheckRole, VerifyAdminPasswordForOverride, SimulationMiddleware
│  │  │  ├─ Request/        # Form Requests con validación estricta
│  │  │  └─ Resources/      # API Resources (ocultar campos sensibles a empleados)
│  │  ├─ Services/          # RefundCalculatorService, StateMachineService
│  │  ├─ Policies/          # OrderPolicy, UserPolicy
│  │  ├─ Enums/             # OrderStatusEnum, UserRoleEnum
│  │  └─ Actions/           # Clases de acción única para transacciones complejas y overrides
│  ├─ routes/               # api.php protegido con Sanctum y restricciones
│  ├─ tests/                # Unit, Feature y End-toEnd (Pest/PHPUnit)
│  ├─ Dockerfile
│  └─ composer.json
│
├─ docker/
│  ├─ nginx/
│  │  └─ default.conf
│  └─ php/
│     └─ local.ini
├─ docker-compose.yml
├─ .env.example
├─ .gitignore
└─ README.md
```
<div id="fase-1-6" style="margin-top: -50px; padding-bottom: 50px;"></div>
 
#### 6. Notas sobre limitaciones y reglas específicas
1. **Regla "Fecha fin + 2 días":** Las solicitudes de cancelación permanecerán ocultas para la aprobación del admin hasta que la fecha actual supere en 2 días naturales la fecha fin del pedido.
2. **Cálculos económicos:** Se realizarán estrictamente por persona y concepto utilizando los acumulados de la tabla oficial (evitando multiplicar linealmente un día por el número de días o duplicar importes cuando se contrata "Equipo completo").
<div id="fase-2" style="margin-top: -50px; padding-bottom: 50px;"></div>

### Fase 2 - Configuración del entorno
<div id="fase-2-1" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 1. Configuración de los contenedores separados para PostgreSQL, Backend, Frontend y el Proxy Inverso
```yml
version: '3.8' 

services:
  postgres:
    image: postgres:16-alpine
    container_name: snowdesk_postgres
    restart: always
    environment:
      POSTGRES_DB: ${DB_DATABASE:-snowdesk_management}
      POSTGRES_USER: ${DB_USERNAME:-snowdesk_user}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-snowdesk_password}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - snowdesk_network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: snowdesk_backend
    restart: always
    working_dir: /var/www/html
    volumes:
      - ./backend:/var/www/html
      - ./docker/php/local.ini:/usr/local/etc/php/conf.d/local.ini
    environment:
      - DB_CONNECTION=pgsql
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_DATABASE=${DB_DATABASE:-snowdesk_management}
      - DB_USERNAME=${DB_USERNAME:-snowdesk_user}
      - DB_PASSWORD=${DB_PASSWORD:-snowdesk_password}
    depends_on:
      - postgres
    networks:
      - snowdesk_network
  
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: snowdesk_frontend
    restart: always
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports: 
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:8000
    networks:
      - snowdesk_network
    
  nginx:
    image: nginx:alpine
    container_name: snowdesk_nginx
    restart: always
    ports: 
      - "8000:80"
    volumes:
      - ./backend:/var/www/html
      - ./docker/nginx/default.conf:/etc/nginx/conf.d/default.conf
    depends_on:
      - backend
    networks:
      - snowdesk_network

volumes:
  pgdata:

networks:
  snowdesk_network:
    driver: bridge
```
<div id="fase-2-2" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 2. Configuración de Nginx
```nginx
server {
  	listen 80;
  	index index.php index.php;
	root /var/www/html/public;

	add_header X-Frame-Options "SAMEORIGIN";
	add_header X-XSS-Protection "1; mode=block";
	add_header X-Content-Type-Options "nosniff";

	charset utf-8;

	location / {
		try_files $uri $uri/ /index.php?$query_string;
	}

	location = /favicon.ico { access_log off; log_not_found off; }
	location = /robots.txt { access_log off; log_not_found off; }

	error_page 404 /index.php;

	location ~ \.php$ {
		fastcgi_pass backend:9000;
		fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
		include fastcgi_params;
	}

	location ~ /\.(?!well-known).* {
		deny all;
	}
}
```
<div id="fase-2-3" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 3. Configuración PHP
Hay que modificar el archivo `local.ini` y poner lo siguiente:
```text
post_max_size = 40M
upload_max_filesize = 40M
memory_limit = 512M
max_execution_time = 600
```
<div id="fase-2-4" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 4. Dockerfiles
1. Dockerfile para el backend
```Dockerfile
FROM php:8.3-fpm

# Instalar las dependencias del sistema y extensiones de PostgreSQL
RUN apt-get update && apt-get install -y \
	git \
	curl \
	libpng-dev \
	libonig-dev \
	libxml2-dev \
	libpq-dev \
	zip \
	unzip 

RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# Instalar extensiones PHP requeridas por Laravel y PostgreSQL
RUN docker-php-ext-install pdo pdo_pgsql pgsql mbstring exif pcntl bcmath gd
```
2. Dockerfile para el frontend
```Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY ..

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]
```
<div id="fase-2-5" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 5. Variables de entorno
1. Comenzaremos creando el archivo `.env.example` en el directorio raís y añadiremos las siguientes variables de entorno:

```env
APP_NAME="SnowDesk"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=postgres
DB_PORT=5432
DB_DATABASE=snowdesk_management
DB_USERNAME=snowdesk_user
DB_PASSWORD=secret_secure_password
```
2. Comandos para arrancar la infraestructura

Para levantar todo el entorno por primera vez, ejecutamos en la raíz del proyecto:

```code
cp .env.example .env
docker-compose up -d --build
```
<div id="fase-3" style="margin-top: -50px; padding-bottom: 50px;"></div>

### Fase 3 - Autenticación, gestión de usuarios, roles y Políticas de seguridad
<div id="fase-3-1" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 1. Propósito y alcance de la fase
Esta fase establece el sistema de identidad, control de acceso y trazabilidad de la aplicación. Su objetivo es garantizar que el acceso a la aplicación esté restringido a usuarios autorizados, sin registro público, aplicando una separación estricta de responsabilidades entre los roles.

Todos los controles de autorización, validación de datos, limitación de intentos y registro de auditoría se aplican en el **backend**, complementados con controles de interfaz y verificación reforzada de contraseña para operaciones sensibles sobre pedidos ya reembolsados.
<div id="fase-3-2" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 2. Modelo de roles y cuentas de usuario
1. **Roles del sistema**
   1. `admin`
      1. Rol único de administración con acceso completo a la gestión operativa, económica, de usuarios, de estadísticas y de reembolsos.
      2. Su nombre será visible en la aplicación
      3. Única entidad autorizada para crear cuentas de empleados, consultar información económica, aprobar cancelaciones/reembolsos, pasar pedidos a *Dinero Devuelto* y recuperar su contraseña mediante correo electrónico configurado.
      4. En pedidos en estado *Dinero Devuelto*, puede realizar modificaciones excepcionales únicamente tras confirmar su contraseña vigente.
   2. `employee` (**Para empleados**)
     1. Rol operativo para el trabajo diario en mostrador.
     2. Se identifica mediante un código de acceso único con formato obligatorio: `S` seguido de **2 a 4 dígitos** (expresión regular: `^S\d{2,4}$`). Por ejemplo: `S12`, `S214`, `S1234`.
     3. Puede entregar material, ajustar días utilizados por persona, registrar aplazamientos, marcar *No-Show*, solicitar cancelaciones, añadir notas y modificar su nombre y contraseña.
     4. Tiene restringido a la aprobación de reembolsos, la transición a *Dinero Devuelto*, la impresión de comprobantes de devolución y el resumen económico global. 
     5. En *Dinero Devuelto* dispone exclusivamente de acceso de lectura, sin posibilidad de editar ni de recuperar credenciales por autoservicio o por intervención administrativa.
2. **Reglas de integridad de la cuenta**
   1. Sin registro público
   2. Prohibición de recuperación de cuentas de empleados
   3. Inmutabilidad de identificadores críticos
   4. Creación segura de la cuenta inicial
<div id="fase-3-3" style="margin-top: -50px; padding-bottom: 50px;"></div>
   
#### 3. Esquema de base de datos para identidad y auditoría
1. La tabla `users` almacena las credenciales y atributos de los usuarios

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| id | bigint (PK) | Identificador autoincremental |
| name | varchar (255) | Nombre visible |
| email | varchar (255) | Único, nullable para empleados; requerido para admin |
| employee_code | varchar (255) | Único, nullable para admin; formato `^S\d{2,4}$` para empleados |
| password | varchar (255) | Hash seguro |
| role | varchar (255) | Valores controlados por `UserRole` (admin│employee), indexado |
| remember_token | varchar (100) | Token de sesión/recuerdo estándar |
| created_at/updated_at | timestamp | Marcas temporales de auditoría de registro |

2. La tabla `audit_logs` registra los eventos relevantes de seguridad y cuenta de forma cronológica.
   
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| id | bigint (PK) | Identificador del evento |
| user_id | bigint (FK, nullable) | Usuario autenticado que ejcutó la acción (null en intentos fallidos) |
| action | varchar (100) | Clave del evento |
| target_type | varchar (100) | Tipo de entidad afectada (User, Order, etc.) |
| target_id | bigint (nullable) | Identificador del registro afectado |
| metadata | jsonb (nullable) | Contexto no sensible (nunca contraseñas ni secretos) |
| ip_address | varchar (45) | Dirección IP de origen |
| created_at | timestamp | Momento exacto del evento |
<div id="fase-3-4" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 4. Arquitectura del backend
1. Definimos los roles del sistema modificando el archivo `App\Enums\UserRole`
```php
<?php
namespace App\Enums;

enum UserRole: string 
{
    case ADMIN = 'admin';
    case EMPLOYEE = 'employee';
}
```

2. Editamos el archivo que contiene la tabla `users` para soportar el rol de `admin` y `employee`, el código único `employee_code` y la auditoría de cuentas. Dicho archivo lo podremos encontrar en el directorio `backend/databaes/migrations/`.

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('employee_code', 10)->nullable()->unique()->after('email');
            $table->string('role', 20)->default('employee')->index()->after('employee_code');
            $table->boolean('is_active')->default(true)->after('role');
            $table->string('email')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['employee_code'. 'role', 'is_active']);
            $table->string('email')->nullable(false)->change();
        });
    }
};
```

3. Ahora es momento del archivo que contendrá los registros de edición. Hay que registrar acciones relevantes de usuarios, autenticación, cambios de perfil, creación de empleados y excepciones de seguridad para que haya un mayor control de acceso.

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 100)->index();
            $table->string('target_type', 100)->nullable();
            $table->unsignedBigInteger('target_id')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
```

4. Migración para crear audit_logs

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 100)->index();
            $table->string('target_type', 100)->nullable();
            $table->unsignedBigInteger('target_id')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
```

5. Modelos `User` y `AuditLog`

```php
<?php

namespace App\Models;

use App\Enums\UserRole;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'employee_code',
        'password',
        'role',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'is_active' => 'boolean',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::ADMIN;
    }

    public function isEmployee(): bool
    {
        return $this->role === UserRole::EMPLOYEE;
    }
}
```

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'action',
        'target_type',
        'target_id',
        'metadata',
        'ip_address',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'metadata' => 'array',
            'created_at' => 'datetime',
        ];
    }
}
```

6. Servicio de auditoría

```php
<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditService
{
    public function record(
        string $action,
        ?int $userId = null,
        ?string $targetType = null,
        ?int $targetId = null,
        array $metadata = [],
        ?Request $request = null
    ): AuditLog {
        $sanitized = collect($metadata)
            ->except(['password', 'current_password', 'new_password', 'password_confirmation'])
            ->all();

        return AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'metadata' => $sanitized,
            'ip_address' => $request?->ip(),
            'created_at' => now(),
        ]);
    }
}
```

7. Validación de creación de empleados

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'employee_code' => ['required', 'string', 'regex:/^S\d{2,4}$/', 'unique:users,employee_code'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
        ];
    }

    public function messages(): array
    {
        return [
            'employee_code.regex' => 'El código de empleado debe seguir el formato S + 2 a 4 dígitos (ej. S12, S214, S1234).',
            'employee_code.unique' => 'Ya existe un empleado con ese código.',
        ];
    }
}
```

8. Controladores `AuthController` y `EmployeeController`

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $loginInput = trim($credentials['login']);

        $user = User::query()
            ->where('is_active', true)
            ->where(function ($query) use ($loginInput) {
                $query->where('email', strtolower($loginInput))
                    ->orWhere('employee_code', strtoupper($loginInput));
            })
            ->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            $this->auditService->record(
                action: 'login_failed',
                userId: $user?->id,
                metadata: ['login_attempted' => $loginInput],
                request: $request
            );

            throw ValidationException::withMessages([
                'login' => ['Las credenciales introducidas no son válidas.'],
            ]);
        }

        $token = $user->createToken('snowdesk-session')->plainTextToken;

        $this->auditService->record(
            action: 'login_success',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            request: $request
        );

        return response()->json([
            'token' => $token,
            'user' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->auditService->record('logout', $user?->id, User::class, $user?->id, [], $request);
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($request->hasAny(['email', 'employee_code', 'role'])) {
            return response()->json([
                'message' => 'No está permitido modificar el correo electrónico, el código de acceso ni el rol.',
            ], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:120'],
            'current_password' => ['required_with:password', 'string'],
            'password' => ['sometimes', 'required', 'string', 'min:8', 'max:128', 'confirmed'],
        ]);

        if (isset($validated['name'])) {
            $user->name = $validated['name'];
        }

        if (isset($validated['password'])) {
            if (! Hash::check($validated['current_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['La contraseña actual no es correcta.'],
                ]);
            }
            $user->password = $validated['password'];
        }

        $user->save();

        $this->auditService->record(
            action: 'profile_updated',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            metadata: ['updated_fields' => array_keys($validated)],
            request: $request
        );

        return response()->json(['user' => $this->formatUser($user)]);
    }

    public function forgotPasswordAdminOnly(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = User::query()
            ->where('email', strtolower($validated['email']))
            ->first();

        if (! $user || ! $user->isAdmin()) {
            $this->auditService->record(
                action: 'password_recovery_rejected',
                userId: $user?->id,
                metadata: ['email' => strtolower($validated['email'])],
                request: $request
            );

            return response()->json([
                'message' => 'La recuperación de contraseña está restringida exclusivamente a la cuenta de administración (Elena) mediante su correo registrado.',
            ], 403);
        }

        Password::sendResetLink(['email' => $user->email]);

        $this->auditService->record(
            action: 'admin_password_recovery_sent',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            request: $request
        );

        return response()->json([
            'message' => 'Si el correo corresponde a la cuenta de Elena, se ha enviado el enlace de recuperación.',
        ]);
    }

    public function verifyAdminPassword(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user?->isAdmin()) {
            return response()->json(['message' => 'Acceso denegado.'], 403);
        }

        $validated = $request->validate([
            'password' => ['required', 'string'],
        ]);

        if (! Hash::check($validated['password'], $user->password)) {
            $this->auditService->record(
                action: 'admin_override_password_failed',
                userId: $user->id,
                targetType: User::class,
                targetId: $user->id,
                request: $request
            );

            throw ValidationException::withMessages([
                'password' => ['La contraseña de administración no es correcta.'],
            ]);
        }

        $this->auditService->record(
            action: 'admin_override_password_verified',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            request: $request
        );

        return response()->json(['verified' => true]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->isAdmin() ? $user->email : null,
            'employee_code' => $user->employee_code,
            'role' => $user->role->value,
        ];
    }
}
```

```php
<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\StoreEmployeeRequest;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function index(Request $request): JsonResponse
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json(['message' => 'Acceso denegado.'], 403);
        }

        $employees = User::query()
            ->where('role', UserRole::EMPLOYEE->value)
            ->orderBy('employee_code')
            ->get(['id', 'name', 'employee_code', 'is_active', 'created_at']);

        return response()->json(['employees' => $employees]);
    }

    public function store(StoreEmployeeRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $employee = User::create([
            'name' => $validated['name'],
            'employee_code' => strtoupper($validated['employee_code']),
            'email' => null,
            'password' => $validated['password'],
            'role' => UserRole::EMPLOYEE,
            'is_active' => true,
        ]);

        $this->auditService->record(
            action: 'employee_created',
            userId: $request->user()->id,
            targetType: User::class,
            targetId: $employee->id,
            metadata: ['employee_code' => $employee->employee_code],
            request: $request
        );

        return response()->json([
            'employee' => [
                'id' => $employee->id,
                'name' => $employee->name,
                'employee_code' => $employee->employee_code,
                'is_active' => $employee->is_active,
            ],
        ], 201);
    }
}
```

#### 5. Rutas API

```php
<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmployeeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPasswordAdminOnly'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', function (Request $request) {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->isAdmin() ? $user->email : null,
                'employee_code' => $user->employee_code,
                'role' => $user->role->value,
            ],
        ]);
    });

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::patch('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/auth/verify-admin-password', [AuthController::class, 'verifyAdminPassword']);

    Route::get('/employees', [EmployeeController::class, 'index']);
    Route::post('/employees', [EmployeeController::class, 'store']);
});
```
<div id="fase-4" style="margin-top: -50px; padding-bottom: 50px;"></div>

### Fase 4 - Sistema de reservas y desglose individual
<div id="fase-4-1" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 1. Estados de reserva
1. Hay que crear el archivo `app/Enums/OrderStatus.php` para representar los 7 estados operativos de las reservas.

```php
<?php

namespace App\Enums;

enum OrderStatus:string
{
    case PENDING: 'pending';
    case DELIVERED: 'delivered';
    case PARTIAL_USE: 'partial_use';
    case POSTPONED: 'postponed';
    case NO_SHOW: 'no_show';
    case CANCELLATION_REQUESTED: 'cancellation_requested';
    case REFUNDED: 'refunded';
}
```
<div id="fase-4-2" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 2. Migraciones de la base de datos
1. Ahora habrá que crear la tabla `orders` con importes en céntimos enteros, fecha/hora real de creación protegida y marca de simulación.

```php
<?php

use App\Enums\OrderStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 50)->unique();
            $table->string('client_name', 255);
            $table->date('start_date')->index();
            $table->date('end_date')->index();
            $table->string('status', 30)->default(OrderStatus::PENDING->value)->index();
            $table->timestamp('created_at_real');
            $table->integer('total_paid_cents')->default(0);
            $table->integer('total_consumed_cents')->nullable();
            $table->integer('total_refunded_cents')->nullable();
            $table->timestamp('cancellation_requested_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->text('general_notes')->nullable();
            $table->foreignId('approved_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_simulation')->default(false)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
```

2. Crear la tabla `order_persons` con identificadores (`P1`, `P2`, etc.), material, gama, días reservados/utilizados/aplazados/a devolver, extras (`has_helmet`) y observaciones individuales.

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_persons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('person_identifier', 5); // P1 .. P20
            $table->string('gamma', 50); // media, alta, infantil, snowboard
            $table->string('equipment_type', 100);
            $table->integer('days_reserved')->default(1);
            $table->integer('days_used')->default(0);
            $table->integer('days_postponed')->default(0);
            $table->integer('days_to_refund')->default(0);
            $table->boolean('has_helmet')->default(false);
            $table->text('individual_notes')->nullable();
            $table->timestamps();

            $table->unique(['order_id', 'person_identifier']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_persons');
    }
};
```

3. Registrar cada cambio de estado o modificación relevante con trazabilidad de usuario, motivo, observaciones y bander de excepción de administrador (`is_admin_override`)

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('state_transitions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('from_status', 30);
            $table->string('to_status', 30);
            $table->text('reason')->nullable();
            $table->text('observations')->nullable();
            $table->boolean('is_admin_override')->default(false);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('state_transitions');
    }
};
```
<div id="fase-4-3" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 3. Modelos Eloquent

1. `Order.php`

```php
<?php

namespace App\Models;

use App\Enums\OrderStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'client_name',
        'start_date',
        'end_date',
        'status',
        'created_at_real',
        'total_paid_cents',
        'total_consumed_cents',
        'total_refunded_cents',
        'cancellation_requested_at',
        'cancellation_reason',
        'general_notes',
        'approved_by_user_id',
        'is_simulation',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'status' => OrderStatus::class,
            'created_at_real' => 'datetime',
            'cancellation_requested_at' => 'datetime',
            'is_simulation' => 'boolean',
        ];
    }

    public function persons(): HasMany
    {
        return $this->hasMany(OrderPerson::class)->orderBy('id');
    }

    public function transitions(): HasMany
    {
        return $this->hasMany(StateTransition::class)->orderByDesc('created_at');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }

    public function isRefunded(): bool
    {
        return $this->status === OrderStatus::REFUNDED;
    }
}
```

2. `OrderPerson.php`

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderPerson extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'person_identifier',
        'gamma',
        'equipment_type',
        'days_reserved',
        'days_used',
        'days_postponed',
        'days_to_refund',
        'has_helmet',
        'individual_notes',
    ];

    protected function casts(): array
    {
        return [
            'has_helmet' => 'boolean',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
```

3. `StateTransition.php`

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StateTransition extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'user_id',
        'from_status',
        'to_status',
        'reason',
        'observations',
        'is_admin_override',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'is_admin_override' => 'boolean',
            'created_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
```
<div id="fase-4-4" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 4. Validación, resource y controlador de reservas
1. La siguiente clase valida que el grupo tenga entre 1 y 20 personas y que cada persona tenga un identificador válido `P1`...`P20` y días coherentes.

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'order_number' => ['required', 'string', 'max:50', 'unique:orders,order_number'],
            'client_name' => ['required', 'string', 'min:2', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'created_at_real' => ['nullable', 'date'],
            'total_paid_cents' => ['required', 'integer', 'min:0'],
            'general_notes' => ['nullable', 'string', 'max:2000'],
            'is_simulation' => ['nullable', 'boolean'],
            'persons' => ['required', 'array', 'min:1', 'max:20'],
            'persons.*.person_identifier' => ['required', 'string', 'regex:/^P([1-9]|1[0-9]|20)$/'],
            'persons.*.gamma' => ['required', 'string', 'in:media,alta,infantil,snowboard'],
            'persons.*.equipment_type' => ['required', 'string', 'max:100'],
            'persons.*.days_reserved' => ['required', 'integer', 'min:1', 'max:31'],
            'persons.*.days_used' => ['nullable', 'integer', 'min:0'],
            'persons.*.days_postponed' => ['nullable', 'integer', 'min:0'],
            'persons.*.days_to_refund' => ['nullable', 'integer', 'min:0'],
            'persons.*.has_helmet' => ['required', 'boolean'],
            'persons.*.individual_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
```

2. La siguiente clase se encargará de ocultar `created_at_real` a los empleados incluso si se consulta el recurso directamente desde la API, y muestra solo al administrador la insignia de fecha y hora exacta de creación. 

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $isAdmin = $user?->isAdmin() ?? false;

        $payload = [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'client_name' => $this->client_name,
            'start_date' => $this->start_date->toDateString(),
            'end_date' => $this->end_date->toDateString(),
            'status' => $this->status->value,
            'general_notes' => $this->general_notes,
            'cancellation_requested_at' => $this->cancellation_requested_at?->toIso8601String(),
            'cancellation_reason' => $this->cancellation_reason,
            'is_simulation' => $this->is_simulation,
            'is_refunded' => $this->isRefunded(),
            'persons_count' => $this->whenLoaded('persons', fn () => $this->persons->count()),
            'persons' => $this->whenLoaded('persons'),
            'transitions' => $this->whenLoaded('transitions'),
        ];

        if ($isAdmin) {
            $payload['created_at_real'] = $this->created_at_real?->toIso8601String();
            $payload['created_at_real_badge'] = $this->created_at_real
                ? 'Reserva hecha: ' . $this->created_at_real->format('d/m/Y H:i')
                : null;
            $payload['total_paid_cents'] = $this->total_paid_cents;
            $payload['total_consumed_cents'] = $this->total_consumed_cents;
            $payload['total_refunded_cents'] = $this->total_refunded_cents;
        }

        return $payload;
    }
}
```

3. El archivo `OrderController` crea reservas con trasacción y actualiza días/observaciones por persona. Si el pedido está en `refunded` (*Dinero Devuelto*), exige que el usuario sea `admin` y haya verificado su contraseña actual, registrando `is_admin_override = true` en `state_transitions` y `AuditService`

```php
<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\StateTransition;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function index(Request $request): JsonResponse
    {
        $isSimulation = filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);

        $orders = Order::query()
            ->with('persons')
            ->where('is_simulation', $isSimulation)
            ->orderBy('start_date')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 25));

        return response()->json([
            'data' => OrderResource::collection($orders),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = DB::transaction(function () use ($validated, $request) {
            $order = Order::create([
                'order_number' => strtoupper(trim($validated['order_number'])),
                'client_name' => trim($validated['client_name']),
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'status' => OrderStatus::PENDING,
                'created_at_real' => $validated['created_at_real'] ?? now(),
                'total_paid_cents' => $validated['total_paid_cents'],
                'general_notes' => $validated['general_notes'] ?? null,
                'is_simulation' => (bool) ($validated['is_simulation'] ?? false),
            ]);

            foreach ($validated['persons'] as $person) {
                $order->persons()->create([
                    'person_identifier' => strtoupper($person['person_identifier']),
                    'gamma' => $person['gamma'],
                    'equipment_type' => $person['equipment_type'],
                    'days_reserved' => $person['days_reserved'],
                    'days_used' => $person['days_used'] ?? 0,
                    'days_postponed' => $person['days_postponed'] ?? 0,
                    'days_to_refund' => $person['days_to_refund'] ?? 0,
                    'has_helmet' => $person['has_helmet'],
                    'individual_notes' => $person['individual_notes'] ?? null,
                ]);
            }

            StateTransition::create([
                'order_id' => $order->id,
                'user_id' => $request->user()->id,
                'from_status' => OrderStatus::PENDING->value,
                'to_status' => OrderStatus::PENDING->value,
                'reason' => 'Creación de reserva',
                'observations' => $order->general_notes,
                'is_admin_override' => false,
                'created_at' => now(),
            ]);

            return $order->load(['persons', 'transitions']);
        });

        $this->auditService->record(
            action: 'order_created',
            userId: $request->user()->id,
            targetType: Order::class,
            targetId: $order->id,
            metadata: [
                'order_number' => $order->order_number,
                'persons_count' => $order->persons->count(),
                'is_simulation' => $order->is_simulation,
            ],
            request: $request
        );

        return response()->json(['data' => new OrderResource($order)], 201);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['persons', 'transitions.user']);

        return response()->json(['data' => new OrderResource($order)]);
    }

    public function updatePersons(Request $request, Order $order): JsonResponse
    {
        $user = $request->user();
        $isOverride = false;

        if ($order->isRefunded()) {
            if (! $user->isAdmin()) {
                return response()->json([
                    'message' => '🔒 Solo lectura · Reembolsado. No tienes permisos para modificar este pedido.',
                ], 403);
            }

            $passwordCheck = $request->validate([
                'admin_password' => ['required', 'string'],
            ]);

            if (! Hash::check($passwordCheck['admin_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'admin_password' => ['La contraseña de Elena no es válida para desbloquear un pedido reembolsado.'],
                ]);
            }

            $isOverride = true;
        }

        $validated = $request->validate([
            'general_notes' => ['nullable', 'string', 'max:2000'],
            'persons' => ['required', 'array', 'min:1', 'max:20'],
            'persons.*.id' => ['required', 'integer', 'exists:order_persons,id'],
            'persons.*.days_used' => ['required', 'integer', 'min:0'],
            'persons.*.days_postponed' => ['required', 'integer', 'min:0'],
            'persons.*.days_to_refund' => ['required', 'integer', 'min:0'],
            'persons.*.has_helmet' => ['required', 'boolean'],
            'persons.*.individual_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($order, $validated, $user, $isOverride) {
            if (array_key_exists('general_notes', $validated)) {
                $order->general_notes = $validated['general_notes'];
                $order->save();
            }

            foreach ($validated['persons'] as $personData) {
                $person = $order->persons()->where('id', $personData['id'])->firstOrFail();

                if (($personData['days_used'] + $personData['days_postponed']) > $person->days_reserved) {
                    throw ValidationException::withMessages([
                        'persons' => ["La suma de días usados y aplazados en {$person->person_identifier} no puede superar los días reservados ({$person->days_reserved})."],
                    ]);
                }

                $person->update([
                    'days_used' => $personData['days_used'],
                    'days_postponed' => $personData['days_postponed'],
                    'days_to_refund' => $personData['days_to_refund'],
                    'has_helmet' => $personData['has_helmet'],
                    'individual_notes' => $personData['individual_notes'] ?? null,
                ]);
            }

            if ($isOverride) {
                StateTransition::create([
                    'order_id' => $order->id,
                    'user_id' => $user->id,
                    'from_status' => $order->status->value,
                    'to_status' => $order->status->value,
                    'reason' => 'Modificación excepcional en Dinero Devuelto confirmada con contraseña de Elena',
                    'observations' => $validated['general_notes'] ?? null,
                    'is_admin_override' => true,
                    'created_at' => now(),
                ]);
            }
        });

        if ($isOverride) {
            $this->auditService->record(
                action: 'admin_override_refunded_order',
                userId: $user->id,
                targetType: Order::class,
                targetId: $order->id,
                metadata: ['order_number' => $order->order_number],
                request: $request
            );
        }

        return response()->json([
            'data' => new OrderResource($order->fresh(['persons', 'transitions'])),
        ]);
    }
}
```
<div id="fase-4-5" style="margin-top: -50px; padding-bottom: 50px;"></div>

#### 5. Rutas API y tipos frontend de reservas

1. Dentro de `api.php` hay que añadir las siguientes rutas dentroo de `Route::middleware('auth:sanctum')`

```php
use App\Http\Controllers\OrderController;

Route::get('/orders', [OrderController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{order}', [OrderController::class, 'show']);
Route::patch('/orders/{order}/persons', [OrderController::class, 'updatePersons']);
```

2. Tipos en `frontend\src\types\order.ts`

```js
export type OrderStatus =
  | 'pending'
  | 'delivered'
  | 'partial_use'
  | 'postponed'
  | 'no_show'
  | 'cancellation_requested'
  | 'refunded';

export type EquipmentGamma = 'media' | 'alta' | 'infantil' | 'snowboard';

export interface OrderPerson {
  id: number;
  order_id: number;
  person_identifier: string; // P1 .. P20
  gamma: EquipmentGamma;
  equipment_type: string;
  days_reserved: number;
  days_used: number;
  days_postponed: number;
  days_to_refund: number;
  has_helmet: boolean;
  individual_notes: string | null;
}

export interface Order {
  id: number;
  order_number: string;
  client_name: string;
  start_date: string;
  end_date: string;
  status: OrderStatus;
  general_notes: string | null;
  cancellation_requested_at: string | null;
  cancellation_reason: string | null;
  is_simulation: boolean;
  is_refunded: boolean;
  persons_count?: number;
  persons?: OrderPerson[];
  // Presentes solo cuando el usuario autenticado es Elena (admin)
  created_at_real?: string | null;
  created_at_real_badge?: string | null;
  total_paid_cents?: number;
  total_consumed_cents?: number | null;
  total_refunded_cents?: number | null;
}
```

3. Para finalizar con esta fase es importante aplicar las migraciones con el siguiente comando:

```
docker exec -it snowdesk_backend php artisan migrate
```