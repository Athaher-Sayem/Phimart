import { t } from "../lib/i18n";

const About = () => (
  <div className="mx-auto max-w-2xl px-4 py-16">
    <h1 className="text-3xl font-bold">{t("About Phimart")}</h1>
    <p className="mt-4 text-base-content/80">
      {t("Phimart is an online shop built with Django REST Framework and React. You can browse the catalogue, keep a cart, place orders and follow them until delivery.")}
    </p>
  </div>
);

export default About;
