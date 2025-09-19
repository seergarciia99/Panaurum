<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Authentication Defaults
    |--------------------------------------------------------------------------
    |
    | Esta opción define el guard y el broker de restablecimiento de contraseña
    | predeterminados para tu aplicación. Puedes cambiar estos valores según
    | sea necesario, pero son un buen punto de partida en la mayoría de casos.
    |
    */

    'defaults' => [
        'guard' => env('AUTH_GUARD', 'web'),
        'passwords' => env('AUTH_PASSWORD_BROKER', 'users'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Authentication Guards
    |--------------------------------------------------------------------------
    |
    | Aquí puedes definir todos los guards de autenticación para tu aplicación.
    | Una configuración predeterminada ha sido definida para ti utilizando
    | almacenamiento en sesión junto con el proveedor de usuarios Eloquent.
    |
    | Soportados: "session"
    |
    */

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'users',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | User Providers
    |--------------------------------------------------------------------------
    |
    | Todos los guards de autenticación tienen un proveedor de usuarios, que
    | define cómo se recuperan los usuarios de tu base de datos o cualquier
    | otro sistema de almacenamiento utilizado por tu aplicación.
    |
    | Si tienes múltiples tablas o modelos de usuarios, puedes configurar
    | múltiples proveedores que representen cada uno de ellos.
    |
    | Soportados: "database", "eloquent"
    |
    */

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model' => App\Models\Usuario::class, // Cambio a Usuario en lugar de User
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Reset de Contraseña
    |--------------------------------------------------------------------------
    |
    | Estas opciones configuran el comportamiento del sistema de recuperación
    | de contraseñas de Laravel, incluyendo la tabla donde se almacenan los
    | tokens y el proveedor de usuarios para restablecer contraseñas.
    |
    | La opción "expire" define cuántos minutos es válido el token antes de
    | expirar. La opción "throttle" establece cuántos segundos debe esperar
    | un usuario antes de solicitar otro token.
    |
    */

    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table' => env('AUTH_PASSWORD_RESET_TOKEN_TABLE', 'password_reset_tokens'),
            'expire' => 60,
            'throttle' => 60,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Timeout de Confirmación de Contraseña
    |--------------------------------------------------------------------------
    |
    | Aquí puedes definir la cantidad de segundos antes de que caduque la
    | ventana de confirmación de contraseña y se le pida al usuario que vuelva
    | a introducir su contraseña en la pantalla de confirmación.
    |
    */

    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800),

];
