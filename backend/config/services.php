<?php

return [

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'inbound_mail' => [
        'host' => env('MAIL_INBOUND_HOST'),
        'port' => (int) env('MAIL_INBOUND_PORT', 995),
        'username' => env('MAIL_INBOUND_USERNAME'),
        'password' => env('MAIL_INBOUND_PASSWORD'),
        'validate_cert' => filter_var(env('MAIL_INBOUND_VALIDATE_CERT', true), FILTER_VALIDATE_BOOL),
    ],

];