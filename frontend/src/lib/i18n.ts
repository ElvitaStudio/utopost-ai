import type { Lang } from "@/context/LanguageContext";

/**
 * Shared translations for app-shell components: auth pages, sidebar nav, header.
 * Landing-page-specific copy lives in src/app/page.tsx.
 */
export const shellTranslations = {
  ru: {
    // Login
    login_title:        "Войти в AutoPost AI",
    login_subtitle:      "Введи свои данные для входа",
    login_email:          "Email",
    login_password:       "Пароль",
    login_submit:         "Войти",
    login_submit_loading: "Входим…",
    login_no_account:     "Нет аккаунта?",
    login_register_link:  "Зарегистрироваться",

    // Register
    register_title:        "Создать аккаунт",
    register_subtitle:      "Бесплатно — карта не нужна",
    register_name:           "Имя",
    register_name_ph:        "Иван Петров",
    register_email:          "Email",
    register_password:       "Пароль",
    register_password_ph:    "Минимум 8 символов",
    register_submit:         "Создать аккаунт",
    register_submit_loading: "Создаём аккаунт…",
    register_terms:          "Нажимая кнопку, вы соглашаетесь с условиями использования",
    register_has_account:    "Уже есть аккаунт?",
    register_login_link:     "Войти",

    // Sidebar nav
    nav_overview: "Обзор",
    nav_projects: "Проекты",
    nav_ecom:     "E-commerce",
    nav_billing:  "Тарифы",
    plan_free:    "Free план",
    plan_usage:   "3 / 10 постов",
  },

  en: {
    login_title:        "Sign in to AutoPost AI",
    login_subtitle:      "Enter your details to sign in",
    login_email:          "Email",
    login_password:       "Password",
    login_submit:         "Sign in",
    login_submit_loading: "Signing in…",
    login_no_account:     "Don't have an account?",
    login_register_link:  "Sign up",

    register_title:        "Create an account",
    register_subtitle:      "Free — no card required",
    register_name:           "Name",
    register_name_ph:        "John Doe",
    register_email:          "Email",
    register_password:       "Password",
    register_password_ph:    "At least 8 characters",
    register_submit:         "Create account",
    register_submit_loading: "Creating account…",
    register_terms:          "By clicking the button, you agree to the terms of use",
    register_has_account:    "Already have an account?",
    register_login_link:     "Sign in",

    nav_overview: "Overview",
    nav_projects: "Projects",
    nav_ecom:     "E-commerce",
    nav_billing:  "Pricing",
    plan_free:    "Free plan",
    plan_usage:   "3 / 10 posts",
  },

  ua: {
    login_title:        "Увійти в AutoPost AI",
    login_subtitle:      "Введи свої дані для входу",
    login_email:          "Email",
    login_password:       "Пароль",
    login_submit:         "Увійти",
    login_submit_loading: "Входимо…",
    login_no_account:     "Немає акаунту?",
    login_register_link:  "Зареєструватися",

    register_title:        "Створити акаунт",
    register_subtitle:      "Безкоштовно — картка не потрібна",
    register_name:           "Ім'я",
    register_name_ph:        "Іван Петренко",
    register_email:          "Email",
    register_password:       "Пароль",
    register_password_ph:    "Мінімум 8 символів",
    register_submit:         "Створити акаунт",
    register_submit_loading: "Створюємо акаунт…",
    register_terms:          "Натискаючи кнопку, ви погоджуєтесь з умовами використання",
    register_has_account:    "Вже є акаунт?",
    register_login_link:     "Увійти",

    nav_overview: "Огляд",
    nav_projects: "Проєкти",
    nav_ecom:     "E-commerce",
    nav_billing:  "Тарифи",
    plan_free:    "Free план",
    plan_usage:   "3 / 10 постів",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type ShellTranslationKey = keyof (typeof shellTranslations)["ru"];
