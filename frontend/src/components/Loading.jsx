import { t } from "../lib/i18n";

const Loading = () => (
  <div className="flex justify-center py-20" role="status" aria-label={t("Loading")}>
    <span className="loading loading-spinner loading-lg text-primary" />
  </div>
);

export default Loading;
