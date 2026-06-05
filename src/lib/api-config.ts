// Безопасный доступ к серверным env-переменным и фолбэк на демо-режим.
export const ENV = {
  github: {
    token: process.env.GITHUB_TOKEN ?? '',
    login: process.env.GITHUB_LOGIN ?? '',
  },
  leetcode: { username: process.env.LEETCODE_USERNAME ?? '' },
  codewars: { username: process.env.CODEWARS_USERNAME ?? '' },
  weather: {
    apiKey: process.env.OPENWEATHER_API_KEY ?? '',
    city: process.env.WEATHER_CITY ?? 'Moscow',
  },
  exchange: {
    base: process.env.EXCHANGE_BASE ?? 'USD',
    targets: (process.env.EXCHANGE_TARGETS ?? 'RUB,EUR,KZT,GBP').split(',').map((s) => s.trim()),
  },
} as const;

export const DEMO_MODE = !ENV.github.token || !ENV.github.login;
