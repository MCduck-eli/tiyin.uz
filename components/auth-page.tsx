import AuthSwitcher from "./auth-switcher";

export default async function AuthPage({
    type,
    locale,
}: {
    type: "login" | "register";
    locale: string;
}) {
    return <AuthSwitcher initialType={type} locale={locale} />;
}
