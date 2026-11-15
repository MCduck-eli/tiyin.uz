import AuthPage from "@/components/auth-page";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const tNav = await getTranslations({ locale, namespace: "Navbar" });
    return { title: `${tNav("register")} | Tiyin.uz` };
}

export default async function RegisterPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    return <AuthPage type="register" locale={locale} />;
}
